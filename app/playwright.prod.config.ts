import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_PROD_BASE_URL?.replace(/\/$/, '') ?? '';

if (!baseURL) {
	throw new Error(
		'PLAYWRIGHT_PROD_BASE_URL is required (e.g. https://shop.example.com or http://host:8091). Do not point automated tests at production without approval.'
	);
}

const linkSmokeProjects =
	process.env.PLAYWRIGHT_INCLUDE_LINK_SMOKE === '1'
		? [
				{
					name: 'prod-link-smoke',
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
	outputDir: 'test-results/artifacts-prod',
	reporter: [['html', { outputFolder: 'playwright-report-prod' }], ['list']],
	use: {
		baseURL,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
		...devices['Desktop Chrome'],
		viewport: { width: 1440, height: 900 }
	},
	projects: [
		{
			name: 'prod-e2e',
			testMatch: /every-page\.spec\.ts/,
			use: { baseURL }
		},
		...linkSmokeProjects
	]
});
