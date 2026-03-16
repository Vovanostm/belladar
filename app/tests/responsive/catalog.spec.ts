import { test, expect } from '@playwright/test';

test('Catalog uses 2-col grid on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674');

	const grid = page.locator('[data-testid="catalog"]').locator('.grid').first();

	const columns = await grid.evaluate((el) => window.getComputedStyle(el).gridTemplateColumns);

	const columnCount = columns.split(' ').length;
	expect(columnCount).toBe(2);
});

test('Catalog uses 5-col grid on desktop', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('http://localhost:5674');

	const grid = page.locator('[data-testid="catalog"]').locator('.grid').first();

	const columns = await grid.evaluate((el) => window.getComputedStyle(el).gridTemplateColumns);

	const columnCount = columns.split(' ').length;
	expect(columnCount).toBe(5);
});
