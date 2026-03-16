/**
 * Verify All Components — automated verification of all implemented components
 * against Figma baselines using Storybook
 */
import { chromium, devices } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

// Component configuration
const COMPONENT_MAP = [
	{ name: 'Cancel', nodeId: '1:937', type: 'icon', story: 'atoms-icons-cancel--default' },
	{ name: 'LinkWithArrow', nodeId: '1:812', type: 'molecule', story: 'molecules-linkwitharrow--default' },
	{ name: 'FormInput', nodeId: '1:1153', type: 'molecule', story: 'molecules-forminput--filled' },
	{ name: 'ProductCard', nodeId: '1:1616', type: 'component', story: 'components-productcard--grid-novinki' },
	{ name: 'BlogCard', nodeId: '1:4124', type: 'molecule', story: 'molecules-blogcard--default' },
	{ name: 'StepBlock', nodeId: '1:4566', type: 'molecule', story: 'molecules-stepblock--step-01' },
	{ name: 'Hero', nodeId: '1:921', type: 'organism', story: 'organisms-hero--default' },
	{ name: 'AboutSection', nodeId: '1:1355', type: 'organism', story: 'organisms-aboutsection--default' },
	{ name: 'PortfolioSection', nodeId: '1:647', type: 'organism', story: 'organisms-portfoliosection--default' },
	{ name: 'CatalogSection', nodeId: '1:678', type: 'organism', story: 'organisms-catalogsection--default' },
	{ name: 'Header', nodeId: '1:940', type: 'organism', story: 'organisms-header--figma' },
	{ name: 'Footer', nodeId: '1:818', type: 'organism', story: 'organisms-footer--default' },
	{ name: 'BlogSection', nodeId: '1:946', type: 'organism', story: 'organisms-blogsection--default' },
	{ name: 'CatalogCategoriesPage', nodeId: '35:1617', type: 'organism', story: 'organisms-catalogcategoriespage--default' },
];

// Component-specific selectors for capture (use data-testid when available)
const COMPONENT_SELECTORS = {
	LinkWithArrow: '[data-testid="link-with-arrow"]',
	Header: '[data-testid="header-verification-wrapper"]',
	StepBlock: '[data-testid="step-block"]',
	BlogCard: '[data-testid="blog-card"]',
};

const STORYBOOK_URL = 'http://localhost:6006';
const FIGMA_DIR = join(process.cwd(), '../figma/screenshots/components');
const RESULTS_DIR = 'test-results/component-verification';
const DIFF_THRESHOLD = 0.05; // 0.05% pixel difference allowed

mkdirSync(RESULTS_DIR, { recursive: true });

/**
 * Check if Figma baseline exists for a node ID
 */
function getFigmaBaseline(nodeId) {
	const filename = `${nodeId.replace(':', '-')}.png`;
	const filepath = join(FIGMA_DIR, filename);
	
	if (existsSync(filepath)) {
		try {
			const buffer = readFileSync(filepath);
			const png = PNG.sync.read(buffer);
			return {
				exists: true,
				path: filepath,
				width: png.width,
				height: png.height,
				data: png.data,
			};
		} catch (err) {
			return { exists: false, error: err.message };
		}
	}
	
	return { exists: false, error: 'File not found' };
}

/**
 * Navigate to Storybook story and capture screenshot
 */
async function captureStorybook(page, storyId, componentName) {
	const url = `${STORYBOOK_URL}/iframe.html?id=${storyId}`;
	
	try {
		await page.goto(url, { waitUntil: 'networkidle', timeout: 10000 });
		await page.evaluate(() => document.fonts.ready);
		await new Promise(r => setTimeout(r, 800));
		
		// Prefer component-specific selector when available
		const componentSelector = componentName && COMPONENT_SELECTORS[componentName];
		const selectors = componentSelector
			? [componentSelector, '#storybook-root > *:visible', '#storybook-root > div:visible', '#storybook-root svg:visible', '#storybook-root']
			: [
				'#storybook-root > *:visible',
				'#storybook-root > div:visible',
				'#storybook-root svg:visible',
				'#storybook-root',
			];
		
		let element = null;
		for (const selector of selectors) {
			try {
				const locator = page.locator(selector).first();
				await locator.waitFor({ state: 'attached', timeout: 2000 });
				const box = await locator.boundingBox();
				if (box && box.width > 0 && box.height > 0) {
					element = locator;
					break;
				}
			} catch (e) {
				// Try next selector
			}
		}
		
		if (!element) {
			throw new Error('Could not find visible element in Storybook root');
		}
		
		// Capture screenshot with precise rendering settings
		const screenshot = await element.screenshot({
			type: 'png',
			omitBackground: false,
			animations: 'disabled',
			caret: 'hide',
			scale: 'css'
		});
		const png = PNG.sync.read(screenshot);
		
		// Save implementation screenshot for debugging (Header)
		if (componentName === 'Header') {
			writeFileSync(join(RESULTS_DIR, 'Header-actual.png'), screenshot);
		}
		
		return {
			success: true,
			width: png.width,
			height: png.height,
			data: png.data,
			buffer: screenshot,
		};
	} catch (err) {
		return {
			success: false,
			error: err.message,
		};
	}
}

/**
 * Crop implementation PNG to match baseline when height exceeds by 1px (Playwright rounding)
 */
function cropToMatch(implementation, baseline) {
	if (
		implementation.width === baseline.width &&
		implementation.height === baseline.height + 1
	) {
		const cropped = new PNG({ width: baseline.width, height: baseline.height });
		for (let y = 0; y < baseline.height; y++) {
			for (let x = 0; x < baseline.width; x++) {
				const srcIdx = (y * implementation.width + x) << 2;
				const dstIdx = (y * baseline.width + x) << 2;
				cropped.data[dstIdx] = implementation.data[srcIdx];
				cropped.data[dstIdx + 1] = implementation.data[srcIdx + 1];
				cropped.data[dstIdx + 2] = implementation.data[srcIdx + 2];
				cropped.data[dstIdx + 3] = implementation.data[srcIdx + 3];
			}
		}
		return cropped;
	}
	return implementation;
}

/**
 * Creates a side-by-side comparison image (Figma | Implementation | Diff)
 */
function createSideBySideComparison(figma, impl, diff, componentName) {
	const padding = 20;
	const labelHeight = 40;
	const totalWidth = figma.width * 3 + padding * 4;
	const totalHeight = Math.max(figma.height, impl.height) + labelHeight + padding * 2;
	
	const composite = new PNG({ width: totalWidth, height: totalHeight });
	
	// Fill with light gray background (#f5f5f5) for better visibility
	for (let i = 0; i < composite.data.length; i += 4) {
		composite.data[i] = 245;
		composite.data[i + 1] = 245;
		composite.data[i + 2] = 245;
		composite.data[i + 3] = 255;
	}
	
	// Copy Figma baseline (left)
	const x1 = padding;
	const y1 = labelHeight + padding;
	for (let y = 0; y < figma.height; y++) {
		for (let x = 0; x < figma.width; x++) {
			const srcIdx = (y * figma.width + x) * 4;
			const dstIdx = ((y1 + y) * totalWidth + (x1 + x)) * 4;
			composite.data[dstIdx] = figma.data[srcIdx];
			composite.data[dstIdx + 1] = figma.data[srcIdx + 1];
			composite.data[dstIdx + 2] = figma.data[srcIdx + 2];
			composite.data[dstIdx + 3] = figma.data[srcIdx + 3];
		}
	}
	
	// Copy Implementation (middle)
	const x2 = figma.width + padding * 2;
	for (let y = 0; y < impl.height; y++) {
		for (let x = 0; x < impl.width; x++) {
			const srcIdx = (y * impl.width + x) * 4;
			const dstIdx = ((y1 + y) * totalWidth + (x2 + x)) * 4;
			composite.data[dstIdx] = impl.data[srcIdx];
			composite.data[dstIdx + 1] = impl.data[srcIdx + 1];
			composite.data[dstIdx + 2] = impl.data[srcIdx + 2];
			composite.data[dstIdx + 3] = impl.data[srcIdx + 3];
		}
	}
	
	// Copy Diff (right)
	const x3 = figma.width * 2 + padding * 3;
	for (let y = 0; y < diff.height; y++) {
		for (let x = 0; x < diff.width; x++) {
			const srcIdx = (y * diff.width + x) * 4;
			const dstIdx = ((y1 + y) * totalWidth + (x3 + x)) * 4;
			composite.data[dstIdx] = diff.data[srcIdx];
			composite.data[dstIdx + 1] = diff.data[srcIdx + 1];
			composite.data[dstIdx + 2] = diff.data[srcIdx + 2];
			composite.data[dstIdx + 3] = diff.data[srcIdx + 3];
		}
	}
	
	return composite;
}

/**
 * Compare two PNG images using pixelmatch
 */
function compareImages(baseline, implementation, componentName) {
	// Crop implementation if height exceeds by 1px (Playwright screenshot rounding)
	const impl = cropToMatch(implementation, baseline);

	// If dimensions still don't match, report error
	if (baseline.width !== impl.width || baseline.height !== impl.height) {
		return {
			matched: false,
			diffPercent: 100,
			error: `Dimension mismatch: Figma ${baseline.width}×${baseline.height} vs Implementation ${implementation.width}×${implementation.height}`,
		};
	}
	
	const diff = new PNG({ width: baseline.width, height: baseline.height });
	const numDiffPixels = pixelmatch(
		baseline.data,
		impl.data,
		diff.data,
		baseline.width,
		baseline.height,
		{ threshold: 0.1 }
	);
	
	const totalPixels = baseline.width * baseline.height;
	const diffPercent = (numDiffPixels / totalPixels) * 100;
	
	// Save diff image
	const diffPath = join(RESULTS_DIR, `${componentName}-diff.png`);
	writeFileSync(diffPath, PNG.sync.write(diff));
	
	// Save side-by-side comparison
	const comparison = createSideBySideComparison(baseline, impl, diff, componentName);
	const comparisonPath = join(RESULTS_DIR, `${componentName}-comparison.png`);
	writeFileSync(comparisonPath, PNG.sync.write(comparison));
	
	return {
		matched: diffPercent <= DIFF_THRESHOLD,
		diffPercent,
		numDiffPixels,
		totalPixels,
		diffPath,
		comparisonPath,
	};
}

/**
 * Verify a single component
 */
async function verifyComponent(page, component) {
	console.log(`\n[${component.name}]`);
	console.log(`  Node ID: ${component.nodeId}`);
	console.log(`  Type: ${component.type}`);
	console.log(`  Story: ${component.story}`);
	
	// Check Figma baseline
	const figma = getFigmaBaseline(component.nodeId);
	
	if (!figma.exists) {
		console.log(`  ⚠️  Figma baseline not found: ${figma.error}`);
		return {
			component: component.name,
			nodeId: component.nodeId,
			status: 'SKIP',
			reason: 'Figma baseline missing',
		};
	}
	
	console.log(`  ✓ Figma: ${figma.width}×${figma.height}`);
	
	// Capture Storybook
	const impl = await captureStorybook(page, component.story, component.name);
	
	if (!impl.success) {
		console.log(`  ✗ Storybook capture failed: ${impl.error}`);
		return {
			component: component.name,
			nodeId: component.nodeId,
			status: 'FAIL',
			reason: `Storybook error: ${impl.error}`,
		};
	}
	
	console.log(`  ✓ Implementation: ${impl.width}×${impl.height}`);
	
	// Compare images
	const comparison = compareImages(figma, impl, component.name);
	
	if (comparison.error) {
		console.log(`  ✗ ${comparison.error}`);
		return {
			component: component.name,
			nodeId: component.nodeId,
			status: 'FAIL',
			reason: comparison.error,
		};
	}
	
	if (comparison.matched) {
		console.log(`  ✅ PASS (${comparison.diffPercent.toFixed(3)}% diff)`);
		return {
			component: component.name,
			nodeId: component.nodeId,
			status: 'PASS',
			diffPercent: comparison.diffPercent,
		};
	} else {
		console.log(`  ❌ FAIL (${comparison.diffPercent.toFixed(3)}% diff > ${DIFF_THRESHOLD}% threshold)`);
		console.log(`  Diff image: ${comparison.diffPath}`);
		return {
			component: component.name,
			nodeId: component.nodeId,
			status: 'FAIL',
			diffPercent: comparison.diffPercent,
			diffPath: comparison.diffPath,
		};
	}
}

/**
 * Main verification workflow
 */
async function verifyAll() {
	console.log('🚀 Starting Component Verification...\n');
	console.log(`Total components to verify: ${COMPONENT_MAP.length}`);
	console.log(`Figma baselines: ${FIGMA_DIR}`);
	console.log(`Storybook: ${STORYBOOK_URL}`);
	console.log(`Threshold: ${DIFF_THRESHOLD}%\n`);
	console.log('='.repeat(60));
	
	const browser = await chromium.launch({
		args: [
			'--force-color-profile=srgb',
			'--disable-font-subpixel-positioning',
			'--enable-font-antialiasing',
			'--disable-gpu',
			'--disable-software-rasterizer',
			'--disable-dev-shm-usage',
		]
	});
	const context = await browser.newContext({
		viewport: { width: 1440, height: 900 },
		deviceScaleFactor: 1,
		colorScheme: 'light',
		forcedColors: 'none',
		reducedMotion: 'reduce',
		hasTouch: false,
		screen: { width: 1440, height: 900 },
	});
	const page = await context.newPage();
	
	const results = [];
	
	for (const component of COMPONENT_MAP) {
		const result = await verifyComponent(page, component);
		results.push(result);
		
		// Brief pause between components
		await new Promise(r => setTimeout(r, 200));
	}
	
	await browser.close();
	
	return results;
}

/**
 * Generate summary report
 */
function generateReport(results) {
	const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
	const reportPath = join(RESULTS_DIR, `verification-report-${timestamp}.md`);
	
	const passed = results.filter(r => r.status === 'PASS');
	const failed = results.filter(r => r.status === 'FAIL');
	const skipped = results.filter(r => r.status === 'SKIP');
	
	let report = `# Component Verification Report

**Generated**: ${new Date().toISOString()}
**Tool**: verify-all-components.mjs
**Threshold**: ${DIFF_THRESHOLD}%

---

## Summary

| Metric | Count | Percentage |
|--------|-------|------------|
| **Total** | ${results.length} | 100% |
| **Passed** | ${passed.length} | ${((passed.length / results.length) * 100).toFixed(1)}% |
| **Failed** | ${failed.length} | ${((failed.length / results.length) * 100).toFixed(1)}% |
| **Skipped** | ${skipped.length} | ${((skipped.length / results.length) * 100).toFixed(1)}% |

---

## Results by Component Type

`;

	const byType = {
		icon: results.filter(r => COMPONENT_MAP.find(c => c.name === r.component)?.type === 'icon'),
		molecule: results.filter(r => COMPONENT_MAP.find(c => c.name === r.component)?.type === 'molecule'),
		organism: results.filter(r => COMPONENT_MAP.find(c => c.name === r.component)?.type === 'organism'),
	};
	
	for (const [type, items] of Object.entries(byType)) {
		const typePassed = items.filter(r => r.status === 'PASS').length;
		report += `### ${type.charAt(0).toUpperCase() + type.slice(1)}s (${typePassed}/${items.length})\n\n`;
		report += `| Component | Node ID | Status | Diff % |\n`;
		report += `|-----------|---------|--------|--------|\n`;
		
		for (const result of items) {
			const status = result.status === 'PASS' ? '✅' : result.status === 'FAIL' ? '❌' : '⚠️';
			const diff = result.diffPercent !== undefined ? result.diffPercent.toFixed(3) : 'N/A';
			report += `| ${result.component} | ${result.nodeId} | ${status} ${result.status} | ${diff}% |\n`;
		}
		
		report += `\n`;
	}
	
	report += `---

## Failed Components

`;

	if (failed.length === 0) {
		report += `✅ **No failures!**\n\n`;
	} else {
		for (const result of failed) {
			report += `### ${result.component} (${result.nodeId})\n\n`;
			report += `- **Status**: ${result.status}\n`;
			report += `- **Diff**: ${result.diffPercent?.toFixed(3)}%\n`;
			if (result.diffPath) {
				report += `- **Diff Image**: \`${result.diffPath}\`\n`;
			}
			if (result.reason) {
				report += `- **Reason**: ${result.reason}\n`;
			}
			report += `\n`;
		}
	}
	
	report += `---

## Skipped Components

`;

	if (skipped.length === 0) {
		report += `✅ **None skipped!**\n\n`;
	} else {
		for (const result of skipped) {
			report += `- **${result.component}** (${result.nodeId}): ${result.reason}\n`;
		}
		report += `\n`;
	}
	
	report += `---

## Recommendations

`;

	if (failed.length > 0) {
		report += `1. **Review diff images** in \`${RESULTS_DIR}\`
2. **Fix components** with >0.05% difference
3. **Re-run verification**: \`node app/scripts/verify-all-components.mjs\`
4. **Update Figma baselines** if design changed (run extract script)

`;
	} else {
		report += `✅ **All components pixel-perfect!** Ready for production.

`;
	}
	
	writeFileSync(reportPath, report);
	console.log(`\n📄 Report saved: ${reportPath}`);
	
	return { reportPath, passed, failed, skipped };
}

// Run verification
try {
	const results = await verifyAll();
	const summary = generateReport(results);
	
	console.log('\n' + '='.repeat(60));
	console.log('✅ Verification complete!');
	console.log('='.repeat(60));
	console.log(`\n📊 Summary:`);
	console.log(`   ✅ Passed: ${summary.passed.length}`);
	console.log(`   ❌ Failed: ${summary.failed.length}`);
	console.log(`   ⚠️  Skipped: ${summary.skipped.length}`);
	console.log(`\n📄 Report: ${summary.reportPath}`);
	
	process.exit(summary.failed.length > 0 ? 1 : 0);
} catch (err) {
	console.error('\n❌ Verification failed:', err);
	process.exit(1);
}
