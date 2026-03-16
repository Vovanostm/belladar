/**
 * Final Pixel-Perfect Verification — checks all 4 fixes.
 * Run: pnpm exec playwright test tests/final-pixel-perfect-verification.spec.ts --project=desktop
 */
import { test, expect } from '@playwright/test';

test('final pixel-perfect verification', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });

	// Hard refresh (Cmd+Shift+R equivalent)
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(300);

	const results: Record<string, unknown> = {};

	// 1. Hero promo bar
	const hero = page.locator('[data-testid="hero"]').first();
	const promoText = await hero.locator('[role="banner"], .hero__promo, [data-node-id="1:935"]').first().innerText().catch(() => '');
	results.heroPromo = {
		text: promoText,
		hasPокупку: promoText.includes('покупку'),
		hasЗаказ: promoText.includes('заказ'),
	};
	await hero.screenshot({ path: 'test-results/final-hero.png' });

	// 2. AboutUs heading alignment
	const about = page.locator('.about-section').first();
	await about.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	const aboutHeader = about.locator('.about-section__header .section-header__title, .about-section [class*="title"]').first();
	const aboutAlign = await aboutHeader.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return {
			textAlign: c.textAlign,
			className: el.className,
			classList: Array.from(el.classList),
			hasAlignCenter: el.classList.contains('align-center') || el.closest('.align-center') !== null,
		};
	}).catch(() => ({}));
	results.aboutUs = aboutAlign;
	await about.screenshot({ path: 'test-results/final-about.png' });

	// 3. Blog title alignment
	const blog = page.locator('.blog-section').first();
	await blog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	const blogTitle = blog.locator('.section-header__title, h2').first();
	const blogAlign = await blogTitle.evaluate((el) => {
		const c = window.getComputedStyle(el);
		const parent = el.closest('.section-header');
		return {
			textAlign: c.textAlign,
			parentTextAlign: parent ? window.getComputedStyle(parent).textAlign : null,
			className: el.className,
			classList: Array.from(el.classList),
			hasAlignRight: el.classList.contains('align-right') || (parent && parent.classList.contains('align-right')),
		};
	}).catch(() => ({}));
	results.blog = blogAlign;
	await blog.screenshot({ path: 'test-results/final-blog.png' });

	// 4. Catalog orange tile (category-tile--special, last in grid)
	const catalog = page.locator('[data-testid="catalog-section"]').first();
	await catalog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	const orangeTile = catalog.locator('.category-tile--special').first();
	const catalogTileText = await orangeTile.innerText().catch(() => '');
	results.catalog = {
		orangeTileText: catalogTileText,
		hasКаталог: catalogTileText.includes('Каталог'),
		hasВсеКатегории: catalogTileText.includes('Все категории'),
	};
	await catalog.screenshot({ path: 'test-results/final-catalog.png' });

	// AboutUs: also check parent SectionHeader for align-center
	const aboutSectionHeader = about.locator('.section-header').first();
	results.aboutSectionHeader = await aboutSectionHeader.evaluate((el) => {
		const c = window.getComputedStyle(el);
		const inner = el.querySelector('.section-header__inner');
		return {
			sectionHeaderClass: el.className,
			innerAlign: inner ? window.getComputedStyle(inner).alignItems : null,
			innerTextAlign: inner ? window.getComputedStyle(inner.querySelector('.section-header__title, h2') || inner).textAlign : null,
			titleTextAlign: (() => {
				const title = el.querySelector('.section-header__title, h2');
				return title ? window.getComputedStyle(title).textAlign : null;
			})(),
		};
	}).catch(() => ({}));

	// Blog: check SectionHeader structure
	const blogSectionHeader = blog.locator('.section-header').first();
	results.blogSectionHeader = await blogSectionHeader.evaluate((el) => {
		const title = el.querySelector('.section-header__title, h2');
		return {
			className: el.className,
			titleTextAlign: title ? window.getComputedStyle(title).textAlign : null,
			innerAlign: (() => {
				const inner = el.querySelector('.section-header__inner');
				return inner ? window.getComputedStyle(inner).alignItems : null;
			})(),
		};
	}).catch(() => ({}));

	console.log('=== VERIFICATION RESULTS ===');
	console.log(JSON.stringify(results, null, 2));
});
