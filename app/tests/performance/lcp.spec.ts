import { test, expect } from '@playwright/test';

async function measureLcp(page: import('@playwright/test').Page): Promise<number | null> {
	return await page.evaluate(() => {
		return new Promise((resolve) => {
			const read = () => {
				const entries = performance.getEntriesByType(
					'largest-contentful-paint'
				) as PerformanceEntry[];
				if (entries.length > 0) {
					return (entries[entries.length - 1] as PerformanceEntry).startTime;
				}
				return null;
			};
			const immediate = read();
			if (immediate !== null) {
				resolve(immediate);
				return;
			}
			const po = new PerformanceObserver(() => {
				const v = read();
				if (v !== null) {
					po.disconnect();
					resolve(v);
				}
			});
			try {
				po.observe({ type: 'largest-contentful-paint', buffered: true });
			} catch {
				resolve(null);
				return;
			}
			setTimeout(() => {
				po.disconnect();
				resolve(read());
			}, 8000);
		});
	});
}

test('LCP < 1.5s on mobile viewport', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
	const lcp = await measureLcp(page);
	expect(lcp, 'LCP must be recorded').not.toBeNull();
	expect(lcp!).toBeGreaterThan(0);
	expect(lcp!).toBeLessThan(1500);
});

test('LCP < 1.0s on desktop viewport', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
	const lcp = await measureLcp(page);
	expect(lcp, 'LCP must be recorded').not.toBeNull();
	expect(lcp!).toBeGreaterThan(0);
	expect(lcp!).toBeLessThan(1000);
});
