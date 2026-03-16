import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests',
	fullyParallel: true,
	expect: {
		toMatchSnapshot: {
			threshold: 0.0005,
			maxDiffPixels: 0
		}
	},
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	outputDir: 'test-results/artifacts',
	reporter: [['html', { outputFolder: 'playwright-report' }], ['list']],
	use: {
		baseURL: 'http://localhost:5674',
		trace: 'on-first-retry',
		screenshot: 'only-on-failure'
	},
	projects: [
		// Integration tests (API endpoints) - run once, viewport irrelevant
		{
			name: 'integration',
			testDir: './tests/integration',
			use: {
				baseURL: `http://localhost:${process.env.PORT || 5674}`
			}
		},
		// Legacy projects for backward compatibility
		{
			name: 'mobile',
			use: {
				...devices['iPhone SE'],
				viewport: { width: 375, height: 667 }
			}
		},
		{
			name: 'desktop',
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1440, height: 900 }
			}
		},
		// Regression testing (dev vs dev-baseline)
		{
			name: 'regression-desktop',
			testDir: './tests/regression',
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1440, height: 900 }
			},
			expect: {
				toMatchSnapshot: {
					threshold: 0.0005, // 0.05% - strict for regression
					maxDiffPixels: 0
				}
			}
		},
		{
			name: 'regression-mobile',
			testDir: './tests/regression',
			use: {
				...devices['iPhone SE'],
				viewport: { width: 375, height: 667 }
			},
			expect: {
				toMatchSnapshot: {
					threshold: 0.0005,
					maxDiffPixels: 0
				}
			}
		},
		// Figma validation (dev vs Figma baseline)
		{
			name: 'figma-validation-desktop',
			testDir: './tests/figma-validation',
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1440, height: 900 }
			},
			expect: {
				toMatchSnapshot: {
					threshold: 0.005, // 0.5% - tolerant for font rendering
					maxDiffPixels: 0
				}
			}
		},
		{
			name: 'figma-validation-mobile',
			testDir: './tests/figma-validation',
			use: {
				...devices['iPhone SE'],
				viewport: { width: 375, height: 667 }
			},
			expect: {
				toMatchSnapshot: {
					threshold: 0.005,
					maxDiffPixels: 0
				}
			}
		},
		// Component-level visual validation (dev vs Figma)
		{
			name: 'components-desktop',
			testDir: './tests/visual-regression/components',
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1440, height: 900 }
			},
			expect: {
				toMatchSnapshot: {
					threshold: 0.2, // Color difference threshold
					maxDiffPixelRatio: 0.005, // 0.5% tolerance
					maxDiffPixels: 50 // Strict for atomic components
				}
			}
		}
	],
	webServer: {
		command: process.env.PORT ? `pnpm exec vite dev --port ${process.env.PORT}` : 'pnpm run dev',
		url: `http://localhost:${process.env.PORT || 5674}`,
		reuseExistingServer: !process.env.INTEGRATION_TEST,
		timeout: 120000,
		env: {
			...process.env,
			...(process.env.INTEGRATION_TEST ? { BITRIX24_MODE: 'mock' } : {})
		}
	}
});
