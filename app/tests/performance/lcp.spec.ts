import { test, expect } from '@playwright/test';

test('LCP < 1.5s on mobile viewport', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });

	await page.goto('http://localhost:5674');
	await page.waitForLoadState('load');

	await page.waitForTimeout(1000);

	const lcp = await page.evaluate(() => {
		const entries = performance.getEntriesByType('largest-contentful-paint');
		if (entries.length === 0) return 0;
		const lastEntry = entries[entries.length - 1] as PerformanceEntry;
		return lastEntry.startTime;
	});

	console.log(`Mobile LCP: ${lcp}ms`);
	expect(lcp).toBeLessThan(1500);
});

test('LCP < 1.0s on desktop viewport', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });

	await page.goto('http://localhost:5674');
	await page.waitForLoadState('load');

	await page.waitForTimeout(1000);

	const lcp = await page.evaluate(() => {
		const entries = performance.getEntriesByType('largest-contentful-paint');
		if (entries.length === 0) return 0;
		const lastEntry = entries[entries.length - 1] as PerformanceEntry;
		return lastEntry.startTime;
	});

	console.log(`Desktop LCP: ${lcp}ms`);
	expect(lcp).toBeLessThan(1000);
});
