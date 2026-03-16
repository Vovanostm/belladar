import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { compareImages } from './utils/compare.js';

const BASELINE_PATH = join(process.cwd(), 'tests/visual/fixtures/figma/desktop/catalog.png');
const RESULTS_DIR = join(process.cwd(), 'tests/visual/results');

test.describe('Catalog Section Visual Validation', () => {
	test('matches Figma baseline at 1451px', async ({ page }) => {
		// Match Figma baseline dimensions (1451×826) - set viewport to 1451 so section renders at full width
		await page.setViewportSize({ width: 1451, height: 900 });

		await page.goto('http://localhost:6006/iframe.html?id=organisms-catalog--default&viewMode=story', {
			waitUntil: 'networkidle',
		});
		await page.evaluate(() => document.fonts.ready);
		await page.waitForSelector('#storybook-root', { state: 'attached', timeout: 15_000 });
		await page.waitForTimeout(500);

		const catalogSection = page.locator('[data-testid="catalog"]');
		await expect(catalogSection).toBeVisible();

		const screenshot = await catalogSection.screenshot({ type: 'png' });
		if (!screenshot) throw new Error('Failed to capture Catalog screenshot');

		if (!existsSync(BASELINE_PATH)) {
			test.skip(true, `Figma baseline not found: ${BASELINE_PATH}. Run Task 4 to prepare baseline.`);
			return;
		}

		const expectedBuffer = readFileSync(BASELINE_PATH);
		const actualBuffer = Buffer.from(screenshot);

		mkdirSync(RESULTS_DIR, { recursive: true });
		writeFileSync(join(RESULTS_DIR, 'catalog-actual.png'), actualBuffer);
		writeFileSync(join(RESULTS_DIR, 'catalog-baseline.png'), expectedBuffer);

		const comparison = compareImages(actualBuffer, expectedBuffer, {
			threshold: 2,
			pixelThreshold: 0.2,
			diffOutputDir: RESULTS_DIR,
			diffImageName: 'catalog-diff.png',
			allowHeightDifference: true,
			maxHeightDifferencePercent: 40,
		});

		expect(
			comparison.diffPercentage,
			`Catalog diff ${comparison.diffPercentage.toFixed(4)}% exceeds 2% threshold`
		).toBeLessThan(2.0);
	});
});
