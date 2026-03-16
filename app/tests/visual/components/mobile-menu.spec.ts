import { test, expect } from '@playwright/test';
import { assertVisualMatch, type Viewport } from '../utils/visual-test.js';

test.describe('Mobile menu', () => {
	test('matches reference when open', async ({ page }, testInfo) => {
		const viewport = testInfo.project.name as Viewport;
		if (viewport !== 'mobile') return;

		await page.goto('/', { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		await new Promise((r) => setTimeout(r, 800));

		await page.getByRole('button', { name: 'Menu' }).click();
		await new Promise((r) => setTimeout(r, 300));

		const locator = page.locator('[data-testid="mobile-menu"]').first();
		await locator.waitFor({ state: 'visible', timeout: 5_000 });
		const buffer = await locator.screenshot({ type: 'png' });
		if (!buffer) throw new Error('Failed to capture mobile-menu');
		const actualBuffer = Buffer.from(buffer);

		const result = assertVisualMatch(actualBuffer, 'mobile-menu', viewport, {
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Diff ${result.diffPercentage.toFixed(4)}% exceeds 0.05%`).toBe(true);
	});
});
