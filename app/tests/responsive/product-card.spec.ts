import { test, expect } from '@playwright/test';

test('ProductCard fills grid cell at 375px (2-col grid)', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674/catalog');

	const card = page.locator('[data-testid="product-card"]').first();
	await expect(card).toBeVisible();

	const cardBox = await card.boundingBox();
	if (!cardBox) throw new Error('Product card not found');

	expect(cardBox.width).toBeGreaterThan(150);
	expect(cardBox.width).toBeLessThan(180);
});

test('ProductCard fills grid cell at 1440px (4-col grid)', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('http://localhost:5674/catalog');

	const card = page.locator('[data-testid="product-card"]').first();
	await expect(card).toBeVisible();

	const cardBox = await card.boundingBox();
	if (!cardBox) throw new Error('Product card not found');

	expect(cardBox.width).toBeGreaterThan(325);
	expect(cardBox.width).toBeLessThan(345);
});

test('ProductCard image maintains aspect ratio', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674/catalog');

	const image = page.locator('[data-testid="product-card"]').first().locator('img').first();
	const box = await image.boundingBox();
	if (!box) throw new Error('Product image not found');

	const ratio = box.width / box.height;
	expect(ratio).toBeGreaterThan(0.95);
	expect(ratio).toBeLessThan(1.05);
});

test('ProductCard price uses fluid typography', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('http://localhost:5674/catalog');

	const price = page
		.locator('[data-testid="product-card"]')
		.first()
		.locator('[data-testid="product-price"]');
	await expect(price).toBeVisible();

	const fontSize = await price.evaluate((el) => window.getComputedStyle(el).fontSize);

	const sizeValue = parseInt(fontSize);
	expect(sizeValue).toBeGreaterThanOrEqual(12);
	expect(sizeValue).toBeLessThanOrEqual(24);
});
