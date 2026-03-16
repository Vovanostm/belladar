import { test, expect } from '@playwright/test';

const viewports = [
	{ name: 'mobile', width: 375, height: 667 },
	{ name: 'desktop', width: 1440, height: 900 }
];

for (const viewport of viewports) {
	test(`Hero renders at ${viewport.name} (${viewport.width}px)`, async ({ page }) => {
		await page.setViewportSize({
			width: viewport.width,
			height: viewport.height
		});

		await page.goto('http://localhost:5674');

		const hero = page.locator('[data-testid="hero"]');
		await expect(hero).toBeVisible();

		await expect(hero).toHaveScreenshot(`hero-${viewport.name}.png`, {
			maxDiffPixels: 100,
			threshold: 0.05
		});
	});
}

test('Hero content is centered on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674');

	const subtitle = page.locator('[data-testid="hero"]').locator('p').first();
	const box = await subtitle.boundingBox();
	const heroBox = await page.locator('[data-testid="hero"]').boundingBox();
	if (!box || !heroBox) throw new Error('Hero elements not found');

	const subtitleCenter = box.x + box.width / 2;
	const heroCenter = heroBox.x + heroBox.width / 2;

	expect(Math.abs(subtitleCenter - heroCenter)).toBeLessThan(20);
});

test('Hero content is right-aligned on desktop', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('http://localhost:5674');

	const subtitle = page.locator('[data-testid="hero"]').locator('p').first();
	const box = await subtitle.boundingBox();
	if (!box) throw new Error('Hero subtitle not found');

	expect(box.x + box.width).toBeGreaterThan(1200);
	expect(box.x + box.width).toBeLessThan(1320);
});
