/**
 * Cycle 4 — Typography & Zen Antique Font Investigation.
 * Run: pnpm exec playwright test tests/cycle4-typography-investigation.spec.ts --project=desktop
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('cycle 4 typography investigation', async ({ page }) => {
	// Capture font network requests
	const fontRequests: { url: string; status?: number; size?: number }[] = [];
	page.on('response', (response) => {
		const url = response.url();
		if (
			url.includes('zen-antique') ||
			url.includes('.woff2') ||
			url.includes('.woff')
		) {
			fontRequests.push({
				url: url.split('/').pop() || url,
				status: response.status(),
			});
		}
	});

	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(2000);

	const results: Record<string, unknown> = {};

	// Get all section titles with their parent section and computed font
	results.sectionTitles = await page.evaluate(() => {
		const titles = document.querySelectorAll('.section-header__title');
		return Array.from(titles).map((el, i) => {
			const computed = window.getComputedStyle(el);
			const section = el.closest(
				'.about-section, .catalog-section, .new-arrivals-section, .new-decor-section, .portfolio-section, .contacts-section, .blog-section'
			);
			const sectionClass = section?.className?.split(' ')[0] || `title-${i}`;
			return {
				index: i,
				section: sectionClass,
				text: el.textContent?.slice(0, 40) || '',
				fontFamily: computed.fontFamily,
				fontSize: computed.fontSize,
				fontWeight: computed.fontWeight,
			};
		});
	});

	// Font requests (Zen Antique)
	results.fontRequests = fontRequests;

	// Portfolio CTA
	const portfolioCta = page.locator('.project-card__cta').first();
	results.portfolioCta = await portfolioCta.evaluate((el) => {
		const c = window.getComputedStyle(el);
		const label = el.querySelector('.project-card__cta-label');
		const arrow = el.querySelector('.project-card__cta-arrow');
		const labelStyle = label ? window.getComputedStyle(label as Element) : null;
		const arrowBox = arrow ? (arrow as SVGElement).getBoundingClientRect() : null;
		return {
			labelFontSize: labelStyle?.fontSize,
			labelFontWeight: labelStyle?.fontWeight,
			arrowWidth: arrowBox?.width,
			arrowHeight: arrowBox?.height,
		};
	}).catch(() => ({}));

	// ProductCard price
	const productPrice = page.locator('.product-card__price').first();
	results.productPrice = await productPrice.evaluate((el) => {
		const c = window.getComputedStyle(el);
		return {
			fontSize: c.fontSize,
			fontWeight: c.fontWeight,
		};
	}).catch(() => ({}));

	// Screenshots of section titles (close-up)
	const cycle4Dir = path.join(process.cwd(), 'test-results', 'cycle4');
	if (!fs.existsSync(cycle4Dir)) {
		fs.mkdirSync(cycle4Dir, { recursive: true });
	}

	const sections = [
		{ id: 'aboutus', selector: '.about-section .section-header__title' },
		{ id: 'catalog', selector: '.catalog-section .section-header__title' },
		{ id: 'newarrivals', selector: '.new-arrivals-section .section-header__title' },
		{ id: 'portfolio', selector: '.portfolio-section .section-header__title' },
	];

	for (const { id, selector } of sections) {
		const loc = page.locator(selector).first();
		if ((await loc.count()) > 0) {
			await loc.scrollIntoViewIfNeeded();
			await page.waitForTimeout(200);
			await loc.screenshot({
				path: path.join(cycle4Dir, `title-${id}-1440px.png`),
			});
		}
	}

	// Write results
	const outDir = path.join(process.cwd(), '..', '_audit-reports');
	if (!fs.existsSync(outDir)) {
		fs.mkdirSync(outDir, { recursive: true });
	}
	fs.writeFileSync(
		path.join(outDir, 'cycle4-investigation-results.json'),
		JSON.stringify(results, null, 2),
		'utf-8'
	);

	console.log('=== CYCLE 4 TYPOGRAPHY INVESTIGATION ===');
	console.log(JSON.stringify(results, null, 2));
});
