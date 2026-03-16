/**
 * Quick: Catalog grid screenshot + blend verification.
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('catalog grid screenshot', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(500);

	const catalog = page.locator('[data-testid="catalog-section"]').first();
	await catalog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);

	const grid = catalog.locator('.grid').first();
	await grid.screenshot({ path: path.join(process.cwd(), 'test-results', 'final-showcase', 'catalog-grid-corrected-1440px.png') });

	const tilesWithImages = await catalog.locator('.category-tile--regular .category-tile__image').count();
	const blendMode = await catalog.locator('.category-tile__image').first().evaluate((el) => window.getComputedStyle(el).mixBlendMode).catch(() => '');
	const opacity = await catalog.locator('.category-tile__image').first().evaluate((el) => window.getComputedStyle(el).opacity).catch(() => '');

	console.log(`Tiles with images: ${tilesWithImages}/4 expected`);
	console.log(`Blend mode: ${blendMode}`);
	console.log(`Opacity: ${opacity}`);
});
