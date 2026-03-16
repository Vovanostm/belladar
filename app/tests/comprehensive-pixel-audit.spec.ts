/**
 * Comprehensive Pixel Audit — captures all sections for Figma comparison.
 * Run: pnpm exec playwright test tests/comprehensive-pixel-audit.spec.ts --project=desktop
 */
import { test, expect } from '@playwright/test';

test('comprehensive pixel audit', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(300);

	const results: Record<string, unknown> = {};

	// 1. Hero
	const hero = page.locator('[data-testid="hero"]').first();
	await expect(hero).toBeVisible();
	results.hero = {
		text: await hero.innerText(),
		cta2: await hero.locator('a[href="#contact"]').first().innerText().catch(() => ''),
		promo: await hero.locator('[role="banner"], .hero__promo, [data-node-id="1:935"]').first().innerText().catch(() => ''),
		headingFont: await hero.locator('.hero__heading').evaluate((el) => {
			const c = window.getComputedStyle(el);
			return { fontFamily: c.fontFamily, fontSize: c.fontSize };
		}).catch(() => ({})),
	};
	await hero.screenshot({ path: 'test-results/audit-01-hero.png' });

	// 2. About
	const about = page.locator('.about-section').first();
	await about.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	results.about = {
		text: await about.innerText().catch(() => ''),
		headerAlign: await about.locator('.about-section__header, [class*="SectionHeader"]').first().evaluate((el) => {
			const c = window.getComputedStyle(el);
			return { textAlign: c.textAlign };
		}).catch(() => ({})),
	};
	await about.screenshot({ path: 'test-results/audit-02-about.png' });

	// 3. Catalog
	const catalog = page.locator('[data-testid="catalog-section"]').first();
	await catalog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	results.catalog = {
		text: await catalog.innerText().catch(() => ''),
		gridCols: await catalog.locator('.grid').first().evaluate((el) => {
			const c = window.getComputedStyle(el);
			return { gridTemplateColumns: c.gridTemplateColumns };
		}).catch(() => ({})),
		hasCatalogLink: await catalog.locator('a[href="/catalog"]').count() > 0,
	};
	await catalog.screenshot({ path: 'test-results/audit-03-catalog.png' });

	// 4. New Arrivals
	const newArrivals = page.locator('.new-arrivals-section').first();
	await newArrivals.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	results.newArrivals = {
		text: await newArrivals.innerText().catch(() => ''),
		linkText: await newArrivals.locator('a[href*="vittorio"]').first().innerText().catch(() => ''),
	};
	await newArrivals.screenshot({ path: 'test-results/audit-04-newarrivals.png' });

	// 5. New Decor
	const newDecor = page.locator('.new-decor-section').first();
	await newDecor.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	results.newDecor = {
		text: await newDecor.innerText().catch(() => ''),
		linkText: await newDecor.locator('a[href*="dekor"]').first().innerText().catch(() => ''),
	};
	await newDecor.screenshot({ path: 'test-results/audit-05-newdecor.png' });

	// 6. Portfolio
	const portfolio = page.locator('.portfolio-section').first();
	await portfolio.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	results.portfolio = {
		text: await portfolio.innerText().catch(() => ''),
		ctaText: await portfolio.locator('a[href*="projects"]').first().innerText().catch(() => ''),
	};
	await portfolio.screenshot({ path: 'test-results/audit-06-portfolio.png' });

	// 7. Contacts
	const contacts = page.locator('.contacts-section').first();
	await contacts.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	results.contacts = {
		text: await contacts.innerText().catch(() => ''),
		hours: await contacts.locator('.contacts-section__hours').first().innerText().catch(() => ''),
	};
	await contacts.screenshot({ path: 'test-results/audit-07-contacts.png' });

	// 8. Blog
	const blog = page.locator('.blog-section').first();
	await blog.scrollIntoViewIfNeeded();
	await page.waitForTimeout(200);
	results.blog = {
		text: await blog.innerText().catch(() => ''),
		headerAlign: await blog.locator('.blog-section__header').first().evaluate((el) => {
			const title = el.querySelector('h2, [class*="title"]');
			return title ? { textAlign: window.getComputedStyle(title).textAlign } : {};
		}).catch(() => ({})),
		linkText: await blog.locator('a[href="/blog"]').first().innerText().catch(() => ''),
	};
	await blog.screenshot({ path: 'test-results/audit-08-blog.png' });

	// 9. Footer
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.waitForTimeout(300);
	const footer = page.locator('footer[data-testid="footer"]').first();
	results.footer = {
		text: await footer.innerText().catch(() => ''),
		columns: await footer.locator('.footer__grid > *').count(),
		hasNewsletter: (await footer.innerText()).includes('Подпишитесь') || (await footer.innerText()).includes('рассылк'),
	};
	await footer.screenshot({ path: 'test-results/audit-09-footer.png' });

	// Logo font (header)
	results.logoFont = await page.locator('header a[href="/"] svg, header [class*="Logo"]').first().evaluate((el) => {
		const parent = el.closest('a');
		return parent ? { className: parent.className } : {};
	}).catch(() => ({}));

	console.log('=== AUDIT RESULTS ===');
	console.log(JSON.stringify(results, null, 2));
});
