/**
 * Hero content alignment at different viewports.
 * Run: pnpm exec playwright test tests/hero-responsive-alignment.spec.ts --project=desktop
 */
import { test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const outDir = path.join(process.cwd(), 'test-results', 'hero-responsive');

async function measureAndCapture(page: import('@playwright/test').Page, viewport: { w: number; h: number }, label: string) {
	await page.setViewportSize({ width: viewport.w, height: viewport.h });
	await page.reload({ waitUntil: 'networkidle' });
	await page.waitForTimeout(500);

	const measurements = await page.evaluate(() => {
		const logo = document.querySelector('header a[href="/"]');
		const heading = document.querySelector('.hero__heading');
		const heroContainer = document.querySelector('.hero__container');
		const headerInner = document.querySelector('header [class*="max-w"]');

		const logoRect = logo?.getBoundingClientRect();
		const headingRect = heading?.getBoundingClientRect();
		const containerRect = heroContainer?.getBoundingClientRect();
		const headerInnerRect = headerInner?.getBoundingClientRect();

		const containerStyles = heroContainer ? window.getComputedStyle(heroContainer as Element) : null;

		return {
			logoLeft: logoRect?.left ?? 0,
			headingLeft: headingRect?.left ?? 0,
			containerLeft: containerRect?.left ?? 0,
			headerInnerLeft: headerInnerRect?.left ?? 0,
			containerMaxWidth: containerStyles?.maxWidth ?? '',
			containerMarginLeft: containerStyles?.marginLeft ?? '',
			containerMarginRight: containerStyles?.marginRight ?? '',
		};
	});

	await page.screenshot({
		path: path.join(outDir, `hero-${label}-${viewport.w}x${viewport.h}.png`),
		clip: { x: 0, y: 0, width: viewport.w, height: Math.min(500, viewport.h) },
	});

	return measurements;
}

test('hero responsive alignment', async ({ page }) => {
	if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

	await page.goto('http://localhost:5674/');

	// 1440px
	const m1440 = await measureAndCapture(page, { w: 1440, h: 900 }, 'alignment');
	// 1920px
	const m1920 = await measureAndCapture(page, { w: 1920, h: 1080 }, 'alignment');
	// 768px
	const m768 = await measureAndCapture(page, { w: 768, h: 1024 }, 'alignment');

	const aligned1440 = Math.abs(m1440.logoLeft - m1440.headingLeft) < 5;
	const aligned1920 = Math.abs(m1920.logoLeft - m1920.headingLeft) < 5;

	const result = {
		'1440x900': {
			logoLeft: m1440.logoLeft,
			headingLeft: m1440.headingLeft,
			diff: m1440.headingLeft - m1440.logoLeft,
			containerMaxWidth: m1440.containerMaxWidth,
		},
		'1920x1080': {
			logoLeft: m1920.logoLeft,
			headingLeft: m1920.headingLeft,
			diff: m1920.headingLeft - m1920.logoLeft,
			containerMaxWidth: m1920.containerMaxWidth,
		},
		'768x1024': {
			logoLeft: m768.logoLeft,
			headingLeft: m768.headingLeft,
			containerMaxWidth: m768.containerMaxWidth,
		},
		assessment: {
			alignedAt1440: aligned1440,
			alignedAt1920: aligned1920,
			contentAlignedWithLogo: aligned1440 && aligned1920,
		},
		screenshots: [
			`hero-alignment-1440x900.png`,
			`hero-alignment-1920x1080.png`,
			`hero-alignment-768x1024.png`,
		],
	};

	fs.writeFileSync(
		path.join(outDir, 'measurements.json'),
		JSON.stringify(result, null, 2),
		'utf-8'
	);

	console.log('=== HERO RESPONSIVE ALIGNMENT ===');
	console.log(JSON.stringify(result, null, 2));
});
