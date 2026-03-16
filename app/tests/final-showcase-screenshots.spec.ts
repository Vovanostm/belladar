/**
 * Final Showcase Screenshots — high-quality captures after all fixes.
 * Run: pnpm exec playwright test tests/final-showcase-screenshots.spec.ts --project=desktop
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('capture final showcase screenshots', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(2000);

	const outDir = path.join(process.cwd(), 'test-results', 'final-showcase');
	if (!fs.existsSync(outDir)) {
		fs.mkdirSync(outDir, { recursive: true });
	}

	// 1. Full page
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(300);
	await page.screenshot({
		path: path.join(outDir, 'fullpage-final-1440px.png'),
		fullPage: true,
	});

	// 2. Hero (with header)
	const hero = page.locator('[data-testid="hero"]').first();
	await hero.scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);
	await hero.screenshot({ path: path.join(outDir, 'hero-final-1440px.png') });

	// 3. Catalog (with images)
	const catalog = page.locator('[data-testid="catalog-section"]').first();
	await catalog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);
	await catalog.screenshot({ path: path.join(outDir, 'catalog-final-1440px.png') });

	// 4. NewArrivals (with brand link)
	const newArrivals = page.locator('.new-arrivals-section').first();
	await newArrivals.scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);
	await newArrivals.screenshot({ path: path.join(outDir, 'newarrivals-final-1440px.png') });

	// 5. Footer
	const footer = page.locator('footer[data-testid="footer"]').first();
	await footer.scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);
	await footer.screenshot({ path: path.join(outDir, 'footer-final-1440px.png') });

	// Close-ups
	// Catalog grid (tiles with images)
	const catalogGrid = catalog.locator('.grid').first();
	await catalogGrid.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	await catalogGrid.screenshot({ path: path.join(outDir, 'catalog-grid-closeup-1440px.png') });

	// NewArrivals brand link
	const brandLink = newArrivals.locator('.link-with-arrow--brand').first();
	await brandLink.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	await brandLink.screenshot({ path: path.join(outDir, 'newarrivals-brand-closeup-1440px.png') });

	// Footer menu
	const footerMenu = footer.locator('nav[aria-label="Меню"]').first();
	await footerMenu.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	await footerMenu.screenshot({ path: path.join(outDir, 'footer-menu-closeup-1440px.png') });

	console.log(`Screenshots saved to ${outDir}`);
});
