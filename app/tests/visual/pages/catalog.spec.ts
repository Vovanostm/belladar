import { test, expect } from '@playwright/test';
import { capturePageArea, assertVisualMatch, PAGE_SELECTORS, type Viewport } from '../utils/visual-test.js';

test.describe('Catalog page', () => {
	test('catalog main matches reference', async ({ page }, testInfo) => {
		const viewport = testInfo.project.name as Viewport;
		const { url, selector } = PAGE_SELECTORS['catalog-page'];
		const actualBuffer = await capturePageArea(page, url, selector);
		const result = assertVisualMatch(actualBuffer, 'catalog-page', viewport, {
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Diff ${result.diffPercentage.toFixed(4)}% exceeds 0.05%`).toBe(true);
	});

	test('catalog category matches reference', async ({ page }, testInfo) => {
		const viewport = testInfo.project.name as Viewport;
		const { url, selector } = PAGE_SELECTORS['catalog-category-page'];
		const actualBuffer = await capturePageArea(page, url, selector);
		const result = assertVisualMatch(actualBuffer, 'catalog-category-page', viewport, {
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Diff ${result.diffPercentage.toFixed(4)}% exceeds 0.05%`).toBe(true);
	});
});
