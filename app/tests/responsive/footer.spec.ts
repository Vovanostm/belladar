import { test, expect } from '@playwright/test';

test('Footer form does not overflow on 375px viewport', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674');

	const footer = page.locator('[data-testid="footer"]');
	const form = footer.locator('#contact-form');

	const formBox = await form.boundingBox();
	if (!formBox) throw new Error('Form not found');

	expect(formBox.width).toBeLessThanOrEqual(335);
});

test('Footer form uses 320px width on desktop', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('http://localhost:5674');

	const form = page.locator('#contact-form');
	const formBox = await form.boundingBox();
	if (!formBox) throw new Error('Form not found');

	expect(formBox.width).toBe(320);
});
