/**
 * Verify Hero content aligned with header logo.
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('hero aligned verification', async ({ page }) => {
	await page.goto('http://localhost:5674/');

	const outDir = path.join(process.cwd(), 'test-results', 'hero-aligned');
	if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

	async function measure(viewport: { w: number; h: number }) {
		await page.setViewportSize({ width: viewport.w, height: viewport.h });
		await page.reload({ waitUntil: 'networkidle' });
		await page.waitForTimeout(500);

		return page.evaluate(() => {
			const logo = document.querySelector('header a[href="/"]');
			const heading = document.querySelector('.hero__heading');
			const promo = document.querySelector('.hero__promo');

			const logoRect = logo?.getBoundingClientRect();
			const headingRect = heading?.getBoundingClientRect();
			const promoRect = promo?.getBoundingClientRect();

			return {
				logoLeft: Math.round(logoRect?.left ?? 0),
				headingLeft: Math.round(headingRect?.left ?? 0),
				promoLeft: Math.round(promoRect?.left ?? 0),
			};
		});
	}

	// 1440px
	const m1440 = await measure({ w: 1440, h: 900 });
	await page.screenshot({
		path: path.join(outDir, 'hero-1440x900.png'),
		clip: { x: 0, y: 0, width: 1440, height: 500 },
	});

	// 1920px
	const m1920 = await measure({ w: 1920, h: 1080 });
	await page.screenshot({
		path: path.join(outDir, 'hero-1920x1080.png'),
		clip: { x: 0, y: 0, width: 1920, height: 500 },
	});

	const tolerance = 5;
	const aligned1440 =
		Math.abs(m1440.logoLeft - m1440.headingLeft) <= tolerance &&
		Math.abs(m1440.logoLeft - m1440.promoLeft) <= tolerance &&
		Math.abs(m1440.logoLeft - 20) <= tolerance;

	const aligned1920 =
		Math.abs(m1920.logoLeft - m1920.headingLeft) <= tolerance &&
		Math.abs(m1920.logoLeft - m1920.promoLeft) <= tolerance;

	const result = {
		'1440x900': {
			logoLeft: m1440.logoLeft,
			headingLeft: m1440.headingLeft,
			promoLeft: m1440.promoLeft,
		},
		'1920x1080': {
			logoLeft: m1920.logoLeft,
			headingLeft: m1920.headingLeft,
			promoLeft: m1920.promoLeft,
		},
		assessment: {
			alignedAt1440: aligned1440,
			alignedAt1920: aligned1920,
			allAligned: aligned1440 && aligned1920,
		},
		screenshots: ['hero-1440x900.png', 'hero-1920x1080.png'],
	};

	fs.writeFileSync(path.join(outDir, 'measurements.json'), JSON.stringify(result, null, 2), 'utf-8');

	console.log('=== HERO ALIGNED VERIFICATION ===');
	console.log(JSON.stringify(result, null, 2));
});
