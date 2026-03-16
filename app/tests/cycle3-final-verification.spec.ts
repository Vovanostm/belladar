/**
 * Cycle 3 Final Verification — 10 fixes (7 Cycle 1 + 3 Cycle 3).
 * Run: pnpm exec playwright test tests/cycle3-final-verification.spec.ts --project=desktop
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('cycle 3 final verification', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(1500);

	const results: Record<string, unknown> = {};

	// ─── Cycle 1 Fixes ───────────────────────────────────────────────────────

	// 1. Header top bar background
	const topBar = page.locator('header div:has(a[href^="tel:"])').first();
	results.topBarColor = await topBar.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { backgroundColor: c.backgroundColor };
	}).catch(() => ({}));

	// 2. Logo dimensions
	const logo = page.locator('header a[href="/"] [data-testid="logo"]').first();
	results.logoDims = await logo.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { width: c.width, height: c.height };
	}).catch(() => ({}));

	// 3. Nav text color
	const navLink = page.locator('header nav a[href="/catalog"]').first();
	results.navColor = await navLink.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { color: c.color };
	}).catch(() => ({}));

	// 4. Hero letter-spacing
	const heroHeading = page.locator('[data-testid="hero"] .hero__heading').first();
	results.heroTracking = await heroHeading.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { letterSpacing: c.letterSpacing };
	}).catch(() => ({}));

	// 5. Footer phone
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.waitForTimeout(300);
	results.footerPhone = await page.locator('footer a[href^="tel:"]').first().innerText().catch(() => '');

	// 6. Footer menu order
	results.footerMenu = await page.locator('footer nav[aria-label="Меню"] a').allInnerTexts().catch(() => []);

	// 7. SectionHeader sublabel (Catalog)
	const catalog = page.locator('[data-testid="catalog-section"]').first();
	await catalog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	const sublabel = catalog.locator('.section-header__sublabel').first();
	results.sublabelSize = await sublabel.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { fontSize: c.fontSize };
	}).catch(() => ({}));

	// ─── Cycle 3 Fixes ───────────────────────────────────────────────────────

	// 8. CategoryTile label (regular tile)
	const categoryLabel = catalog.locator('.category-tile--regular .category-tile__label').first();
	results.categoryTileLabel = await categoryLabel.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { fontSize: c.fontSize, color: c.color };
	}).catch(() => ({}));

	// 9. NewArrivals brand link
	const newArrivals = page.locator('.new-arrivals-section').first();
	await newArrivals.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	const newArrivalsBrand = newArrivals.locator('.link-with-arrow--brand').first();
	results.newArrivalsBrand = await newArrivalsBrand.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { fontSize: c.fontSize, color: c.color };
	}).catch(() => ({}));

	// 10. NewDecor filter link
	const newDecor = page.locator('.new-decor-section').first();
	await newDecor.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	const newDecorFilter = newDecor.locator('.link-with-arrow--brand').first();
	results.newDecorFilter = await newDecorFilter.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { fontSize: c.fontSize, color: c.color };
	}).catch(() => ({}));

	// ─── Screenshots ─────────────────────────────────────────────────────────

	const cycle3Dir = path.join(process.cwd(), 'test-results', 'cycle3');
	if (!fs.existsSync(cycle3Dir)) {
		fs.mkdirSync(cycle3Dir, { recursive: true });
	}

	const sections = [
		{ id: 'header', selector: 'header' },
		{ id: 'hero', selector: '[data-testid="hero"]' },
		{ id: 'aboutus', selector: '.about-section' },
		{ id: 'catalog', selector: '[data-testid="catalog-section"]' },
		{ id: 'newarrivals', selector: '.new-arrivals-section' },
		{ id: 'newdecor', selector: '.new-decor-section' },
		{ id: 'portfolio', selector: '.portfolio-section' },
		{ id: 'contacts', selector: '.contacts-section' },
		{ id: 'blog', selector: '.blog-section' },
		{ id: 'footer', selector: 'footer[data-testid="footer"]' },
	];

	for (const { id, selector } of sections) {
		const loc = page.locator(selector).first();
		if ((await loc.count()) > 0) {
			await loc.scrollIntoViewIfNeeded();
			await page.waitForTimeout(200);
			await loc.screenshot({ path: path.join(cycle3Dir, `${id}-1440px.png`) });
		}
	}

	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(200);
	await page.screenshot({ path: path.join(cycle3Dir, 'fullpage-1440px.png'), fullPage: true });

	// Write results
	const outDir = path.join(process.cwd(), '..', '_audit-reports');
	if (!fs.existsSync(outDir)) {
		fs.mkdirSync(outDir, { recursive: true });
	}
	fs.writeFileSync(
		path.join(outDir, 'cycle3-verification-results.json'),
		JSON.stringify(results, null, 2),
		'utf-8'
	);

	console.log('=== CYCLE 3 VERIFICATION RESULTS ===');
	console.log(JSON.stringify(results, null, 2));
});
