import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

function devServerPort(): string {
	if (process.env.PORT) return process.env.PORT;
	if (process.env.PLAYWRIGHT_E2E) return '5680';
	return '5674';
}

const devPort = devServerPort();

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
		baseURL: `http://localhost:${devPort}`,
		trace: 'on-first-retry',
		screenshot: 'only-on-failure'
	},
	projects: [
		// Integration tests (API endpoints) - run once, viewport irrelevant
		{
			name: 'integration',
			testDir: './tests/integration',
			use: {
				baseURL: `http://localhost:${devPort}`
			}
		},
		// Legacy projects for backward compatibility
		{
			name: 'mobile',
			testIgnore: ['**/e2e/**'],
			use: {
				...devices['iPhone SE'],
				viewport: { width: 375, height: 667 }
			}
		},
		{
			name: 'desktop',
			testIgnore: ['**/e2e/**'],
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1440, height: 900 }
			}
		},
		{
			name: 'e2e',
			testDir: './tests/e2e',
			testIgnore: ['**/click-internal-links.spec.ts'],
			fullyParallel: false,
			workers: 1,
			timeout: 120_000,
			expect: {
				timeout: 2000
			},
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1440, height: 900 },
				actionTimeout: 2000,
				navigationTimeout: 2000
			}
		},
		{
			name: 'e2e-links',
			testDir: './tests/e2e',
			testMatch: '**/click-internal-links.spec.ts',
			fullyParallel: false,
			workers: 1,
			timeout: 900_000,
			expect: { timeout: 15_000 },
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 1440, height: 900 },
				actionTimeout: 60_000,
				navigationTimeout: 60_000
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
		command: `pnpm exec vite dev --port ${devPort}`,
		url: `http://localhost:${devPort}`,
		reuseExistingServer:
			process.env.PLAYWRIGHT_REUSE_SERVER === '1' &&
			!process.env.INTEGRATION_TEST &&
			!process.env.PLAYWRIGHT_E2E,
		timeout: 120000,
		env: {
			...process.env,
			BITRIX24_MODE: process.env.BITRIX24_MODE ?? 'mock',
			...(process.env.INTEGRATION_TEST ? { BITRIX24_MODE: 'mock' } : {}),
			...(process.env.PLAYWRIGHT_E2E ? { BITRIX24_MODE: 'mock', REDIS_URL: '' } : {}),
			...(!process.env.INTEGRATION_TEST && !process.env.PLAYWRIGHT_E2E ? { REDIS_URL: '' } : {})
		}
	}
});
