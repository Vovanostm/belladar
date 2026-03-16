/**
 * Storybook visual regression tests.
 * Discovers stories from index.json, navigates to each, screenshots, and compares with baseline.
 * Uses 0.05% pixelmatch threshold for strict visual comparison.
 */

import { test, expect } from '@playwright/test';

interface StorybookIndexEntry {
	id: string;
	title?: string;
	name?: string;
	type: string;
	importPath?: string;
}

interface StorybookIndex {
	v: number;
	entries: Record<string, StorybookIndexEntry>;
}

/** Fetches Storybook index.json and returns story entries (excludes docs). */
async function getStoryEntries(
	request: import('@playwright/test').APIRequestContext
): Promise<StorybookIndexEntry[]> {
	const res = await request.get('/index.json');
	if (!res.ok()) throw new Error(`Failed to fetch index.json: ${res.status()}`);
	const data = (await res.json()) as StorybookIndex;
	return Object.values(data.entries ?? {}).filter((e) => e.type === 'story');
}

test.describe('Storybook visual regression', () => {
	test('all stories match baseline', async ({ page, request }, testInfo) => {
		test.setTimeout(300_000);
		const projectName = testInfo.project.name;
		const storyEntries = await getStoryEntries(request);

		for (const entry of storyEntries) {
			const storyId = entry.id;
			const slug = storyId.replace(/--/g, '-').replace(/[^a-z0-9-]/gi, '-').toLowerCase();

			await test.step(`${entry.title ?? 'Story'} / ${entry.name ?? 'default'}`, async () => {
				await page.goto(`/iframe.html?id=${storyId}&viewMode=story`, {
					waitUntil: 'networkidle',
				});
				await page.evaluate(() => document.fonts.ready);
				await page.waitForSelector('#storybook-root', { state: 'attached', timeout: 15_000 });
				await new Promise((r) => setTimeout(r, 500));

				await expect(page).toHaveScreenshot(`${slug}-${projectName}.png`, {
					maxDiffPixelRatio: 0.0005,
					fullPage: true,
				});
			});
		}
	});
});
