/**
 * Cycle 6 — Verify 5 critical fixes (Hero promo + AboutUs steps).
 * Run: pnpm exec playwright test tests/cycle6-verification.spec.ts --project=desktop
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('cycle 6 verification', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(1000);

	const outDir = path.join(process.cwd(), 'test-results', 'cycle6-verification');
	if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

	const results: Record<string, unknown> = {};

	// ─── Hero: Promo bar ─────────────────────────────────────────────────────

	const hero = page.locator('[data-testid="hero"]').first();
	await hero.scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);

	const promo = hero.locator('.hero__promo').first();
	const promoStyles = await promo.evaluate((el) => {
		const cs = window.getComputedStyle(el);
		const rect = el.getBoundingClientRect();
		const heroRect = el.closest('[data-testid="hero"]')?.getBoundingClientRect();
		return {
			top: cs.top,
			topPx: parseFloat(cs.top) || 0,
			text: el.textContent?.trim().slice(0, 80) || '',
			rectTop: rect.top,
			heroTop: heroRect?.top ?? 0,
			offsetFromHeroTop: heroRect ? rect.top - heroRect.top : 0,
		};
	}).catch(() => ({}));
	results.promoStyles = promoStyles;

	const promoText = await promo.innerText().catch(() => '');
	results.promoText = promoText;
	results.promoHasPokupku = promoText.includes('покупку');
	results.promoHasZakaz = promoText.includes('заказ');

	await hero.screenshot({ path: path.join(outDir, 'hero-promo-1440px.png') });

	// ─── AboutUs: Step titles ───────────────────────────────────────────────

	const about = page.locator('.about-section').first();
	await about.scrollIntoViewIfNeeded();
	await page.waitForTimeout(300);

	const stepTitles = await about.locator('.step-block__title').allInnerTexts().catch(() => []);
	results.stepTitles = stepTitles.map((t) => t.trim());

	await about.screenshot({ path: path.join(outDir, 'aboutus-steps-1440px.png') });

	// Write results
	const reportPath = path.join(process.cwd(), '..', '_audit-reports', 'cycle6-verification-results.json');
	if (!fs.existsSync(path.dirname(reportPath))) fs.mkdirSync(path.dirname(reportPath), { recursive: true });
	fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), 'utf-8');

	console.log('=== CYCLE 6 VERIFICATION ===');
	console.log(JSON.stringify(results, null, 2));
});
