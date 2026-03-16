import { test, expect } from '@playwright/test';
import { captureSection, assertVisualMatch, type Viewport } from '../../visual/utils/visual-test.js';

const SECTION = 'header-logo';

test.describe('Header logo', () => {
	test('logo matches reference on desktop', async ({ page }, testInfo) => {
		const viewport = (testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop') as Viewport;
		if (viewport !== 'desktop') return;

		const actualBuffer = await captureSection(page, SECTION, viewport);
		const result = assertVisualMatch(actualBuffer, SECTION, viewport, {
			baselineDir: 'dev-baseline',
			threshold: 0.05,
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Regression diff ${result.diffPercentage.toFixed(4)}% exceeds 0.05%`).toBe(true);
	});

	test('logo matches reference on mobile', async ({ page }, testInfo) => {
		const viewport = (testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop') as Viewport;
		if (viewport !== 'mobile') return;

		const actualBuffer = await captureSection(page, SECTION, viewport);
		const result = assertVisualMatch(actualBuffer, SECTION, viewport, {
			baselineDir: 'dev-baseline',
			threshold: 0.05,
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Regression diff ${result.diffPercentage.toFixed(4)}% exceeds 0.05%`).toBe(true);
	});
});
