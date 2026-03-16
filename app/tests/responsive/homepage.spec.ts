import { test, expect } from '@playwright/test';

test('Homepage renders all sections responsively at 375px', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674');

	await expect(page.locator('[data-testid="hero"]')).toBeVisible();
	await expect(page.locator('[data-testid="about-us"]')).toBeVisible();
	await expect(page.locator('[data-testid="catalog"]')).toBeVisible();
	await expect(page.locator('[data-testid="portfolio"]')).toBeVisible();
	await expect(page.locator('[data-testid="blog"]')).toBeVisible();
	await expect(page.locator('[data-testid="footer"]')).toBeVisible();

	const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
	expect(scrollWidth).toBeLessThanOrEqual(375);
});

test('Homepage renders at 1440px', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('http://localhost:5674');

	await expect(page.locator('[data-testid="hero"]')).toBeVisible();

	await expect(page).toHaveScreenshot('homepage-desktop.png', {
		fullPage: true,
		maxDiffPixels: 500
	});
});

test('No horizontal scroll on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674');

	const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth);
	const viewportWidth = 375;

	expect(bodyScrollWidth).toBeLessThanOrEqual(viewportWidth);
});
