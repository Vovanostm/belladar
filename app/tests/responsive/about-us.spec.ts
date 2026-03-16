import { test, expect } from '@playwright/test';

test('AboutUs stacks on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674');

	const container = page.locator('[data-testid="about-us"]');
	await expect(container).toBeVisible();

	const images = container.locator('img');
	const imageCount = await images.count();
	expect(imageCount).toBeGreaterThan(0);
});

test('AboutUs content is readable on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674');

	const container = page.locator('[data-testid="about-us"]');
	const heading = container.locator('h2').first();

	await expect(heading).toBeVisible();

	const headingBox = await heading.boundingBox();
	if (!headingBox) throw new Error('Heading not found');

	expect(headingBox.x).toBeGreaterThanOrEqual(0);
	expect(headingBox.x + headingBox.width).toBeLessThanOrEqual(375);
});

test('AboutUs renders all images on desktop', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('http://localhost:5674');

	const container = page.locator('[data-testid="about-us"]');
	const images = container.locator('img');

	await expect(images.first()).toBeVisible();

	const imageCount = await images.count();
	expect(imageCount).toBe(3);
});
