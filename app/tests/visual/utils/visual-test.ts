/**
 * Shared helpers for visual regression tests.
 */

import type { Page } from '@playwright/test';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { mkdirSync } from 'node:fs';
import { compareImages, loadReferenceImage, type CompareResult } from './compare.js';

const FIXTURES_BASE = join(process.cwd(), 'tests', 'visual', 'fixtures');
const DIFF_OUTPUT_BASE = join(process.cwd(), 'test-results', 'visual-diffs');

export type Viewport = 'mobile' | 'desktop';

export const SECTION_SELECTORS: Record<string, string> = {
	'header-logo': '[data-testid="logo"]',
	header: '[data-testid="header"]',
	hero: '[data-testid="hero"]',
	about: '[data-testid="about-us"]',
	catalog: '[data-testid="catalog"]',
	novinki: '[data-testid="novinki"]',
	portfolio: '[data-testid="portfolio"]',
	decor: '[data-testid="decor"]',
	contacts: '[data-testid="contacts"]',
	blog: '[data-testid="blog"]',
	form: '[data-testid="form"]',
	footer: '[data-testid="footer"]'
};

export function getReferencePath(
	section: string,
	viewport: Viewport,
	baselineDir: 'figma' | 'dev-baseline' = 'figma'
): string {
	return join(FIXTURES_BASE, baselineDir, viewport, `${section}.png`);
}

export function getDiffOutputDir(section: string, viewport: Viewport): string {
	return join(DIFF_OUTPUT_BASE, viewport, section);
}

/**
 * Navigates to homepage, waits for network idle, captures section screenshot.
 */
export async function captureSection(
	page: Page,
	section: string,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	viewport: Viewport
): Promise<Buffer> {
	return capturePageArea(page, '/', SECTION_SELECTORS[section]);
}

/**
 * Navigates to URL, waits for load, captures element screenshot.
 */
export async function capturePageArea(page: Page, url: string, selector: string): Promise<Buffer> {
	await page.goto(url, { waitUntil: 'load' });
	await page.evaluate(() => document.fonts.ready);
	await page.evaluate(() => {
		return Promise.all(
			[...document.images].map(
				(img) =>
					new Promise<void>((resolve) => {
						if (img.complete) resolve();
						else {
							img.addEventListener('load', () => resolve(), { once: true });
							img.addEventListener('error', () => resolve(), { once: true });
						}
					})
			)
		);
	});
	await new Promise((r) => setTimeout(r, 1200));
	const locator = page.locator(selector).first();
	await locator.waitFor({ state: 'visible', timeout: 10_000 });

	// DEBUG: Log bounding box
	await locator.boundingBox();

	const buffer = await locator.screenshot({ type: 'png' });
	if (!buffer) throw new Error(`Failed to capture screenshot for ${selector} at ${url}`);

	return Buffer.from(buffer);
}

/** Page routes and their main content selectors for visual tests. */
export const PAGE_SELECTORS: Record<string, { url: string; selector: string }> = {
	'brands-page': { url: '/brands', selector: '[data-testid="brands-page"]' },
	'brand-detail-page': { url: '/brand/belledar', selector: '[data-testid="brand-detail-page"]' },
	'catalog-page': { url: '/catalog', selector: '[data-testid="catalog-page"]' },
	'catalog-category-page': {
		url: '/catalog/комоды',
		selector: '[data-testid="catalog-category-page"]'
	},
	'product-detail-page': { url: '/product/101', selector: '[data-testid="product-detail-page"]' },
	'mobile-menu': { url: '/', selector: '[data-testid="mobile-menu"]' }
};

/**
 * Compares actual screenshot with reference, asserts diff within threshold.
 * Saves diff image on failure.
 */
export function assertVisualMatch(
	actualBuffer: Buffer,
	section: string,
	viewport: Viewport,
	options?: {
		updateSnapshots?: boolean;
		baselineDir?: 'figma' | 'dev-baseline';
		threshold?: number;
		allowHeightDifference?: boolean;
		maxHeightDifferencePercent?: number;
	}
): CompareResult {
	const baseDir = options?.baselineDir ?? 'figma';
	const threshold = options?.threshold ?? 0.05;
	const referencePath = getReferencePath(section, viewport, baseDir);

	if (options?.updateSnapshots) {
		mkdirSync(join(FIXTURES_BASE, baseDir, viewport), { recursive: true });
		writeFileSync(referencePath, actualBuffer);
		return {
			passed: true,
			totalPixels: 0,
			diffPixels: 0,
			diffPercentage: 0,
			width: 0,
			height: 0
		};
	}

	const { buffer: expectedBuffer } = loadReferenceImage(referencePath);
	const diffOutputDir = getDiffOutputDir(section, viewport);
	const result = compareImages(actualBuffer, expectedBuffer, {
		threshold,
		diffOutputDir,
		diffImageName: `diff-${baseDir}.png`,
		allowHeightDifference: options?.allowHeightDifference,
		maxHeightDifferencePercent: options?.maxHeightDifferencePercent
	});

	return result;
}
