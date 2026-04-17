import { expect } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';

export const ASSET_PATH = /\.(jpg|jpeg|png|gif|webp|svg|pdf|ico|woff2?|ttf|eot|mp4|webm)(\?|$)/i;

export async function collectInternalPaths(page: Page, pageUrl: string): Promise<string[]> {
	const origin = new URL(pageUrl).origin;
	const raw = await page.locator('a[href]').evaluateAll((els, base) => {
		const out: string[] = [];
		for (const el of els) {
			const h = (el as HTMLAnchorElement).getAttribute('href');
			if (!h || h.startsWith('mailto:') || h.startsWith('tel:') || h === '#') continue;
			try {
				const u = new URL(h, base as string);
				out.push(u.pathname + u.search);
			} catch {
				/* skip */
			}
		}
		return out;
	}, pageUrl);

	const uniq = new Set<string>();
	for (const p of raw) {
		if (!p.startsWith('/')) continue;
		if (ASSET_PATH.test(p)) continue;
		try {
			if (new URL(p, origin).origin !== origin) continue;
		} catch {
			continue;
		}
		uniq.add(p);
	}
	return [...uniq].sort();
}

export async function assertPageHealthy(page: Page, opts: { minChars?: number } = {}) {
	const min = opts.minChars ?? 45;
	const h1 = page.locator('h1');
	if ((await h1.count()) > 0) {
		await expect(h1.first()).not.toHaveText(/^500$/);
	}
	await expect(page.getByRole('heading', { name: /^404$/ })).toHaveCount(0);
	await expect(page.getByText(/^Failed to load/i)).toHaveCount(0);
	const t = (await page.locator('body').innerText()).trim();
	expect(t.length, 'visible copy').toBeGreaterThanOrEqual(min);
}

const REQUEST_TIMEOUT_MS = 2000;

async function getPathWithRetry(request: APIRequestContext, path: string) {
	const attempts = 4;
	let last: unknown;
	for (let a = 0; a < attempts; a++) {
		try {
			return await request.get(path, { timeout: REQUEST_TIMEOUT_MS });
		} catch (e) {
			last = e;
			const m = String(e);
			if (/ECONNRESET|ECONNREFUSED|EPIPE|socket hang up/i.test(m)) {
				await new Promise((r) => setTimeout(r, 200 * (a + 1)));
				continue;
			}
			throw e;
		}
	}
	throw last;
}

export async function assertInternalLinksNot404(
	page: Page,
	request: APIRequestContext,
	opts: { maxChecks?: number; skipPath?: (path: string) => boolean; requireLinks?: boolean } = {}
) {
	const requireLinks = opts.requireLinks ?? true;
	const max = opts.maxChecks;
	let paths = (await collectInternalPaths(page, page.url())).filter((p) => !opts.skipPath?.(p));
	paths = [...new Set(paths)].sort();
	const slice = max === undefined ? paths : paths.slice(0, max);
	if (slice.length === 0) {
		if (requireLinks) {
			expect(slice.length, 'at least one internal link to check').toBeGreaterThan(0);
		}
		return;
	}
	const batch = 6;
	for (let i = 0; i < slice.length; i += batch) {
		const part = slice.slice(i, i + batch);
		const responses = await Promise.all(part.map((path) => getPathWithRetry(request, path)));
		part.forEach((path, j) => {
			const s = responses[j].status();
			expect(s, `GET ${path}`).not.toBe(404);
			expect(s, `GET ${path}`).not.toBe(500);
		});
	}
}
