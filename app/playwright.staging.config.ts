import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_STAGING_BASE_URL?.replace(/\/$/, '') ?? '';

if (!baseURL) {
	throw new Error(
		'PLAYWRIGHT_STAGING_BASE_URL is required (e.g. https://staging.example.com). The target server must already run with the intended BITRIX24_MODE and Bitrix credentials; Playwright does not start vite or change BITRIX24_MODE.'
	);
}

const linkSmokeProjects =
	process.env.PLAYWRIGHT_INCLUDE_LINK_SMOKE === '1'
		? [
				{
					name: 'staging-link-smoke',
					testMatch: /click-internal-links\.spec\.ts/,
					use: { baseURL }
				}
			]
		: [];

export default defineConfig({
	testDir: './tests/e2e',
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	fullyParallel: false,
	workers: 1,
	timeout: 900_000,
	outputDir: 'test-results/artifacts-staging',
	reporter: [['html', { outputFolder: 'playwright-report-staging' }], ['list']],
	use: {
		baseURL,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
		...devices['Desktop Chrome'],
		viewport: { width: 1440, height: 900 }
	},
	projects: [
		{
			name: 'staging-e2e',
			testMatch: /every-page\.spec\.ts/,
			use: { baseURL }
		},
		...linkSmokeProjects
	]
});
