/**
 * Captures screenshots for pixel-perfect validation report.
 * Run: pnpm exec playwright test validation-capture --project=mobile --project=desktop
 *
 * Output: test-results/validation-capture/
 * - header-desktop.png, header-mobile.png
 * - homepage-full-desktop.png, homepage-full-mobile.png
 */

import { test } from '@playwright/test';
import { join } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { capturePageArea, SECTION_SELECTORS } from './utils/visual-test.js';

const OUT_BASE = join(process.cwd(), 'test-results', 'validation-capture');

test.describe('Validation capture - screenshots for report', () => {
	test('Header desktop 1440px', async ({ page }, testInfo) => {
		if (testInfo.project.name !== 'desktop') return;
		mkdirSync(OUT_BASE, { recursive: true });
		const buffer = await capturePageArea(page, '/', SECTION_SELECTORS['header']);
		writeFileSync(join(OUT_BASE, 'header-desktop.png'), buffer);
	});

	test('Header mobile 375px', async ({ page }, testInfo) => {
		if (testInfo.project.name !== 'mobile') return;
		mkdirSync(OUT_BASE, { recursive: true });
		const buffer = await capturePageArea(page, '/', SECTION_SELECTORS['header']);
		writeFileSync(join(OUT_BASE, 'header-mobile.png'), buffer);
	});

	test('Full homepage desktop 1440px', async ({ page }, testInfo) => {
		if (testInfo.project.name !== 'desktop') return;
		mkdirSync(OUT_BASE, { recursive: true });
		await page.goto('/', { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		await new Promise((r) => setTimeout(r, 800));
		const buffer = await page.screenshot({ type: 'png', fullPage: true });
		if (!buffer) throw new Error('Failed to capture homepage desktop');
		writeFileSync(join(OUT_BASE, 'homepage-full-desktop.png'), buffer);
	});

	test('Full homepage mobile 375px', async ({ page }, testInfo) => {
		if (testInfo.project.name !== 'mobile') return;
		mkdirSync(OUT_BASE, { recursive: true });
		await page.goto('/', { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		await new Promise((r) => setTimeout(r, 800));
		const buffer = await page.screenshot({ type: 'png', fullPage: true });
		if (!buffer) throw new Error('Failed to capture homepage mobile');
		writeFileSync(join(OUT_BASE, 'homepage-full-mobile.png'), buffer);
	});
});
