/**
 * P0 Final Verification — checks all fixes after hard refresh.
 * Run: pnpm exec playwright test tests/p0-final-verification.spec.ts --project=desktop
 */
import { test, expect } from '@playwright/test';

test('P0 final verification', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });

	// Hard refresh (Cmd+Shift+R equivalent)
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(300);

	// Extract header text
	const headerText = await page.locator('header').first().innerText();

	// Capture header screenshot
	const header = page.locator('header[data-testid="header"]').first();
	await expect(header).toBeVisible();
	await header.screenshot({ path: 'test-results/p0-final-header.png' });

	// Scroll to footer and capture
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.waitForTimeout(500);

	const footerText = await page.locator('footer').first().innerText();

	// Capture footer screenshot (address section)
	const footer = page.locator('footer[data-testid="footer"]').first();
	await expect(footer).toBeVisible();
	await footer.screenshot({ path: 'test-results/p0-final-footer.png' });

	// Output for report
	console.log('=== HEADER ===');
	console.log(headerText);
	console.log('\n=== FOOTER ===');
	console.log(footerText);
});
