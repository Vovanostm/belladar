/**
 * P0 Figma verification — captures screenshots for discrepancy report.
 * Run: pnpm exec playwright test tests/p0-verification.spec.ts --project=desktop
 */
import { test, expect } from '@playwright/test';

test.describe('P0 Figma Verification', () => {
	test('capture header screenshot', async ({ page }) => {
		await page.goto('/');
		await page.setViewportSize({ width: 1440, height: 900 });
		const header = page.locator('header[data-testid="header"]').first();
		await expect(header).toBeVisible();
		await header.screenshot({ path: 'test-results/p0-header.png' });
	});

	test('capture hero screenshot', async ({ page }) => {
		await page.goto('/');
		await page.setViewportSize({ width: 1440, height: 900 });
		const hero = page.locator('[data-testid="hero"]').first();
		await expect(hero).toBeVisible();
		await hero.screenshot({ path: 'test-results/p0-hero.png' });
	});

	test('capture footer screenshot', async ({ page }) => {
		await page.goto('/');
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await page.waitForTimeout(500);
		const footer = page.locator('footer[data-testid="footer"]').first();
		await expect(footer).toBeVisible();
		await footer.screenshot({ path: 'test-results/p0-footer.png' });
	});
});
