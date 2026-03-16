/**
 * Extracts reference screenshots for visual regression testing.
 * Run: pnpm run test:extract
 */

import { test } from '@playwright/test';
import { join } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { PAGE_SELECTORS, SECTION_SELECTORS } from './utils/visual-test.js';

const FIXTURES_BASE = join(process.cwd(), 'tests', 'visual', 'fixtures', 'figma');

const SECTIONS = [
	'header-logo',
	'header',
	'hero',
	'about',
	'catalog',
	'portfolio',
	'decor',
	'contacts',
	'blog',
	'form',
	'footer',
] as const;

const PAGES = ['brands-page', 'brand-detail-page', 'catalog-page', 'catalog-category-page', 'product-detail-page'] as const;

test.describe('Extract reference screenshots - homepage sections', () => {
	for (const section of SECTIONS) {
		test(section, async ({ page }, testInfo) => {
			const viewport = testInfo.project.name as 'mobile' | 'desktop';
			const outDir = join(FIXTURES_BASE, viewport);
			mkdirSync(outDir, { recursive: true });

			await page.goto('/', { waitUntil: 'networkidle' });
			await page.evaluate(() => document.fonts.ready);
			await new Promise((r) => setTimeout(r, 800));

			const selector = SECTION_SELECTORS[section] ?? `[data-testid="${section}"]`;
			const locator = page.locator(selector).first();
			await locator.waitFor({ state: 'visible', timeout: 15_000 });

			const buffer = await locator.screenshot({ type: 'png' });
			if (!buffer) throw new Error(`Failed to capture ${section}`);

			const outPath = join(outDir, `${section}.png`);
			writeFileSync(outPath, buffer);
		});
	}
});

test.describe('Extract reference screenshots - pages', () => {
	for (const pageName of PAGES) {
		test(pageName, async ({ page }, testInfo) => {
			const viewport = testInfo.project.name as 'mobile' | 'desktop';
			const outDir = join(FIXTURES_BASE, viewport);
			mkdirSync(outDir, { recursive: true });

			const { url, selector } = PAGE_SELECTORS[pageName];
			await page.goto(url, { waitUntil: 'networkidle' });
			await page.evaluate(() => document.fonts.ready);
			await new Promise((r) => setTimeout(r, 800));

			const locator = page.locator(selector).first();
			await locator.waitFor({ state: 'visible', timeout: 15_000 });

			const buffer = await locator.screenshot({ type: 'png' });
			if (!buffer) throw new Error(`Failed to capture ${pageName}`);

			const outPath = join(outDir, `${pageName}.png`);
			writeFileSync(outPath, buffer);
		});
	}
});

test.describe('Extract reference screenshots - mobile menu', () => {
	test('mobile-menu', async ({ page }, testInfo) => {
		const viewport = testInfo.project.name as 'mobile' | 'desktop';
		if (viewport !== 'mobile') return;

		const outDir = join(FIXTURES_BASE, viewport);
		mkdirSync(outDir, { recursive: true });

		await page.goto('/', { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		await new Promise((r) => setTimeout(r, 800));

		await page.getByRole('button', { name: 'Menu' }).click();
		await new Promise((r) => setTimeout(r, 300));

		const locator = page.locator('[data-testid="mobile-menu"]').first();
		await locator.waitFor({ state: 'visible', timeout: 5_000 });

		const buffer = await locator.screenshot({ type: 'png' });
		if (!buffer) throw new Error('Failed to capture mobile-menu');

		const outPath = join(outDir, 'mobile-menu.png');
		writeFileSync(outPath, buffer);
	});
});
