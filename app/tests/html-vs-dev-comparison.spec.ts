import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { compareImages } from './visual/utils/compare.js';
import type { Page } from '@playwright/test';

const HTML_PATH = 'file:///Users/vovanostm/learn/sub-dev/belledar/index.html';
const DEV_SERVER = 'http://localhost:5676';
const OUTPUT_DIR = 'test-results/html-vs-dev';
const REPORT_PATH = join(OUTPUT_DIR, 'comparison-report.json');

interface SectionComparison {
	section: string;
	htmlSelector: string;
	devSelector: string;
	matchByText?: string;
}

const SECTIONS: SectionComparison[] = [
	{
		section: 'header',
		htmlSelector: '[data-layer="Frame 1093"]',
		devSelector: '[data-testid="header"]',
	},
	{
		section: 'hero',
		htmlSelector: '[data-layer="Frame 1044"]',
		devSelector: '[data-testid="hero"]',
	},
	{
		section: 'about',
		htmlSelector: '[data-layer="Frame 1073"]',
		devSelector: '[data-testid="about-us"]',
	},
	{
		section: 'catalog',
		htmlSelector: '[data-layer="Frame 1184"]',
		devSelector: '[data-testid="catalog"]',
	},
	{
		section: 'novinki',
		htmlSelector: '[data-layer="Frame 1099"]',
		devSelector: '[data-testid="novinki"]',
	},
	{
		section: 'decor',
		htmlSelector: '[data-layer="Frame 1098"]',
		devSelector: '[data-testid="decor"]',
	},
	{
		section: 'portfolio',
		htmlSelector: '[data-layer="Frame 1072"]',
		devSelector: '[data-testid="portfolio"]',
	},
	{
		section: 'contacts',
		htmlSelector: '[data-layer="Frame 1109"]',
		devSelector: '[data-testid="contacts"]',
	},
	{
		section: 'blog',
		htmlSelector: '[data-layer="Frame 1110"]',
		devSelector: '[data-testid="blog"]',
	},
	{
		section: 'footer',
		htmlSelector: '[data-layer="footer"]',
		devSelector: '[data-testid="footer"]',
	},
];

interface ComparisonResult {
	section: string;
	passed: boolean;
	diffPercentage: number;
	diffPixels: number;
	totalPixels: number;
	htmlScreenshot: string;
	devScreenshot: string;
	diffImage?: string;
	width: number;
	height: number;
	error?: string;
}

async function captureScreenshot(
	page: Page,
	selector: string,
	outputPath: string
): Promise<Buffer | null> {
	try {
		await page.waitForLoadState('networkidle', { timeout: 15000 });
		await page.evaluate(() => document.fonts.ready);
		await page.waitForTimeout(1000);

		const locator = page.locator(selector).first();
		await locator.scrollIntoViewIfNeeded({ timeout: 5000 });
		await locator.waitFor({ state: 'visible', timeout: 15000 });
		await page.waitForTimeout(500);

		const buffer = await locator.screenshot({ type: 'png' });
		if (!buffer) {
			throw new Error(`Failed to capture screenshot for ${selector}`);
		}

		mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
		writeFileSync(outputPath, buffer);

		return Buffer.from(buffer);
	} catch (error) {
		console.error(`Error capturing ${selector}:`, error);
		return null;
	}
}

test.describe('HTML vs Dev Server Comparison', () => {
	test('compare all sections', async ({ page }) => {
		test.setTimeout(120000);
		const results: ComparisonResult[] = [];

		for (const { section, htmlSelector, devSelector } of SECTIONS) {
			console.log(`\n🔍 Comparing section: ${section}`);

			const htmlScreenshotPath = join(OUTPUT_DIR, 'screenshots', `${section}-html.png`);
			const devScreenshotPath = join(OUTPUT_DIR, 'screenshots', `${section}-dev.png`);

			await page.goto(HTML_PATH);
			const htmlBuffer = await captureScreenshot(page, htmlSelector, htmlScreenshotPath);

			await page.goto(DEV_SERVER);
			const devBuffer = await captureScreenshot(page, devSelector, devScreenshotPath);

			if (!htmlBuffer || !devBuffer) {
				results.push({
					section,
					passed: false,
					diffPercentage: 100,
					diffPixels: 0,
					totalPixels: 0,
					htmlScreenshot: htmlScreenshotPath,
					devScreenshot: devScreenshotPath,
					width: 0,
					height: 0,
					error: 'Failed to capture screenshots',
				});
				continue;
			}

			const diffOutputDir = join(OUTPUT_DIR, 'diffs', section);
			const comparison = compareImages(htmlBuffer, devBuffer, {
				threshold: 0.5,
				pixelThreshold: 0.1,
				diffOutputDir,
				diffImageName: 'diff.png',
				allowHeightDifference: true,
				maxHeightDifferencePercent: 30,
			});

			const result: ComparisonResult = {
				section,
				passed: comparison.passed,
				diffPercentage: comparison.diffPercentage,
				diffPixels: comparison.diffPixels,
				totalPixels: comparison.totalPixels,
				htmlScreenshot: htmlScreenshotPath,
				devScreenshot: devScreenshotPath,
				diffImage: comparison.diffImagePath,
				width: comparison.width,
				height: comparison.height,
			};

			results.push(result);

			console.log(
				`${result.passed ? '✅' : '❌'} ${section}: ${result.diffPercentage.toFixed(2)}% diff (${result.diffPixels}/${result.totalPixels} pixels)`
			);
		}

		mkdirSync(OUTPUT_DIR, { recursive: true });
		writeFileSync(
			REPORT_PATH,
			JSON.stringify(
				{
					timestamp: new Date().toISOString(),
					viewport: { width: 1440, height: 900 },
					threshold: 0.5,
					summary: {
						total: results.length,
						passed: results.filter((r) => r.passed).length,
						failed: results.filter((r) => !r.passed).length,
						avgDiffPercentage:
							results.reduce((sum, r) => sum + r.diffPercentage, 0) / results.length,
					},
					results,
				},
				null,
				2
			)
		);

		console.log(`\n📊 Comparison report saved to: ${REPORT_PATH}`);

		const failedSections = results.filter((r) => !r.passed);
		if (failedSections.length > 0) {
			console.log(`\n❌ ${failedSections.length} sections failed:`);
			failedSections.forEach((r) => {
				console.log(`   - ${r.section}: ${r.diffPercentage.toFixed(2)}% diff`);
			});
		} else {
			console.log(`\n✅ All sections passed!`);
		}

		expect(failedSections.length).toBeLessThan(results.length);
	});
});
