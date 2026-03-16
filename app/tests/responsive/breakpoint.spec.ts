import { test, expect } from '@playwright/test';

test('Mobile accent color applies at 1000px viewport', async ({ page }) => {
	await page.setViewportSize({ width: 1000, height: 800 });
	await page.goto('http://localhost:5674');

	const button = page.locator('button').first();
	const color = await button.evaluate((el) =>
		window.getComputedStyle(el).getPropertyValue('--color-accent')
	);

	expect(color.trim()).toBe('#ff7e2a');
});

test('Desktop accent color applies at 1024px viewport', async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 800 });
	await page.goto('http://localhost:5674');

	const button = page.locator('button').first();
	const color = await button.evaluate((el) =>
		window.getComputedStyle(el).getPropertyValue('--color-accent')
	);

	expect(color.trim()).toBe('#c78c55');
});
