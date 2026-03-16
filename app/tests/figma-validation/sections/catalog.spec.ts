import { test, expect } from '@playwright/test';
import { captureSection, assertVisualMatch, type Viewport } from '../../visual/utils/visual-test.js';

const SECTION = 'catalog';

test.describe(`Figma Validation - Catalog section`, () => {
	test('matches Figma design', async ({ page }, testInfo) => {
		const viewport = (testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop') as Viewport;
		const actualBuffer = await captureSection(page, SECTION, viewport);
		const result = assertVisualMatch(actualBuffer, SECTION, viewport, {
			baselineDir: 'figma',
			threshold: 10, // 10% threshold for auto-height section
			allowHeightDifference: true, // Catalog is auto-height section
			maxHeightDifferencePercent: 30, // Allow up to 30% height difference
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Figma diff ${result.diffPercentage.toFixed(4)}% exceeds 10%`).toBe(true);
	});
});
