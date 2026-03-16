/**
 * P0 Phone Button Transparency Verification.
 * Run: pnpm exec playwright test tests/p0-phone-transparency.spec.ts --project=desktop
 */
import { test, expect } from '@playwright/test';

test('P0 phone button transparency verification', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(300);

	// Find phone buttons (links with tel: in top bar)
	const phoneLinks = page.locator('header a[href^="tel:"]');
	const count = await phoneLinks.count();
	expect(count).toBeGreaterThanOrEqual(2);

	// Screenshot 1: Default state (transparent background)
	const header = page.locator('header[data-testid="header"]').first();
	await expect(header).toBeVisible();
	await header.screenshot({ path: 'test-results/p0-phone-default.png' });

	// DevTools-style inspection: get classes and computed styles for first phone button
	const firstPhone = phoneLinks.first();
	const inspection = await firstPhone.evaluate((el) => {
		const computed = window.getComputedStyle(el);
		return {
			className: el.className,
			classList: Array.from(el.classList),
			backgroundColor: computed.backgroundColor,
			background: computed.background,
			hasBgTransparent: el.classList.contains('bg-transparent') || el.className.includes('bg-transparent'),
			hasHoverBg: el.className.includes('hover:bg') || el.className.includes('bg-white'),
		};
	});

	// Screenshot 2: Hover state
	await firstPhone.hover();
	await page.waitForTimeout(200);
	const inspectionHover = await firstPhone.evaluate((el) => {
		const computed = window.getComputedStyle(el);
		return {
			backgroundColor: computed.backgroundColor,
		};
	});
	await header.screenshot({ path: 'test-results/p0-phone-hover.png' });

	// Output for report
	console.log('=== PHONE BUTTON INSPECTION (default) ===');
	console.log(JSON.stringify(inspection, null, 2));
	console.log('\n=== PHONE BUTTON INSPECTION (hover) ===');
	console.log(JSON.stringify(inspectionHover, null, 2));

	// Check second phone button too
	const secondPhone = phoneLinks.nth(1);
	const inspection2 = await secondPhone.evaluate((el) => {
		const computed = window.getComputedStyle(el);
		return {
			className: el.className,
			backgroundColor: computed.backgroundColor,
		};
	});
	console.log('\n=== SECOND PHONE BUTTON ===');
	console.log(JSON.stringify(inspection2, null, 2));
});
