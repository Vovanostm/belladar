/**
 * P0 Re-verification after hard refresh — checks updated state.
 * Run: pnpm exec playwright test tests/p0-reverification.spec.ts --project=desktop
 */
import { test, expect } from '@playwright/test';

test('P0 re-verification after hard refresh', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });

	// Hard refresh (Cmd+Shift+R / Ctrl+Shift+R equivalent)
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(500);

	// Extract header text for verification
	const headerText = await page.locator('header').first().innerText();

	// Capture header screenshot
	const header = page.locator('header[data-testid="header"]').first();
	await expect(header).toBeVisible();
	await header.screenshot({ path: 'test-results/p0-reverification-header.png' });

	// Extract footer address
	const footerText = await page.locator('footer').first().innerText();

	// Output for report
	console.log('=== HEADER TEXT ===');
	console.log(headerText);
	console.log('\n=== FOOTER TEXT (address section) ===');
	console.log(footerText);
});
