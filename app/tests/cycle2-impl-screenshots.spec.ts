/**
 * Cycle 2 — Capture implementation screenshots for visual comparison.
 * Run: pnpm exec playwright test tests/cycle2-impl-screenshots.spec.ts --project=desktop
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const SECTIONS = [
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

test('cycle 2 capture implementation screenshots', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(2000);

	const implDir = path.join(process.cwd(), 'test-results', 'impl');
	if (!fs.existsSync(implDir)) {
		fs.mkdirSync(implDir, { recursive: true });
	}

	for (const { id, selector } of SECTIONS) {
		const loc = page.locator(selector).first();
		const count = await loc.count();
		if (count === 0) {
			console.warn(`Section ${id}: selector "${selector}" not found`);
			continue;
		}
		await loc.scrollIntoViewIfNeeded();
		await page.waitForTimeout(300);
		const filepath = path.join(implDir, `${id}-1440px.png`);
		await loc.screenshot({ path: filepath });
		console.log(`Captured: ${filepath}`);
	}

	// Full page for reference
	await page.evaluate(() => window.scrollTo(0, 0));
	await page.waitForTimeout(200);
	await page.screenshot({
		path: path.join(implDir, 'fullpage-1440px.png'),
		fullPage: true,
	});
});
