#!/usr/bin/env node
/**
 * Component-level visual regression test generator.
 *
 * Reads figma/component-mappings.json and figma/screenshots/components/manifest.json,
 * filters mappings with testId (data-testid), and generates Playwright tests per component.
 *
 * Usage:
 *   node scripts/generate-component-tests.mjs
 *   cd app && node scripts/generate-component-tests.mjs
 *
 * Inputs:
 *   - figma/component-mappings.json
 *   - figma/screenshots/components/manifest.json (optional - for baseline availability)
 *
 * Output:
 *   - tests/visual-regression/components/{ComponentName}.spec.ts
 *   - _audit-reports/component-tests-generation-2026-03-13.md
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.join(__dirname, '..');
const ROOT = path.join(APP_ROOT, '..');

const MAPPINGS_PATH = path.join(ROOT, 'figma', 'component-mappings.json');
const MANIFEST_PATH = path.join(ROOT, 'figma', 'screenshots', 'components', 'manifest.json');
const FIGMA_SCREENSHOTS_DIR = path.join(ROOT, 'figma', 'screenshots', 'components');
const OUTPUT_DIR = path.join(APP_ROOT, 'tests', 'visual-regression', 'components');
const AUDIT_REPORT_PATH = path.join(APP_ROOT, '_audit-reports', 'component-tests-generation-2026-03-13.md');

/** Components that require a different page (not homepage) */
const COMPONENT_URL_OVERRIDES = {
	AboutUs: '/about',
	ContactForm: '/contacts',
};

/** Components not rendered on any page (Storybook-only) — skip test generation */
const COMPONENT_SKIP = new Set(['Decor', 'NovinkiDecora']);

/** Extract component base name from path (e.g., "sections/Hero.svelte" -> "Hero") */
function getComponentName(componentPath) {
	const base = path.basename(componentPath, '.svelte');
	return base;
}

/** Convert node ID for file naming (1:234 -> 1-234) */
function nodeIdToFile(nodeId) {
	return nodeId.replace(':', '-');
}

/** Pick primary Figma node for a component (prefer Section/Title nodes) */
function pickPrimaryNode(mappings) {
	const sectionLike = mappings.find((m) =>
		/Section|Title|Header|Footer|Hero|Catalog|About|Portfolio|Contact|Blog|Form|Novinki|Decor/i.test(
			m.figmaName
		)
	);
	return sectionLike ?? mappings[0];
}

/** Generate test file content for a component */
function generateTestFile(componentName, testId, primaryNode, hasFigmaBaseline) {
	const nodeIdFile = nodeIdToFile(primaryNode.figmaNodeId);
	const snapshotName = `${componentName}-${nodeIdFile}`;
	const baseUrl = COMPONENT_URL_OVERRIDES[componentName] ?? '/';

	return `import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { compareImages } from '../../visual/utils/compare.js';

const FIGMA_BASELINE = join(process.cwd(), '..', 'figma', 'screenshots', 'components', '${nodeIdFile}.png');

test.describe('${componentName} - Component-Level Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('${baseUrl}', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 500));
  });

  test('matches Figma node ${primaryNode.figmaNodeId}', async ({ page }) => {
    const locator = page.locator('[data-testid="${testId}"]').first();
    await locator.scrollIntoViewIfNeeded();
    await locator.waitFor({ state: 'visible', timeout: 10_000 });

    const buffer = await locator.screenshot({ type: 'png' });
    if (!buffer) throw new Error(\`Failed to capture screenshot for [data-testid="${testId}"]\`);

    if (!existsSync(FIGMA_BASELINE)) {
      test.skip(true, \`Figma baseline not found: \${FIGMA_BASELINE}. Run: FIGMA_ACCESS_TOKEN=xxx pnpm run figma:component-screenshots\`);
      return;
    }

    const expectedBuffer = readFileSync(FIGMA_BASELINE);
    const result = compareImages(Buffer.from(buffer), expectedBuffer, {
      threshold: 0.5,
      pixelThreshold: 0.2,
      diffOutputDir: join(process.cwd(), 'test-results', 'component-diffs', '${componentName}'),
      diffImageName: '${snapshotName}-diff.png',
    });

    expect(result.passed, \`Component diff \${result.diffPercentage.toFixed(4)}% exceeds 0.5%\`).toBe(true);
  });
});
`;
}

async function main() {
	console.log('🔧 Component Test Generator\n');

	if (!fs.existsSync(MAPPINGS_PATH)) {
		console.error('❌ component-mappings.json not found:', MAPPINGS_PATH);
		process.exit(1);
	}

	const mappingsData = JSON.parse(await fs.promises.readFile(MAPPINGS_PATH, 'utf-8'));
	const mappings = mappingsData.mappings ?? [];

	const withTestId = mappings.filter((m) => m.testId != null && m.testId !== '');
	if (withTestId.length === 0) {
		console.error('❌ No mappings with testId found. Add data-testid attributes to components.');
		process.exit(1);
	}

	// Group by (componentPath, testId) and pick primary node per group
	const byKey = new Map();
	for (const m of withTestId) {
		const key = `${m.componentPath}::${m.testId}`;
		if (!byKey.has(key)) byKey.set(key, []);
		byKey.get(key).push(m);
	}

	// Deduplicate by componentName (Hero.svelte + sections/Hero.svelte -> one Hero)
	// Prefer section-level nodes (HeroSection over HeroSubtitle)
	const byComponentName = new Map();
	for (const [, group] of byKey) {
		const primary = pickPrimaryNode(group);
		const componentName = getComponentName(primary.componentPath);
		const existing = byComponentName.get(componentName);
		const isSectionLevel = /\b(Section|Header|Footer|Banner|Title)\b/i.test(primary.figmaName);
		if (!existing || (isSectionLevel && !existing.isSectionLevel)) {
			byComponentName.set(componentName, {
				componentName,
				testId: primary.testId,
				primaryNode: primary,
				allNodes: group,
				isSectionLevel,
			});
		}
	}

	let components = Array.from(byComponentName.values());
	components = components.filter((c) => !COMPONENT_SKIP.has(c.componentName));
	components.sort((a, b) => a.componentName.localeCompare(b.componentName));

	await fs.promises.mkdir(OUTPUT_DIR, { recursive: true });

	// Remove tests for skipped components
	for (const name of COMPONENT_SKIP) {
		const p = path.join(OUTPUT_DIR, `${name}.spec.ts`);
		if (fs.existsSync(p)) {
			await fs.promises.unlink(p);
			console.log('   Removed (skipped):', path.relative(ROOT, p));
		}
	}

	let manifest = { screenshots: [] };
	if (fs.existsSync(MANIFEST_PATH)) {
		manifest = JSON.parse(await fs.promises.readFile(MANIFEST_PATH, 'utf-8'));
	}

	const availableNodes = new Set(
		(manifest.screenshots ?? []).map((s) => (s.nodeId ?? s.path?.replace('.png', '').replace(/-/g, ':')))
	);

	const generated = [];
	const skipped = [];

	for (const { componentName, testId, primaryNode } of components) {
		const nodeIdFile = nodeIdToFile(primaryNode.figmaNodeId);
		const hasBaseline = fs.existsSync(path.join(FIGMA_SCREENSHOTS_DIR, `${nodeIdFile}.png`));

		const content = generateTestFile(componentName, testId, primaryNode, hasBaseline);
		const outPath = path.join(OUTPUT_DIR, `${componentName}.spec.ts`);

		await fs.promises.writeFile(outPath, content, 'utf-8');
		generated.push({
			component: componentName,
			testId,
			nodeId: primaryNode.figmaNodeId,
			baseline: hasBaseline ? '✅' : '❌',
			path: outPath,
		});

		if (!hasBaseline) {
			skipped.push(`${componentName} (node ${primaryNode.figmaNodeId})`);
		}
	}

	// Write audit report
	const reportDir = path.dirname(AUDIT_REPORT_PATH);
	await fs.promises.mkdir(reportDir, { recursive: true });

	const report = `# Component Tests Generation Report

**Generated**: ${new Date().toISOString()}
**Script**: \`app/scripts/generate-component-tests.mjs\`

## Summary

| Metric | Value |
|--------|-------|
| Mappings with testId | ${withTestId.length} |
| Unique components | ${components.length} |
| Skipped (not on page) | ${COMPONENT_SKIP.size} |
| Tests generated | ${generated.length} |
| With Figma baseline | ${generated.filter((g) => g.baseline === '✅').length} |
| Missing baseline | ${skipped.length} |

## Generated Tests

| Component | testId | Figma Node | Baseline |
|-----------|--------|------------|----------|
${generated.map((g) => `| ${g.component} | \`${g.testId}\` | ${g.nodeId} | ${g.baseline} |`).join('\n')}

## Skipped Components (not rendered on any page)

${Array.from(COMPONENT_SKIP)
	.map((s) => `- ${s}`)
	.join('\n')}

## Missing Baselines

${skipped.length === 0 ? 'None.' : skipped.map((s) => `- ${s}`).join('\n')}

To generate Figma screenshots:
\`\`\`bash
FIGMA_ACCESS_TOKEN=xxx pnpm run figma:component-screenshots
\`\`\`

## Usage

\`\`\`bash
# Run component tests
pnpm run test:components

# Update snapshots (if using toHaveScreenshot)
pnpm run test:components -- --update-snapshots
\`\`\`

## Isolation Strategy

Tests use the app pages where components are rendered:
- **Homepage** (\`/\`): Hero, Catalog, Novinki, Portfolio, Contacts, Blog, Footer, Header, Logo
- **Override URLs**: AboutUs → \`/about\`, ContactForm → \`/contacts\`
- **Skipped**: Decor, NovinkiDecora (Storybook-only)

Each test:
1. Navigates to the component's page
2. Waits for fonts and network idle
3. Scrolls element into view, locates \`[data-testid="..."]\`
4. Captures element screenshot
5. Compares with Figma baseline (pixelmatch, 0.5% threshold)
`;

	await fs.promises.writeFile(AUDIT_REPORT_PATH, report, 'utf-8');

	console.log('   Input:  ', path.relative(ROOT, MAPPINGS_PATH));
	console.log('   Output: ', path.relative(ROOT, OUTPUT_DIR));
	console.log('   Report: ', path.relative(ROOT, AUDIT_REPORT_PATH));
	console.log('');
	console.log(`   Generated ${generated.length} test files`);
	console.log(`   With baseline: ${generated.filter((g) => g.baseline === '✅').length}`);
	console.log(`   Missing baseline: ${skipped.length}`);
	console.log('');
	console.log('✅ Done');
}

main().catch((err) => {
	console.error('\n❌ Error:', err.message);
	process.exit(1);
});
