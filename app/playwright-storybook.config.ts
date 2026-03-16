import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests/storybook',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: [['html', { outputFolder: 'playwright-storybook-report' }], ['list']],
	expect: {
		toMatchSnapshot: {
			threshold: 0.0005,
			maxDiffPixels: 0,
		},
	},
	use: {
		baseURL: 'http://localhost:6006',
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
	},
	projects: [
		{
			name: 'desktop',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
		},
		{
			name: 'mobile',
			use: { ...devices['iPhone 15'], viewport: { width: 375, height: 667 } },
		},
	],
	webServer: {
		command: 'pnpm run storybook',
		url: 'http://localhost:6006',
		reuseExistingServer: !process.env.CI,
		timeout: 120000,
	},
});
