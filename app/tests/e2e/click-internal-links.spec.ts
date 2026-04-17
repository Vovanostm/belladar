import { test, expect } from '@playwright/test';
import type { BrowserContext, Page, Response } from '@playwright/test';
import { assertPageHealthy, collectInternalPaths } from './link-helpers';

const ENTRY_PATHS_ALL = [
	'/',
	'/about',
	'/contacts',
	'/complectation',
	'/design-order',
	'/delivery',
	'/payment',
	'/privacy',
	'/blog',
	'/projects',
	'/products',
	'/catalog',
	'/news',
	'/brands'
] as const;

function entryPathsForSmoke(): readonly string[] {
	const raw = process.env.PLAYWRIGHT_LINK_SMOKE_MAX_ENTRIES;
	const n = raw ? Number(raw) : NaN;
	if (!Number.isFinite(n) || n <= 0) return ENTRY_PATHS_ALL;
	return ENTRY_PATHS_ALL.slice(0, Math.min(n, ENTRY_PATHS_ALL.length));
}

async function fetchCategorySlugs(
	request: import('@playwright/test').APIRequestContext
): Promise<Set<string>> {
	const r = await request.get('/api/bitrix/categories');
	expect(r.ok()).toBeTruthy();
	const j = (await r.json()) as { categories: { slug: string }[] };
	return new Set(j.categories.map((c) => c.slug));
}

function catalogPathAllowed(path: string, allowed: Set<string>): boolean {
	const m = path.match(/^\/catalog\/([^/?#]+)/);
	if (!m) return true;
	return allowed.has(m[1]);
}

function pathAndSearch(path: string, origin: string): string {
	const u = new URL(path, origin);
	return u.pathname + u.search;
}

async function safeGoto(page: Page, url: string): Promise<void> {
	for (let attempt = 0; attempt < 2; attempt++) {
		try {
			await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
			return;
		} catch {
			if (attempt === 1) throw new Error(`goto failed: ${url}`);
			await page.waitForLoadState('domcontentloaded').catch(() => undefined);
			await new Promise((r) => setTimeout(r, 400));
		}
	}
}

async function navKindForTarget(
	page: Page,
	targetPath: string
): Promise<'same' | 'blank' | 'miss'> {
	return page.evaluate((tp) => {
		const o = location.origin;
		for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
			let u: URL;
			try {
				u = new URL(a.getAttribute('href')!, location.href);
			} catch {
				continue;
			}
			if (u.origin !== o) continue;
			if (u.pathname + u.search !== tp) continue;
			return a.target === '_blank' ? 'blank' : 'same';
		}
		return 'miss';
	}, targetPath);
}

async function clickMatchingAnchor(page: Page, targetPath: string, blank: boolean): Promise<void> {
	await page.evaluate(
		({ tp, wantBlank }) => {
			const o = location.origin;
			for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
				let u: URL;
				try {
					u = new URL(a.getAttribute('href')!, location.href);
				} catch {
					continue;
				}
				if (u.origin !== o) continue;
				if (u.pathname + u.search !== tp) continue;
				const isBlank = a.target === '_blank';
				if (wantBlank !== isBlank) continue;
				a.click();
				return;
			}
		},
		{ tp: targetPath, wantBlank: blank }
	);
}

function healthyMinChars(path: string): number {
	if (path === '/blog' || path.startsWith('/blog?')) return 0;
	return 45;
}

function attachDocStatusGuard(context: BrowserContext, origin: string, failures: string[]) {
	const onResponse = (r: Response) => {
		if (r.request().resourceType() !== 'document') return;
		try {
			if (new URL(r.url()).origin !== origin) return;
		} catch {
			return;
		}
		const s = r.status();
		if (s === 404 || s === 500) failures.push(`${r.url()} ${s}`);
	};
	context.on('response', onResponse);
	return () => context.off('response', onResponse);
}

async function exerciseLinksOnEntry(
	page: Page,
	context: BrowserContext,
	entryPath: string,
	origin: string,
	opts: { skipPath?: (p: string) => boolean }
) {
	await safeGoto(page, entryPath);
	let paths = await collectInternalPaths(page, page.url());
	if (opts.skipPath) paths = paths.filter((p) => !opts.skipPath!(p));
	paths = [...new Set(paths)];

	for (const targetPath of paths) {
		await test.step(`${entryPath} click → ${targetPath}`, async () => {
			await safeGoto(page, entryPath);
			const entryKey = new URL(page.url()).pathname + new URL(page.url()).search;
			if (pathAndSearch(targetPath, origin) === entryKey) return;

			const kind = await navKindForTarget(page, targetPath);
			if (kind === 'miss') return;

			const failures: string[] = [];
			const detach = attachDocStatusGuard(context, origin, failures);

			try {
				if (kind === 'blank') {
					const [popup] = await Promise.all([
						context.waitForEvent('page', { timeout: 30_000 }),
						clickMatchingAnchor(page, targetPath, true)
					]);
					await popup.waitForLoadState('domcontentloaded');
					expect(failures, `HTTP document while opening ${targetPath}`).toEqual([]);
					await assertPageHealthy(popup, { minChars: healthyMinChars(targetPath) });
					await popup.close();
				} else {
					const beforeUrl = page.url();
					await clickMatchingAnchor(page, targetPath, false);
					try {
						await page.waitForURL((u) => u.href !== beforeUrl, { timeout: 30_000 });
					} catch {
						await page.waitForLoadState('domcontentloaded');
					}
					expect(failures, `HTTP document while opening ${targetPath}`).toEqual([]);
					await assertPageHealthy(page, { minChars: healthyMinChars(targetPath) });
				}
			} finally {
				detach();
			}
		});
	}
}

test.describe.configure({ timeout: 900_000, mode: 'serial' });

test.describe('click internal links', () => {
	test('no 404 or 500 after navigation', async ({ page, context, request, baseURL }) => {
		expect(baseURL).toBeTruthy();
		const origin = new URL(baseURL!).origin;
		const categories = await fetchCategorySlugs(request);

		for (const entry of entryPathsForSmoke()) {
			await test.step(`from ${entry}`, async () => {
				const skipPath =
					entry === '/' ? (p: string) => !catalogPathAllowed(p, categories) : undefined;
				await exerciseLinksOnEntry(page, context, entry, origin, { skipPath });
			});
		}
	});
});
