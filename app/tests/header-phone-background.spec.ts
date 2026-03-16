/**
 * Inspect Header top bar phone button background.
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('header phone button background inspection', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.waitForTimeout(500);

	const phoneBtn = page.locator('header a[href="tel:+79859239039"]').first();
	const styles = await phoneBtn.evaluate((el) => {
		const cs = window.getComputedStyle(el);
		return {
			backgroundColor: cs.backgroundColor,
			backgroundImage: cs.backgroundImage,
			background: cs.background,
			backgroundClip: cs.backgroundClip,
			backgroundOrigin: cs.backgroundOrigin,
			backgroundPosition: cs.backgroundPosition,
			backgroundRepeat: cs.backgroundRepeat,
			backgroundSize: cs.backgroundSize,
		};
	});

	const outDir = path.join(process.cwd(), 'test-results', 'header-inspection');
	if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

	const topBar = page.locator('header div:has(a[href^="tel:"])').first();
	await topBar.screenshot({ path: path.join(outDir, 'header-topbar-phones-1440px.png') });

	fs.writeFileSync(
		path.join(outDir, 'phone-button-styles.json'),
		JSON.stringify(styles, null, 2),
		'utf-8'
	);

	console.log('=== PHONE BUTTON COMPUTED STYLES ===');
	console.log(JSON.stringify(styles, null, 2));
});
