/**
 * Cycle 1 Verification — 7 critical fixes.
 * Run: pnpm exec playwright test tests/cycle1-verification.spec.ts --project=desktop
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('cycle 1 verification', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(500);

	// Disable smooth scroll
	await page.addInitScript(() => {
		document.documentElement.style.scrollBehavior = 'auto';
	});

	const results: Record<string, unknown> = {};

	// 1. Header top bar background color (contains phone links)
	const topBar = page.locator('header div:has(a[href^="tel:"])').first();
	const topBarBg = await topBar.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return {
			backgroundColor: c.backgroundColor,
			className: el.className,
		};
	}).catch(() => ({}));
	results.topBarColor = topBarBg;

	// 2. Logo dimensions (measure Logo element, not anchor)
	const logo = page.locator('header a[href="/"] [data-testid="logo"], header a[href="/"] .logo').first();
	const logoDims = await logo.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return {
			width: c.width,
			height: c.height,
			className: el.className,
		};
	}).catch(() => ({}));
	results.logoDims = logoDims;

	// 3. Nav text color (header overlays hero, theme=dark)
	const navLink = page.locator('header nav a[href="/catalog"]').first();
	const navColor = await navLink.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return {
			color: c.color,
			className: el.className,
		};
	}).catch(() => ({}));
	results.navColor = navColor;

	// 4. Hero heading letter-spacing
	const heroHeading = page.locator('[data-testid="hero"] .hero__heading').first();
	const heroTracking = await heroHeading.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return {
			letterSpacing: c.letterSpacing,
			textContent: el.textContent?.slice(0, 50),
		};
	}).catch(() => ({}));
	results.heroTracking = heroTracking;

	// 5. Footer phone
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.waitForTimeout(300);
	const footerPhone = await page.locator('footer a[href^="tel:"]').first().innerText().catch(() => '');
	results.footerPhone = { text: footerPhone, has921: footerPhone.includes('921') };

	// 6. Footer menu order
	const menuOrder = await page.locator('footer nav[aria-label="Меню"] a').allInnerTexts().catch(() => []);
	results.footerMenu = { order: menuOrder };

	// 7. Catalog sublabel font-size
	const catalog = page.locator('[data-testid="catalog-section"]').first();
	await catalog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	const sublabel = catalog.locator('.section-header__sublabel').first();
	const sublabelSize = await sublabel.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return {
			fontSize: c.fontSize,
			textContent: el.textContent?.slice(0, 50),
		};
	}).catch(() => ({}));
	results.sublabelSize = sublabelSize;

	// Full page screenshot
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(200);
	await page.screenshot({ path: 'test-results/cycle1-verification-fullpage-1440px.png', fullPage: true });

	// Section screenshots
	const header = page.locator('header').first();
	await header.screenshot({ path: 'test-results/cycle1-verification-header-1440px.png' });

	const hero = page.locator('[data-testid="hero"]').first();
	await hero.screenshot({ path: 'test-results/cycle1-verification-hero-1440px.png' });

	const about = page.locator('.about-section').first();
	await about.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	await about.screenshot({ path: 'test-results/cycle1-verification-aboutus-1440px.png' });

	const catalogSection = page.locator('[data-testid="catalog-section"]').first();
	await catalogSection.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	await catalogSection.screenshot({ path: 'test-results/cycle1-verification-catalog-1440px.png' });

	const newArrivals = page.locator('.new-arrivals-section').first();
	await newArrivals.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	await newArrivals.screenshot({ path: 'test-results/cycle1-verification-newarrivals-1440px.png' });

	const portfolio = page.locator('.portfolio-section').first();
	await portfolio.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	await portfolio.screenshot({ path: 'test-results/cycle1-verification-portfolio-1440px.png' });

	const footer = page.locator('footer').first();
	await footer.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	await footer.screenshot({ path: 'test-results/cycle1-verification-footer-1440px.png' });

	// Write results to file for report generation
	const outDir = path.join(process.cwd(), '_audit-reports');
	if (!fs.existsSync(outDir)) {
		fs.mkdirSync(outDir, { recursive: true });
	}
	fs.writeFileSync(
		path.join(outDir, 'cycle1-verification-results.json'),
		JSON.stringify(results, null, 2),
		'utf-8'
	);

	console.log('=== CYCLE 1 VERIFICATION RESULTS ===');
	console.log(JSON.stringify(results, null, 2));
});
