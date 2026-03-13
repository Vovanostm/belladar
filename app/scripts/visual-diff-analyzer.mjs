/**
 * Visual Diff Analyzer — automated tool for detecting and fixing
 * margin/padding discrepancies between Figma and implementation
 */
import { chromium, devices } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { PNG } from 'pngjs';

const SECTIONS = [
	{ name: 'hero', selector: '[data-testid="hero"]', figmaNodeId: '1:921' },
	{ name: 'about', selector: '[data-testid="about"]', figmaNodeId: '1:691' },
	{ name: 'catalog', selector: '[data-testid="catalog"]', figmaNodeId: '35:1617' },
	{ name: 'portfolio', selector: '[data-testid="portfolio"]', figmaNodeId: '1:647' },
	{ name: 'contacts', selector: '[data-testid="contacts"]', figmaNodeId: '1:798' },
	{ name: 'blog', selector: '[data-testid="blog"]', figmaNodeId: '1:946' },
	// Note: novinki and decor sections exist but no Figma fixtures yet
	// { name: 'novinki', selector: '[data-testid="novinki"]', figmaNodeId: '1:717' },
	// { name: 'decor', selector: '[data-testid="new-decor"]', figmaNodeId: '1:753' },
];

const VIEWPORTS = [
	{ name: 'desktop', config: devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, dpr: 1 },
	{ name: 'mobile', config: devices['iPhone SE'], viewport: { width: 375, height: 667 }, dpr: 2 },
];

const REPORT_DIR = 'test-results/visual-diff-analysis';
mkdirSync(REPORT_DIR, { recursive: true });

/**
 * Extract computed styles for a section
 */
async function getComputedStyles(page, selector) {
	const styles = await page.locator(selector).first().evaluate((el) => {
		const computed = window.getComputedStyle(el);
		return {
			paddingTop: computed.paddingTop,
			paddingRight: computed.paddingRight,
			paddingBottom: computed.paddingBottom,
			paddingLeft: computed.paddingLeft,
			marginTop: computed.marginTop,
			marginRight: computed.marginRight,
			marginBottom: computed.marginBottom,
			marginLeft: computed.marginLeft,
			width: computed.width,
			height: computed.height,
			boxSizing: computed.boxSizing,
			display: computed.display,
		};
	});
	return styles;
}

/**
 * Get bounding box and inner content box (without padding)
 */
async function getBoxMetrics(page, selector) {
	const metrics = await page.locator(selector).first().evaluate((el) => {
		const rect = el.getBoundingClientRect();
		const computed = window.getComputedStyle(el);
		
		const paddingTop = parseFloat(computed.paddingTop) || 0;
		const paddingBottom = parseFloat(computed.paddingBottom) || 0;
		const paddingLeft = parseFloat(computed.paddingLeft) || 0;
		const paddingRight = parseFloat(computed.paddingRight) || 0;
		
		return {
			outer: {
				x: rect.x,
				y: rect.y,
				width: rect.width,
				height: rect.height,
			},
			inner: {
				x: rect.x + paddingLeft,
				y: rect.y + paddingTop,
				width: rect.width - paddingLeft - paddingRight,
				height: rect.height - paddingTop - paddingBottom,
			},
			padding: {
				top: paddingTop,
				right: paddingRight,
				bottom: paddingBottom,
				left: paddingLeft,
			},
		};
	});
	return metrics;
}

/**
 * Analyze Figma fixture dimensions
 */
function analyzeFigmaFixture(viewport, sectionName) {
	const fixturePath = join(
		process.cwd(),
		'tests/visual/fixtures/figma',
		viewport,
		`${sectionName}.png`
	);
	try {
		const buffer = readFileSync(fixturePath);
		const png = PNG.sync.read(buffer);
		return {
			exists: true,
			width: png.width,
			height: png.height,
			path: fixturePath,
		};
	} catch (err) {
		return {
			exists: false,
			error: err.message,
		};
	}
}

/**
 * Compare dimensions and suggest fixes
 */
function analyzeDifferences(implementation, figma, viewport) {
	// Adjust for DPR: Figma fixtures are in device pixels, implementation in CSS pixels
	const figmaWidthCSS = figma.width / viewport.dpr;
	const figmaHeightCSS = figma.height / viewport.dpr;
	
	const diff = {
		width: implementation.outer.width - figmaWidthCSS,
		height: implementation.outer.height - figmaHeightCSS,
		widthPct: ((implementation.outer.width - figmaWidthCSS) / figmaWidthCSS) * 100,
		heightPct: ((implementation.outer.height - figmaHeightCSS) / figmaHeightCSS) * 100,
		figmaWidthCSS,
		figmaHeightCSS,
	};

	const suggestions = [];

	// Check if height difference matches padding
	const totalVerticalPadding = implementation.padding.top + implementation.padding.bottom;
	
	// Only suggest removing padding if there's actual padding AND diff is significant
	if (totalVerticalPadding > 10 && Math.abs(diff.height - totalVerticalPadding) < 10) {
		suggestions.push({
			type: 'REMOVE_PADDING',
			property: 'padding-top, padding-bottom',
			currentValue: `${implementation.padding.top}px, ${implementation.padding.bottom}px`,
			suggestedValue: '0px, 0px',
			reason: 'Height difference matches vertical padding',
			fix: 'Remove vertical padding to match Figma',
			priority: 'HIGH',
		});
	} else if (diff.height > 10) {
		// Implementation is taller
		const excessHeight = diff.height - totalVerticalPadding;
		if (excessHeight > 20) {
			suggestions.push({
				type: 'CONTENT_OVERFLOW',
				property: 'content',
				currentValue: `${implementation.outer.height}px`,
				suggestedValue: `${diff.figmaHeightCSS}px`,
				reason: `Implementation has ${excessHeight.toFixed(0)}px more content than Figma`,
				fix: 'Check for extra elements, larger fonts, line-height, or gap spacing',
				priority: 'MEDIUM',
			});
		}
	}

	// Check width differences (only if significant after DPR adjustment)
	if (Math.abs(diff.width) > 5) {
		suggestions.push({
			type: 'WIDTH_MISMATCH',
			property: 'width',
			currentValue: `${implementation.outer.width}px`,
			suggestedValue: `${diff.figmaWidthCSS}px`,
			reason: `Width differs by ${diff.width.toFixed(0)}px`,
			fix: 'Verify container width and horizontal padding',
			priority: 'LOW',
		});
	}

	return { diff, suggestions };
}

/**
 * Generate CSS fix suggestions
 */
function generateCSSFixes(sectionName, suggestions) {
	const fixes = [];
	for (const suggestion of suggestions) {
		if (suggestion.type === 'REMOVE_PADDING') {
			fixes.push({
				selector: `[data-testid="${sectionName}"]`,
				property: 'padding-top',
				value: '0',
			});
			fixes.push({
				selector: `[data-testid="${sectionName}"]`,
				property: 'padding-bottom',
				value: '0',
			});
		}
	}
	return fixes;
}

/**
 * Main analysis workflow
 */
async function analyzeAll() {
	const results = [];

	for (const vp of VIEWPORTS) {
		console.log(`\n${'='.repeat(60)}`);
		console.log(`🔍 Analyzing ${vp.name.toUpperCase()} viewport`);
		console.log('='.repeat(60));

		const browser = await chromium.launch();
		const context = await browser.newContext({
			...vp.config,
			viewport: vp.viewport,
		});
		const page = await context.newPage();

		await page.goto('http://localhost:5674', { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		await new Promise((r) => setTimeout(r, 800));

		for (const section of SECTIONS) {
			console.log(`\n[${section.name.toUpperCase()}]`);

			// Get implementation metrics
			const locator = page.locator(section.selector).first();
			
			// Scroll into view if needed (for sections below fold)
			try {
				await locator.scrollIntoViewIfNeeded({ timeout: 5000 });
			} catch (e) {
				console.log(`  ⚠️ Could not scroll into view: ${e.message}`);
			}
			
			await locator.waitFor({ state: 'visible', timeout: 10_000 });

			const styles = await getComputedStyles(page, section.selector);
			const metrics = await getBoxMetrics(page, section.selector);
			const figma = analyzeFigmaFixture(vp.name, section.name);

			console.log(`  Implementation: ${metrics.outer.width}×${metrics.outer.height}`);
			console.log(`  Padding: T${metrics.padding.top} R${metrics.padding.right} B${metrics.padding.bottom} L${metrics.padding.left}`);
			
			if (figma.exists) {
				console.log(`  Figma:          ${figma.width}×${figma.height} (device pixels)`);
				console.log(`  Figma CSS:      ${(figma.width / vp.dpr).toFixed(0)}×${(figma.height / vp.dpr).toFixed(0)} (CSS pixels, DPR=${vp.dpr})`);

				const analysis = analyzeDifferences(metrics, figma, vp);
				console.log(`  Diff:           W${analysis.diff.width.toFixed(0)}px (${analysis.diff.widthPct.toFixed(1)}%) H${analysis.diff.height.toFixed(0)}px (${analysis.diff.heightPct.toFixed(1)}%)`);

				if (analysis.suggestions.length > 0) {
					console.log(`  ⚠️  ${analysis.suggestions.length} issue(s) found:`);
					for (const sug of analysis.suggestions) {
						console.log(`    - ${sug.type}: ${sug.fix}`);
					}
				} else {
					console.log(`  ✅ No issues detected`);
				}

				const cssFixes = generateCSSFixes(section.name, analysis.suggestions);

				results.push({
					viewport: vp.name,
					section: section.name,
					implementation: {
						outer: metrics.outer,
						inner: metrics.inner,
						padding: metrics.padding,
						styles,
					},
					figma,
					analysis,
					cssFixes,
					dpr: vp.dpr,
				});
			} else {
				console.log(`  ⚠️  Figma fixture not found: ${figma.error}`);
			}
		}

		await browser.close();
	}

	return results;
}

/**
 * Generate detailed report
 */
function generateReport(results) {
	const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
	const reportPath = join(REPORT_DIR, `diff-analysis-${timestamp}.md`);

	let report = `# Visual Diff Analysis Report

**Generated**: ${new Date().toISOString()}
**Tool**: visual-diff-analyzer.mjs
**Purpose**: Automated detection of margin/padding discrepancies

---

## Summary

| Viewport | Section | Width Diff | Height Diff | Issues | Status |
|----------|---------|------------|-------------|--------|--------|
`;

	for (const result of results) {
		const status = result.analysis.suggestions.length === 0 ? '✅ PASS' : '⚠️ FAIL';
		report += `| ${result.viewport} | ${result.section} | ${result.analysis.diff.width.toFixed(0)}px | ${result.analysis.diff.height.toFixed(0)}px | ${result.analysis.suggestions.length} | ${status} |\n`;
	}

	report += `\n---\n\n## Detailed Analysis\n\n`;

	for (const result of results) {
		report += `### ${result.viewport.toUpperCase()} — ${result.section}\n\n`;
		report += `**Implementation**:\n`;
		report += `- Outer box: ${result.implementation.outer.width}×${result.implementation.outer.height}\n`;
		report += `- Inner box: ${result.implementation.inner.width}×${result.implementation.inner.height}\n`;
		report += `- Padding: ${result.implementation.padding.top}px ${result.implementation.padding.right}px ${result.implementation.padding.bottom}px ${result.implementation.padding.left}px\n`;
		report += `- Display: ${result.implementation.styles.display}\n`;
		report += `- Box-sizing: ${result.implementation.styles.boxSizing}\n\n`;

		if (result.figma.exists) {
			report += `**Figma**:\n`;
			report += `- Dimensions: ${result.figma.width}×${result.figma.height}\n`;
			report += `- Path: ${result.figma.path}\n\n`;

			report += `**Difference**:\n`;
			report += `- Width: ${result.analysis.diff.width > 0 ? '+' : ''}${result.analysis.diff.width.toFixed(0)}px (${result.analysis.diff.widthPct.toFixed(2)}%)\n`;
			report += `- Height: ${result.analysis.diff.height > 0 ? '+' : ''}${result.analysis.diff.height.toFixed(0)}px (${result.analysis.diff.heightPct.toFixed(2)}%)\n\n`;

			if (result.analysis.suggestions.length > 0) {
				report += `**Issues Found**:\n\n`;
				for (const sug of result.analysis.suggestions) {
					report += `- **${sug.type}**\n`;
					report += `  - Property: \`${sug.property}\`\n`;
					report += `  - Current: \`${sug.currentValue}\`\n`;
					report += `  - Suggested: \`${sug.suggestedValue}\`\n`;
					report += `  - Reason: ${sug.reason}\n`;
					report += `  - Fix: ${sug.fix}\n\n`;
				}

				if (result.cssFixes.length > 0) {
					report += `**CSS Fixes**:\n\n\`\`\`css\n`;
					for (const fix of result.cssFixes) {
						report += `${fix.selector} {\n`;
						report += `  ${fix.property}: ${fix.value};\n`;
						report += `}\n`;
					}
					report += `\`\`\`\n\n`;
				}
			} else {
				report += `✅ **No issues detected**\n\n`;
			}
		} else {
			report += `⚠️ **Figma fixture not found**: ${result.figma.error}\n\n`;
		}

		report += `---\n\n`;
	}

	report += `## Recommendations\n\n`;
	report += `1. **Review CSS padding/margin** — Check if implementation added extra spacing\n`;
	report += `2. **Verify Figma frames** — Ensure Figma fixtures include all design padding\n`;
	report += `3. **Apply suggested fixes** — Use CSS fixes above or adjust component styles\n`;
	report += `4. **Re-run validation** — After fixes, run \`pnpm run test:figma-validation\`\n\n`;

	writeFileSync(reportPath, report);
	console.log(`\n📄 Report saved: ${reportPath}`);

	return reportPath;
}

// Run analysis
console.log('🚀 Starting Visual Diff Analysis...\n');
const results = await analyzeAll();
const reportPath = generateReport(results);

console.log('\n✅ Analysis complete!');
console.log(`\nOpen report: ${reportPath}`);
console.log(`Or view in browser: file://${join(process.cwd(), reportPath)}`);
