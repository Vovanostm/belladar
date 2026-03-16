import { test, expect } from '@playwright/test';

/**
 * Pixel-Perfect Visual Regression Tests
 * 
 * Compares implementation screenshots with Figma baselines using pixelmatch.
 * Based on Playwright Best Practices 2026.
 * 
 * Methodology:
 * 1. Capture element-level screenshots with locator.screenshot()
 * 2. Compare pixel-by-pixel with toHaveScreenshot()
 * 3. Generate diff images for failures
 * 
 * Thresholds:
 * - maxDiffPixelRatio: 0.005 (0.5%) - tolerates anti-aliasing
 * - maxDiffPixels: configurable per-section
 */

const SECTIONS = [
	{ name: 'hero', selector: '[data-testid="hero"]', maxDiffPixels: 100 },
	{ name: 'about', selector: '[data-testid="about"]', maxDiffPixels: 200 },
	{ name: 'catalog', selector: '[data-testid="catalog"]', maxDiffPixels: 150 },
	{ name: 'portfolio', selector: '[data-testid="portfolio"]', maxDiffPixels: 300 },
	{ name: 'contacts', selector: '[data-testid="contacts"]', maxDiffPixels: 150 },
	{ name: 'blog', selector: '[data-testid="blog"]', maxDiffPixels: 200 },
] as const;

test.describe('Figma Pixel-Perfect Validation', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('http://localhost:5674', {
			waitUntil: 'networkidle',
		});
		
		// Wait for fonts to load (critical for typography accuracy)
		await page.evaluate(() => document.fonts.ready);
		
		// Additional stability wait
		await page.waitForTimeout(800);
	});

	test.describe('Desktop (1440px)', () => {
		test.use({
			viewport: { width: 1440, height: 900 },
			deviceScaleFactor: 1,
		});

		for (const section of SECTIONS) {
			test(`${section.name} section matches Figma baseline`, async ({ page }) => {
				const locator = page.locator(section.selector).first();

				// Scroll into view for below-fold sections
				await locator.scrollIntoViewIfNeeded({ timeout: 5000 });
				await locator.waitFor({ state: 'visible', timeout: 10_000 });

				// Capture screenshot and compare with baseline
				await expect(locator).toHaveScreenshot(`${section.name}-desktop.png`, {
					maxDiffPixelRatio: 0.005, // 0.5% tolerance for anti-aliasing
					maxDiffPixels: section.maxDiffPixels,
					animations: 'disabled', // Disable animations for consistency
					threshold: 0.2, // Color difference threshold (0-1)
				});
			});
		}
	});

	test.describe('Mobile (375px)', () => {
		test.use({
			viewport: { width: 375, height: 667 },
			deviceScaleFactor: 2, // iPhone SE device pixel ratio
		});

		for (const section of SECTIONS) {
			test(`${section.name} section matches Figma baseline`, async ({ page }) => {
				const locator = page.locator(section.selector).first();

				// Scroll into view
				await locator.scrollIntoViewIfNeeded({ timeout: 5000 });
				await locator.waitFor({ state: 'visible', timeout: 10_000 });

				// Capture and compare
				await expect(locator).toHaveScreenshot(`${section.name}-mobile.png`, {
					maxDiffPixelRatio: 0.005,
					maxDiffPixels: section.maxDiffPixels * 4, // Mobile has 4x pixels (2x DPR)
					animations: 'disabled',
					threshold: 0.2,
				});
			});
		}
	});
});
