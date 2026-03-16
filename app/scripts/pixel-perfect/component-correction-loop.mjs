#!/usr/bin/env node
/**
 * Component Correction Loop — iterative automated correction for visual test failures.
 *
 * Workflow:
 * 1. Run component-level tests (figma-validation) → Get failures
 * 2. For each failure: Analyze diff image → Identify root cause
 * 3. Generate fix (CSS/layout changes)
 * 4. Apply fix to component
 * 5. Re-run test
 * 6. GOTO 2 if still failing (max 5 iterations)
 *
 * Usage:
 *   node scripts/component-correction-loop.mjs
 *   node scripts/component-correction-loop.mjs --project=figma-validation-desktop
 *   node scripts/component-correction-loop.mjs --sections=hero,about
 */

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP = join(__dirname, '..');
const BELLEDAR_ROOT = join(APP, '..');
const AUDIT_REPORTS = join(BELLEDAR_ROOT, '_audit-reports');
const FIXTURES_BASE = join(APP, 'tests', 'visual', 'fixtures');
const DIFF_OUTPUT_BASE = join(APP, 'test-results', 'visual-diffs');
const FIGMA_SPECS = join(BELLEDAR_ROOT, 'figma', 'specs', 'nodes');
const COMPONENTS_BASE = join(APP, 'src', 'lib', 'components');

const MAX_ITERATIONS = 5;
const MAX_PARALLEL = 3;

/** Section name -> { nodeId, componentPath } */
const SECTION_MAP = {
	hero: { nodeId: '1:921', componentPath: 'sections/Hero.svelte' },
	about: { nodeId: '1:691', componentPath: 'sections/AboutSection.svelte' },
	catalog: { nodeId: '35:1617', componentPath: 'sections/CatalogSection.svelte' },
	portfolio: { nodeId: '1:647', componentPath: 'sections/PortfolioSection.svelte' },
	contacts: { nodeId: '1:798', componentPath: 'sections/ContactsSection.svelte' },
	blog: { nodeId: '1:946', componentPath: 'sections/BlogSection.svelte' },
	header: { nodeId: '1:940', componentPath: 'layout/Header.svelte' },
	'header-logo': { nodeId: '1:868', componentPath: 'atoms/Logo.svelte' },
	footer: { nodeId: '1:818', componentPath: 'layout/Footer.svelte' },
	form: { nodeId: '1:853', componentPath: 'ContactForm.svelte' },
};

/**
 * Run Playwright tests and return failures.
 * Infers failures from diff images written by visual tests on failure.
 */
async function runTests(project = 'figma-validation-desktop', sections = null) {
	return new Promise((resolve, reject) => {
		const args = ['test', '--project=' + project];
		if (sections && sections.length > 0) {
			args.push(...sections.flatMap((s) => [`tests/figma-validation/sections/${s}.spec.ts`]));
		}

		const proc = spawn('pnpm', ['exec', 'playwright', ...args], {
			cwd: APP,
			stdio: ['inherit', 'pipe', 'pipe'],
			env: { ...process.env, CI: '1' },
		});

		let stdout = '';
		let stderr = '';
		proc.stdout?.on('data', (d) => (stdout += d.toString()));
		proc.stderr?.on('data', (d) => (stderr += d.toString()));

		proc.on('close', (code) => {
			// Infer failures from diff images (written by visual tests on failure)
			const failures = inferFailuresFromDiffImages(project, sections);
			resolve({ code, failures, stdout, stderr });
		});

		proc.on('error', reject);
	});
}

/**
 * Infer failures from presence of diff images (test-results/visual-diffs/{viewport}/{section}/diff-figma.png).
 * Visual tests write diff images when assertVisualMatch fails.
 */
function inferFailuresFromDiffImages(project, sections) {
	const viewport = project.includes('mobile') ? 'mobile' : 'desktop';
	const diffDir = join(APP, 'test-results', 'visual-diffs', viewport);
	const failures = [];
	if (!existsSync(diffDir)) return failures;

	const sectionDirs = readdirSync(diffDir, { withFileTypes: true })
		.filter((d) => d.isDirectory())
		.map((d) => d.name);

	for (const section of sectionDirs) {
		if (sections && sections.length > 0 && !sections.includes(section)) continue;
		const diffPath = join(diffDir, section, 'diff-figma.png');
		if (existsSync(diffPath)) {
			failures.push({ section, title: `${section} matches Figma design`, error: 'Diff exceeds threshold' });
		}
	}
	return failures;
}

/**
 * Analyze diff image with sharp: count red pixels in regions.
 * Pixelmatch outputs red (255,0,0) for differing pixels.
 */
async function analyzeDiffImage(diffPath) {
	if (!existsSync(diffPath)) return null;

	const { data, info } = await sharp(readFileSync(diffPath))
		.raw()
		.toBuffer({ resolveWithObject: true });

	const { width, height } = info;
	const channels = info.channels ?? 4;

	const regions = [
		{ name: 'top', yStart: 0, yEnd: Math.floor(height * 0.25), label: 'Header/top issues' },
		{ name: 'middle', yStart: Math.floor(height * 0.25), yEnd: Math.floor(height * 0.75), label: 'Content/layout issues' },
		{ name: 'bottom', yStart: Math.floor(height * 0.75), yEnd: height, label: 'Footer/CTA issues' },
	];

	const result = { width, height, totalDiffPixels: 0, regions: [] };

	for (const region of regions) {
		let count = 0;
		for (let y = region.yStart; y < region.yEnd; y++) {
			for (let x = 0; x < width; x++) {
				const idx = (y * width + x) * channels;
				const r = data[idx];
				const g = data[idx + 1];
				const b = data[idx + 2];
				// Red pixels (pixelmatch diff)
				if (r > 200 && g < 50 && b < 50) count++;
			}
		}
		const regionPixels = (region.yEnd - region.yStart) * width;
		result.regions.push({
			name: region.name,
			label: region.label,
			diffPixels: count,
			totalPixels: regionPixels,
			percent: regionPixels > 0 ? (count / regionPixels) * 100 : 0,
			yRange: `${region.yStart}-${region.yEnd}px`,
		});
		result.totalDiffPixels += count;
	}

	return result;
}

/**
 * Load Figma spec for a node.
 */
function loadFigmaSpec(nodeId) {
	const specId = nodeId.replace(':', '-');
	const specPath = join(FIGMA_SPECS, `${specId}-spec.json`);
	if (!existsSync(specPath)) return null;
	try {
		return JSON.parse(readFileSync(specPath, 'utf8'));
	} catch {
		return null;
	}
}

/**
 * Load component source code.
 */
function loadComponent(componentPath) {
	const fullPath = join(COMPONENTS_BASE, componentPath);
	if (!existsSync(fullPath)) return null;
	return readFileSync(fullPath, 'utf8');
}

/**
 * Generate fix suggestions from diff analysis + Figma spec.
 */
function generateFixSuggestions(section, diffAnalysis, figmaSpec, componentCode) {
	const suggestions = [];
	const mapping = SECTION_MAP[section];
	if (!mapping) return suggestions;

	// Region-based heuristics
	const topRegion = diffAnalysis.regions.find((r) => r.name === 'top');
	const middleRegion = diffAnalysis.regions.find((r) => r.name === 'middle');
	const bottomRegion = diffAnalysis.regions.find((r) => r.name === 'bottom');

	if (topRegion && topRegion.percent > 1 && figmaSpec?.layout) {
		suggestions.push({
			type: 'PADDING_MISMATCH',
			location: `top region (0-${Math.floor(diffAnalysis.height * 0.25)}px)`,
			expected: figmaSpec.layout.paddingTop ? `padding-top: ${figmaSpec.layout.paddingTop}px` : 'Check Figma padding',
			actual: 'Extract from component',
			fix: 'Review padding-top / margin-top on root or header elements',
		});
	}

	if (middleRegion && middleRegion.percent > 1 && figmaSpec?.size) {
		suggestions.push({
			type: 'LAYOUT_MISMATCH',
			location: `middle region (${middleRegion.yRange})`,
			expected: `width: ${figmaSpec.size.width}px, height: ${figmaSpec.size.height}px`,
			actual: 'Extract from component',
			fix: 'Check container dimensions, gap, flex/grid alignment',
		});
	}

	if (bottomRegion && bottomRegion.percent > 1) {
		suggestions.push({
			type: 'FOOTER_CTA_MISMATCH',
			location: `bottom region (${bottomRegion.yRange})`,
			expected: 'Check Figma CTA/footer styles',
			actual: 'Extract from component',
			fix: 'Review padding-bottom, button styles, footer spacing',
		});
	}

	// Extract common Tailwind patterns from component for targeted fixes
	if (componentCode) {
		const paddingMatch = componentCode.match(/p[yxtblr]?-?(\d+)|py-\[(\d+)px\]|padding[^;]*:\s*(\d+)/g);
		if (paddingMatch && figmaSpec?.layout?.gap) {
			suggestions.push({
				type: 'GAP_MISMATCH',
				location: 'layout',
				expected: `gap: ${figmaSpec.layout.gap}px`,
				actual: paddingMatch.join(', '),
				fix: `Consider gap-[${figmaSpec.layout.gap}px] or gap-${nearestTailwind(figmaSpec.layout.gap)}`,
			});
		}
	}

	return suggestions;
}

function nearestTailwind(px) {
	const scale = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96];
	const rem = px / 16;
	const closest = scale.reduce((a, b) => (Math.abs(rem - b / 4) < Math.abs(rem - a / 4) ? b : a));
	return closest;
}

/**
 * Apply a fix to component. Uses simple string replacement patterns.
 * Returns true if any fix was applied.
 */
function applyFixes(componentPath, suggestions) {
	const fullPath = join(COMPONENTS_BASE, componentPath);
	if (!existsSync(fullPath) || suggestions.length === 0) return false;

	let code = readFileSync(fullPath, 'utf8');
	let applied = 0;

	for (const s of suggestions) {
		if (s.type === 'GAP_MISMATCH' && s.fix && s.fix.includes('gap-')) {
			const gapMatch = s.fix.match(/gap-\[(\d+)px\]|gap-(\d+)/);
			if (gapMatch) {
				const newGap = gapMatch[1] || gapMatch[2];
				// Try to replace existing gap class
				const gapRe = /gap-\d+|gap-\[\d+px\]/;
				if (gapRe.test(code)) {
					code = code.replace(gapRe, `gap-[${newGap}px]`);
					applied++;
				}
			}
		}
		// More fix types can be added here (padding, margin, etc.)
	}

	if (applied > 0) {
		writeFileSync(fullPath, code);
		return true;
	}
	return false;
}

/**
 * Run single section test.
 */
async function runSectionTest(section, project = 'figma-validation-desktop') {
	return new Promise((resolve) => {
		const proc = spawn(
			'pnpm',
			['exec', 'playwright', 'test', `tests/figma-validation/sections/${section}.spec.ts`, '--project=' + project],
			{ cwd: APP, stdio: ['inherit', 'pipe', 'pipe'], env: { ...process.env, CI: '1' } }
		);

		let stdout = '';
		proc.stdout?.on('data', (d) => (stdout += d.toString()));

		proc.on('close', (code) => {
			resolve({ passed: code === 0, stdout });
		});
	});
}

/**
 * Process one component through correction loop.
 */
async function correctComponent(section, project, iteration = 1) {
	const mapping = SECTION_MAP[section];
	if (!mapping) return { section, status: 'SKIP', reason: 'Unknown section', passed: false };

	const viewport = project.includes('mobile') ? 'mobile' : 'desktop';
	const diffPath = join(APP, 'test-results', 'visual-diffs', viewport, section, 'diff-figma.png');

	// 1. Analyze diff
	const diffAnalysis = await analyzeDiffImage(diffPath);
	if (!diffAnalysis) {
		return { section, status: 'NO_DIFF', reason: 'No diff image found (test may have passed)', passed: true };
	}

	// 2. Load Figma spec and component
	const figmaSpec = loadFigmaSpec(mapping.nodeId);
	const componentCode = loadComponent(mapping.componentPath);

	// 3. Generate suggestions (structured format for AI/fix tools)
	const suggestions = generateFixSuggestions(section, diffAnalysis, figmaSpec, componentCode);
	const issuesOutput = {
		component: mapping.componentPath,
		issues: suggestions.map((s) => ({
			type: s.type,
			location: s.location,
			expected: s.expected,
			actual: s.actual,
			fix: s.fix,
		})),
	};

	// 4. Apply fixes (limited - script does heuristic fixes only)
	const fixed = applyFixes(mapping.componentPath, suggestions);

	// 5. Re-run test
	const testResult = await runSectionTest(section, project);

	return {
		section,
		iteration,
		diffPixels: diffAnalysis.totalDiffPixels,
		suggestions,
		issuesOutput,
		fixesApplied: fixed,
		passed: testResult.passed,
	};
}

/**
 * Process failures with parallel correction (max 3 concurrent).
 */
async function processFailures(failures, project, iteration) {
	const results = [];
	for (let i = 0; i < failures.length; i += MAX_PARALLEL) {
		const chunk = failures.slice(i, i + MAX_PARALLEL);
		const chunkResults = await Promise.all(
			chunk.map((f) => correctComponent(f.section, project, iteration))
		);
		results.push(...chunkResults);
	}
	return results;
}

/**
 * Load or create correction history for a component.
 */
function loadCorrectionHistory(section) {
	const historyPath = join(AUDIT_REPORTS, `correction-history-${section}.json`);
	if (existsSync(historyPath)) {
		try {
			return JSON.parse(readFileSync(historyPath, 'utf8'));
		} catch {
			return { section, iterations: [] };
		}
	}
	return { section, iterations: [] };
}

function saveCorrectionHistory(section, history) {
	mkdirSync(AUDIT_REPORTS, { recursive: true });
	const historyPath = join(AUDIT_REPORTS, `correction-history-${section}.json`);
	writeFileSync(historyPath, JSON.stringify(history, null, 2));
}

/**
 * Main correction loop.
 */
async function main() {
	const args = process.argv.slice(2);
	const project = args.find((a) => a.startsWith('--project='))?.split('=')[1] ?? 'figma-validation-desktop';
	const sectionsArg = args.find((a) => a.startsWith('--sections='))?.split('=')[1];
	const sections = sectionsArg ? sectionsArg.split(',').map((s) => s.trim()) : null;

	console.log('Component Correction Loop');
	console.log('========================');
	console.log('Project:', project);
	console.log('Sections:', sections ?? 'all');
	console.log('');

	mkdirSync(AUDIT_REPORTS, { recursive: true });

	// 1. Run tests
	console.log('Running tests...');
	const { code, failures } = await runTests(project, sections);

	if (failures.length === 0) {
		console.log('All tests passed. Nothing to correct.');
		writeReport(AUDIT_REPORTS, project, [], []);
		return;
	}

	console.log(`Found ${failures.length} failure(s):`, failures.map((f) => f.section).join(', '));

	// 2. Correction loop (max 5 iterations per component)
	const allResults = [];
	const componentIterations = new Map();

	for (let iter = 1; iter <= MAX_ITERATIONS; iter++) {
		const toFix = failures.filter((f) => {
			const count = componentIterations.get(f.section) ?? 0;
			return count < MAX_ITERATIONS;
		});

		if (toFix.length === 0) break;

		console.log(`\n--- Iteration ${iter} ---`);
		const results = await processFailures(toFix, project, iter);

		for (const r of results) {
			const count = componentIterations.get(r.section) ?? 0;
			componentIterations.set(r.section, count + 1);

			const history = loadCorrectionHistory(r.section);
			history.iterations.push({
				timestamp: new Date().toISOString(),
				iteration: iter,
				passed: r.passed,
				diffPixels: r.diffPixels,
				suggestions: r.suggestions ?? [],
				issuesOutput: r.issuesOutput,
				fixesApplied: r.fixesApplied ?? false,
			});
			saveCorrectionHistory(r.section, history);

			allResults.push(r);
			const status = r.passed ?? (r.status === 'NO_DIFF');
			console.log(`  ${r.section}: ${status ? 'PASS' : 'FAIL'} (diff: ${r.diffPixels ?? '?'} px)`);

			if (r.passed || r.status === 'NO_DIFF') {
				failures.splice(
					failures.findIndex((f) => f.section === r.section),
					1
				);
			}
		}

		if (failures.length === 0) break;
	}

	// 3. Write report
	writeReport(AUDIT_REPORTS, project, failures, allResults);
	console.log('\nReport written to _audit-reports/correction-loop-execution-*.md');
}

function writeReport(auditDir, project, remainingFailures, allResults) {
	const dateStr = new Date().toISOString().slice(0, 10);
	const reportPath = join(auditDir, `correction-loop-execution-${dateStr}.md`);

	let md = `# Component Correction Loop — Execution Report\n\n`;
	md += `**Date**: ${new Date().toISOString()}\n`;
	md += `**Project**: ${project}\n\n`;

	md += `## Summary\n\n`;
	md += `| Metric | Value |\n|--------|-------|\n`;
	md += `| Total processed | ${allResults.length} |\n`;
	md += `| Passed | ${allResults.filter((r) => r.passed).length} |\n`;
	md += `| Remaining failures | ${remainingFailures.length} |\n\n`;

	if (remainingFailures.length > 0) {
		md += `## Escalated to Manual Review\n\n`;
		for (const f of remainingFailures) {
			md += `- **${f.section}**: ${f.error || 'Diff exceeds threshold'}\n`;
		}
		md += `\n`;
	}

	md += `## Correction History\n\n`;
	for (let i = 0; i < allResults.length; i++) {
		const r = allResults[i];
		md += `### ${r.section}${r.iteration ? ` (Iteration ${r.iteration})` : ''}\n`;
		md += `- Component: \`${SECTION_MAP[r.section]?.componentPath ?? 'N/A'}\`\n`;
		md += `- Status: ${r.passed ? 'PASS' : 'FAIL'}\n`;
		md += `- Diff pixels: ${r.diffPixels ?? 'N/A'}\n`;
		md += `- Fixes applied: ${r.fixesApplied ? 'Yes' : 'No'}\n`;
		if (r.issuesOutput?.issues?.length > 0) {
			md += `- Issues (structured):\n`;
			md += '```json\n';
			md += JSON.stringify(r.issuesOutput, null, 2);
			md += '\n```\n';
		} else if (r.suggestions?.length > 0) {
			md += `- Suggestions:\n`;
			for (const s of r.suggestions) {
				md += `  - ${s.type}: ${s.location} — ${s.fix}\n`;
			}
		}
		md += `\n`;
	}

	writeFileSync(reportPath, md);
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
