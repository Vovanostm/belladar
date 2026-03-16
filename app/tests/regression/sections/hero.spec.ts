import { test, expect } from '@playwright/test';
import { captureSection, assertVisualMatch, type Viewport } from '../../visual/utils/visual-test.js';

const SECTION = 'hero';

test.describe(`Regression - Regression - Hero section`, () => {
	test('matches dev baseline', async ({ page }, testInfo) => {
		const viewport = (testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop') as Viewport;
		const actualBuffer = await captureSection(page, SECTION, viewport);
		const result = assertVisualMatch(actualBuffer, SECTION, viewport, {
			baselineDir: 'dev-baseline',
			threshold: 0.05,
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Regression diff ${result.diffPercentage.toFixed(4)}% exceeds 0.05%`).toBe(true);
	});
});
