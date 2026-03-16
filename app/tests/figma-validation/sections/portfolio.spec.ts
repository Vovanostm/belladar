import { test, expect } from '@playwright/test';
import { captureSection, assertVisualMatch, type Viewport } from '../../visual/utils/visual-test.js';

const SECTION = 'portfolio';

test.describe(`Figma Validation - Portfolio section`, () => {
	test('matches Figma design', async ({ page }, testInfo) => {
		const viewport = (testInfo.project.name.includes('mobile') ? 'mobile' : 'desktop') as Viewport;
		const actualBuffer = await captureSection(page, SECTION, viewport);
		const result = assertVisualMatch(actualBuffer, SECTION, viewport, {
			baselineDir: 'figma',
			threshold: 0.5,
			updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
		});
		expect(result.passed, `Figma diff ${result.diffPercentage.toFixed(4)}% exceeds 0.5%`).toBe(true);
	});
});
