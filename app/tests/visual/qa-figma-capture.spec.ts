/**
 * Captures full-page screenshots for manual QA comparison against Figma.
 * Run: pnpm exec playwright test qa-figma-capture --project=mobile --project=desktop
 *
 * Output: qa-comparison/app/ (main.png, main-mobile.png, catalog.png, etc.)
 */

import { test } from '@playwright/test';
import { join } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';

const OUT_BASE = join(process.cwd(), '..', 'qa-comparison', 'app');

const PAGE_CONFIG: Array<{
	name: string;
	url: string;
	desktopFile: string;
	mobileFile: string;
}> = [
	{ name: 'homepage', url: '/', desktopFile: 'main.png', mobileFile: 'main-mobile.png' },
	{ name: 'catalog', url: '/catalog', desktopFile: 'catalog.png', mobileFile: 'catalog-mobile.png' },
	{
		name: 'product-detail',
		url: '/products/1',
		desktopFile: 'catalog-item.png',
		mobileFile: 'catalog-item-mobile.png',
	},
	{ name: 'brands', url: '/brands', desktopFile: 'brands.png', mobileFile: 'brands-mobile.png' },
	{
		name: 'brand-detail',
		url: '/brands/vittorio-grifoni',
		desktopFile: 'selected-brand.png',
		mobileFile: 'selected-brand-mobile.png',
	},
];

test.describe('QA Figma capture - full page screenshots', () => {
	for (const { name, url, desktopFile, mobileFile } of PAGE_CONFIG) {
		test(`${name} @desktop`, async ({ page }, testInfo) => {
			if (testInfo.project.name !== 'desktop') return;

			mkdirSync(OUT_BASE, { recursive: true });

			await page.goto(url, { waitUntil: 'networkidle' });
			await page.evaluate(() => document.fonts.ready);
			await new Promise((r) => setTimeout(r, 800));

			const buffer = await page.screenshot({ type: 'png', fullPage: true });
			if (!buffer) throw new Error(`Failed to capture ${name} desktop`);

			writeFileSync(join(OUT_BASE, desktopFile), buffer);
		});

		test(`${name} @mobile`, async ({ page }, testInfo) => {
			if (testInfo.project.name !== 'mobile') return;

			mkdirSync(OUT_BASE, { recursive: true });

			await page.goto(url, { waitUntil: 'networkidle' });
			await page.evaluate(() => document.fonts.ready);
			await new Promise((r) => setTimeout(r, 800));

			const buffer = await page.screenshot({ type: 'png', fullPage: true });
			if (!buffer) throw new Error(`Failed to capture ${name} mobile`);

			writeFileSync(join(OUT_BASE, mobileFile), buffer);
		});
	}
});
