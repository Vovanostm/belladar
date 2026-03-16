import { test, expect } from '@playwright/test';
import { capturePageArea, assertVisualMatch, PAGE_SELECTORS, type Viewport } from '../utils/visual-test.js';

const PAGE = 'product-detail-page';

test.describe('Product detail page', () => {
	test('matches reference', async ({ page }, testInfo) => {
		const viewport = testInfo.project.name as Viewport;
		const { url, selector } = PAGE_SELECTORS[PAGE];
		const actualBuffer = await capturePageArea(page, url, selector);
		const result = assertVisualMatch(actualBuffer, PAGE, viewport, {
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Diff ${result.diffPercentage.toFixed(4)}% exceeds 0.05%`).toBe(true);
	});
});
