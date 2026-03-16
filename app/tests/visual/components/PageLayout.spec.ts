import { test, expect } from '@playwright/test';

test.describe('PageLayout data-testid', () => {
	test('homepage main has no data-testid when dataTestId not provided', async ({ page }) => {
		await page.goto('/');
		const main = page.locator('.page-layout main').first();
		await expect(main).toBeVisible();
		// Must not render data-testid="undefined"
		await expect(main).not.toHaveAttribute('data-testid', 'undefined');
		// When dataTestId is not provided, attribute should be absent
		const dataTestId = await main.getAttribute('data-testid');
		expect(dataTestId).toBeNull();
	});

	test('catalog page main has data-testid when dataTestId provided', async ({ page }) => {
		await page.goto('/catalog');
		const main = page.locator('.page-layout main').first();
		await expect(main).toBeVisible();
		await expect(main).toHaveAttribute('data-testid', 'catalog-page');
	});
});
