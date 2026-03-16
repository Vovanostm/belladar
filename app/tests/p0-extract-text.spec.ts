/**
 * Extracts visible text from P0 sections for verification report.
 */
import { test } from '@playwright/test';

test('extract P0 section text', async ({ page }) => {
	await page.goto('/');
	await page.setViewportSize({ width: 1440, height: 900 });

	const header = await page.locator('header').first().innerText();
	const hero = await page.locator('[data-testid="hero"]').first().innerText();
	const footer = await page.locator('footer').first().innerText();

	// Output for report
	console.log('=== HEADER ===');
	console.log(header);
	console.log('\n=== HERO ===');
	console.log(hero);
	console.log('\n=== FOOTER ===');
	console.log(footer);
});
