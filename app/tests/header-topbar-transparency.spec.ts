/**
 * Verify header top bar transparency — hero visible behind phone numbers.
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('header top bar transparency verification', async ({ page }) => {
	await page.goto('http://localhost:5674/');
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.waitForTimeout(500);

	const outDir = path.join(process.cwd(), 'test-results', 'header-transparency');
	if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

	// Top bar div (contains phone numbers)
	const topBar = page.locator('header div:has(a[href^="tel:"])').first();
	const bgColor = await topBar.evaluate((el) => window.getComputedStyle(el).backgroundColor);
	const bgImage = await topBar.evaluate((el) => window.getComputedStyle(el).backgroundImage);

	// Full screenshot: header + hero
	await page.screenshot({
		path: path.join(outDir, 'header-hero-full-1440px.png'),
		clip: { x: 0, y: 0, width: 1440, height: 500 },
	});

	// Close-up of top bar area
	await topBar.screenshot({ path: path.join(outDir, 'header-topbar-closeup-1440px.png') });

	const isTransparent =
		bgColor === 'rgba(0, 0, 0, 0)' ||
		bgColor === 'transparent' ||
		(bgColor.startsWith('rgba') && bgColor.includes(', 0)'));
	const heroVisible = isTransparent;

	fs.writeFileSync(
		path.join(outDir, 'verification-result.json'),
		JSON.stringify(
			{
				backgroundColor: bgColor,
				backgroundImage: bgImage,
				isTransparent,
				heroVisibleBehindTopBar: heroVisible,
			},
			null,
			2
		),
		'utf-8'
	);

	console.log('Top bar background-color:', bgColor);
	console.log('Hero visible behind top bar:', heroVisible ? 'YES' : 'NO');
});
