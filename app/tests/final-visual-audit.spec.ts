/**
 * Final Visual Audit — Catalog images + all sections.
 * Run: pnpm exec playwright test tests/final-visual-audit.spec.ts --project=desktop
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('final visual audit', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(1500);

	const results: Record<string, unknown> = {};

	// ─── Catalog Section (Latest Fix) ───────────────────────────────────────

	const catalog = page.locator('[data-testid="catalog-section"]').first();
	await catalog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);

	// Category order (expected: Тумбы, Столы, Диваны, Шкафы, Стулья, Кресла, Кровати, Для ванной, Прочее)
	const categoryLabels = await catalog
		.locator('.category-tile--regular .category-tile__label')
		.allInnerTexts();
	results.catalogOrder = categoryLabels;

	// Images on tiles
	const tilesWithImages = await catalog.locator('.category-tile--regular .category-tile__image').count();
	const imagesByLabel = await catalog.locator('.category-tile--regular').evaluateAll((els) =>
		els.map((el) => {
			const img = el.querySelector('.category-tile__image');
			const label = el.querySelector('.category-tile__label')?.textContent?.trim() || '';
			return { label, hasImage: !!img, src: (img as HTMLImageElement)?.src };
		})
	);
	results.catalogImages = { tilesWithImages, total: categoryLabels.length, byLabel: imagesByLabel };

	// Blend mode on first image
	const firstImage = catalog.locator('.category-tile__image').first();
	results.catalogBlendMode = await firstImage.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return {
			mixBlendMode: c.mixBlendMode,
			opacity: c.opacity,
		};
	}).catch(() => ({}));

	// Label font-size
	const firstLabel = catalog.locator('.category-tile--regular .category-tile__label').first();
	results.catalogLabelSize = await firstLabel.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return { fontSize: c.fontSize };
	}).catch(() => ({}));

	// ─── Cycle 1+3 Fixes (Quick verification) ─────────────────────────────────

	results.topBarColor = await page
		.locator('header div:has(a[href^="tel:"])')
		.first()
		.evaluate((el) => window.getComputedStyle(el).backgroundColor)
		.catch(() => '');

	results.heroTracking = await page
		.locator('[data-testid="hero"] .hero__heading')
		.first()
		.evaluate((el) => window.getComputedStyle(el).letterSpacing)
		.catch(() => '');

	results.heroPromo = await page
		.locator('[data-testid="hero"] .hero__promo, [data-testid="hero"] [class*="promo"]')
		.first()
		.innerText()
		.catch(() => '');

	results.footerPhone = await page.locator('footer a[href^="tel:"]').first().innerText().catch(() => '');
	results.footerMenu = await page.locator('footer nav[aria-label="Меню"] a').allInnerTexts().catch(() => []);

	// AboutUs heading alignment
	results.aboutUsAlign = await page
		.locator('.about-section .section-header__title')
		.first()
		.evaluate((el) => window.getComputedStyle(el).textAlign)
		.catch(() => '');

	// Blog title alignment
	results.blogAlign = await page
		.locator('.blog-section .section-header__title')
		.first()
		.evaluate((el) => window.getComputedStyle(el).textAlign)
		.catch(() => '');

	// NewArrivals brand link
	results.newArrivalsBrand = await page
		.locator('.new-arrivals-section .link-with-arrow--brand')
		.first()
		.evaluate((el) => ({
			fontSize: window.getComputedStyle(el).fontSize,
			color: window.getComputedStyle(el).color,
		}))
		.catch(() => ({}));

	// NewDecor filter
	results.newDecorFilter = await page
		.locator('.new-decor-section .link-with-arrow--brand')
		.first()
		.evaluate((el) => ({
			fontSize: window.getComputedStyle(el).fontSize,
			color: window.getComputedStyle(el).color,
		}))
		.catch(() => ({}));

	// Portfolio section
	results.portfolioCta = await page
		.locator('.project-card__cta')
		.first()
		.evaluate((el) => {
			const label = el.querySelector('.project-card__cta-label');
			return label ? window.getComputedStyle(label as Element).fontSize : '';
		})
		.catch(() => '');

	// ─── Screenshots ─────────────────────────────────────────────────────────

	const auditDir = path.join(process.cwd(), 'test-results', 'final-audit');
	if (!fs.existsSync(auditDir)) fs.mkdirSync(auditDir, { recursive: true });

	await catalog.screenshot({ path: path.join(auditDir, 'catalog-final-1440px.png') });

	const sections = [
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
			await loc.screenshot({ path: path.join(auditDir, `${id}-1440px.png`) });
		}
	}

	// Write results
	const outDir = path.join(process.cwd(), '..', '_audit-reports');
	if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
	fs.writeFileSync(
		path.join(outDir, 'final-audit-results.json'),
		JSON.stringify(results, null, 2),
		'utf-8'
	);

	console.log('=== FINAL VISUAL AUDIT RESULTS ===');
	console.log(JSON.stringify(results, null, 2));
});

