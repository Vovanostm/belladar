import { test, expect } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';
import { assertInternalLinksNot404, assertPageHealthy } from './link-helpers';

interface BitrixProduct {
	id: string;
	slug: string;
	name: string;
}

interface BitrixCategory {
	id: string;
	slug: string;
	name: string;
}

interface BitrixBrand {
	slug: string;
	name: string;
	active: boolean;
}

interface BitrixPost {
	slug: string;
	title: string;
	active: boolean;
}

const PROJECT_SLUGS = ['interior-country-house', 'bedroom-artdeco', 'art-de-vivre'] as const;

function requireBlogPostsContract(): boolean {
	return process.env.E2E_REQUIRE_BLOG_POSTS === '1';
}

function fullBitrixSweep(): boolean {
	return process.env.E2E_FULL_BITRIX_SWEEP === '1';
}

const API_TIMEOUT_MS = 2000;
const FAST_LINK_CAP = 24;

function linkOpts(
	opts: {
		maxChecks?: number;
		skipPath?: (path: string) => boolean;
		requireLinks?: boolean;
	} = {}
) {
	if (fullBitrixSweep()) return opts;
	return {
		...opts,
		maxChecks:
			opts.maxChecks !== undefined ? Math.min(opts.maxChecks, FAST_LINK_CAP) : FAST_LINK_CAP
	};
}

const STATIC_PATHS = [
	'/',
	'/about',
	'/contacts',
	'/complectation',
	'/design-order',
	'/delivery',
	'/payment',
	'/privacy',
	'/blog',
	'/projects'
] as const;

async function fetchAllProducts(request: APIRequestContext): Promise<BitrixProduct[]> {
	const all: BitrixProduct[] = [];
	let pageNum = 1;
	for (;;) {
		const r = await request.get(`/api/bitrix/products?page=${pageNum}&limit=100`, {
			timeout: API_TIMEOUT_MS
		});
		expect(r.ok(), `products API page ${pageNum}`).toBeTruthy();
		const j = (await r.json()) as { products: BitrixProduct[] };
		if (!j.products?.length) break;
		all.push(...j.products);
		if (j.products.length < 100) break;
		pageNum += 1;
	}
	expect(all.length, 'Bitrix-backed products').toBeGreaterThan(0);
	return all;
}

async function fetchCategories(request: APIRequestContext): Promise<BitrixCategory[]> {
	const r = await request.get('/api/bitrix/categories', { timeout: API_TIMEOUT_MS });
	expect(r.ok()).toBeTruthy();
	const j = (await r.json()) as { categories: BitrixCategory[] };
	expect(j.categories?.length, 'Bitrix-backed categories').toBeGreaterThan(0);
	return j.categories;
}

async function fetchBrands(request: APIRequestContext): Promise<BitrixBrand[]> {
	const r = await request.get('/api/bitrix/brands', { timeout: API_TIMEOUT_MS });
	expect(r.ok()).toBeTruthy();
	const j = (await r.json()) as { brands: BitrixBrand[] };
	const active = j.brands.filter((b) => b.active);
	expect(active.length, 'Bitrix-backed brands').toBeGreaterThan(0);
	return active;
}

async function fetchBlogPosts(request: APIRequestContext): Promise<BitrixPost[]> {
	const r = await request.get('/api/bitrix/blog-posts?limit=500', { timeout: API_TIMEOUT_MS });
	expect(r.ok()).toBeTruthy();
	const j = (await r.json()) as { posts: BitrixPost[] };
	const active = j.posts.filter((p) => p.active);
	if (active.length === 0 && requireBlogPostsContract()) {
		expect(active.length, 'Bitrix-backed news posts').toBeGreaterThan(0);
	}
	return active;
}

test.describe.configure({ mode: 'serial' });

test.describe('Bitrix APIs respond', () => {
	test('catalog and content feeds', async ({ request }) => {
		await fetchAllProducts(request);
		await fetchCategories(request);
		await fetchBrands(request);
		await fetchBlogPosts(request);
	});
});

test.describe('Static routes', () => {
	for (const path of STATIC_PATHS) {
		test(`${path} renders, links ok`, async ({ page, request }) => {
			const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
			expect(res?.status()).not.toBe(404);
			const minChars = path === '/blog' ? 0 : 45;
			if (minChars > 0) {
				await assertPageHealthy(page, { minChars });
			} else {
				await expect(page.getByRole('heading', { name: /^404$/ })).toHaveCount(0);
			}
			if (path === '/') {
				const categories = await fetchCategories(request);
				const allowed = new Set(categories.map((c) => c.slug));
				await expect(page.getByTestId('catalog')).toBeVisible();
				await expect(page.getByTestId('novinki')).toBeVisible();
				await assertInternalLinksNot404(
					page,
					request,
					linkOpts({
						skipPath: (p) => {
							const m = p.match(/^\/catalog\/([^/?#]+)/);
							return Boolean(m && !allowed.has(m[1]));
						}
					})
				);
			} else if (path === '/contacts') {
				await expect(page.getByTestId('contacts')).toBeVisible();
				await assertInternalLinksNot404(page, request, linkOpts());
			} else if (path === '/complectation') {
				await expect(page.getByTestId('complectation-page')).toBeVisible();
				await assertInternalLinksNot404(page, request, linkOpts());
			} else if (path === '/projects') {
				await expect(page.getByTestId('portfolio')).toBeVisible();
				await assertInternalLinksNot404(page, request, linkOpts());
			} else {
				await assertInternalLinksNot404(
					page,
					request,
					linkOpts({ requireLinks: path !== '/blog' })
				);
			}
		});
	}
});

test.describe('Projects', () => {
	for (const slug of PROJECT_SLUGS) {
		test(`/projects/${slug}`, async ({ page, request }) => {
			const res = await page.goto(`/projects/${slug}`, { waitUntil: 'domcontentloaded' });
			expect(res?.status()).not.toBe(404);
			await assertPageHealthy(page);
			await assertInternalLinksNot404(page, request, linkOpts());
		});
	}
});

test.describe('Catalog and listing (Bitrix-backed)', () => {
	test('/products shows API names', async ({ page, request }) => {
		const products = await fetchAllProducts(request);
		const res = await page.goto('/products', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).not.toBe(404);
		await expect(page.getByTestId('products-page')).toBeVisible();
		const sample = products.slice(0, 5);
		for (const p of sample) {
			await expect(page.getByTestId('products-page')).toContainText(p.name.slice(0, 35));
		}
		await assertInternalLinksNot404(page, request, linkOpts());
	});

	test('/catalog shows API names', async ({ page, request }) => {
		const products = await fetchAllProducts(request);
		const res = await page.goto('/catalog', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).not.toBe(404);
		await expect(page.getByTestId('product-grid')).toBeVisible();
		for (const p of products.slice(0, 5)) {
			await expect(page.getByTestId('product-grid')).toContainText(p.name.slice(0, 35));
		}
		await assertInternalLinksNot404(page, request, linkOpts());
	});

	test('/news lists Bitrix posts', async ({ page, request }) => {
		const posts = await fetchBlogPosts(request);
		const res = await page.goto('/news', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).not.toBe(404);
		await expect(page.getByTestId('news-page')).toBeVisible();
		if (posts.length > 0) {
			for (const post of posts.slice(0, 5)) {
				await expect(page.getByTestId('news-page')).toContainText(post.title.slice(0, 40));
			}
		}
		await assertInternalLinksNot404(page, request, linkOpts());
	});

	test('/brands lists Bitrix brands', async ({ page, request }) => {
		const brands = await fetchBrands(request);
		const res = await page.goto('/brands', { waitUntil: 'domcontentloaded' });
		expect(res?.status()).not.toBe(404);
		await expect(page.getByTestId('brands-page')).toBeVisible();
		for (const b of brands.slice(0, 6)) {
			await expect(page.getByTestId('brands-page')).toContainText(b.name);
		}
		await assertInternalLinksNot404(page, request, linkOpts());
	});

	test('/catalog/new redirects to filtered catalog', async ({ request }) => {
		const r = await request.get('/catalog/new', { maxRedirects: 20, timeout: API_TIMEOUT_MS });
		expect(r.status()).not.toBe(404);
		const url = r.url();
		expect(url).toContain('/catalog');
		expect(url).toContain('tags');
	});
});

test.describe('Every Bitrix category slug', () => {
	test('sample /catalog/{slug} resolves', async ({ page, request }) => {
		const categories = await fetchCategories(request);
		const c = categories[0];
		const res = await page.goto(`/catalog/${c.slug}`, { waitUntil: 'domcontentloaded' });
		expect(res?.status()).not.toBe(404);
		await expect(page.getByTestId('product-grid')).toBeVisible();
		await assertPageHealthy(page);
		await assertInternalLinksNot404(page, request, linkOpts({ maxChecks: 200 }));
	});

	test('all /catalog/{slug} resolve', async ({ page, request }) => {
		test.skip(!fullBitrixSweep(), 'set E2E_FULL_BITRIX_SWEEP=1 for full matrix');
		test.setTimeout(900_000);
		const categories = await fetchCategories(request);
		for (const c of categories) {
			await test.step(`/catalog/${c.slug}`, async () => {
				const res = await page.goto(`/catalog/${c.slug}`, { waitUntil: 'domcontentloaded' });
				expect(res?.status()).not.toBe(404);
				await expect(page.getByTestId('product-grid')).toBeVisible();
				await assertPageHealthy(page);
				await assertInternalLinksNot404(page, request, linkOpts({ maxChecks: 200 }));
			});
		}
	});
});

test.describe('Every Bitrix brand', () => {
	test('sample /brand/{slug}', async ({ page, request }) => {
		const brands = await fetchBrands(request);
		const b = brands[0];
		const res = await page.goto(`/brand/${b.slug}`, { waitUntil: 'domcontentloaded' });
		expect(res?.status()).not.toBe(404);
		await expect(page.getByTestId('brand-detail-page')).toBeVisible();
		await expect(page.getByTestId('brand-detail-page')).toContainText(b.name);
		await assertPageHealthy(page);
		const cards = page.getByTestId('product-card');
		const n = await cards.count();
		if (n > 0) {
			await expect(cards.first()).toBeVisible();
		}
		await assertInternalLinksNot404(page, request, linkOpts({ maxChecks: 150 }));
	});

	test('all /brand/{slug}', async ({ page, request }) => {
		test.skip(!fullBitrixSweep(), 'set E2E_FULL_BITRIX_SWEEP=1 for full matrix');
		test.setTimeout(900_000);
		const brands = await fetchBrands(request);
		for (const b of brands) {
			await test.step(`/brand/${b.slug}`, async () => {
				const res = await page.goto(`/brand/${b.slug}`, { waitUntil: 'domcontentloaded' });
				expect(res?.status()).not.toBe(404);
				await expect(page.getByTestId('brand-detail-page')).toBeVisible();
				await expect(page.getByTestId('brand-detail-page')).toContainText(b.name);
				await assertPageHealthy(page);
				const cards = page.getByTestId('product-card');
				const n = await cards.count();
				if (n > 0) {
					await expect(cards.first()).toBeVisible();
				}
				await assertInternalLinksNot404(page, request, linkOpts({ maxChecks: 150 }));
			});
		}
	});
});

test.describe('Every Bitrix news post', () => {
	test('sample /news/{slug}', async ({ page, request }) => {
		const posts = await fetchBlogPosts(request);
		if (posts.length === 0) {
			test.skip();
			return;
		}
		const post = posts[0];
		const res = await page.goto(`/news/${post.slug}`, { waitUntil: 'domcontentloaded' });
		expect(res?.status()).not.toBe(404);
		await assertPageHealthy(page);
		await expect(page.getByRole('main')).toContainText(post.title.slice(0, 50));
		await expect(page.getByTestId('popular-products')).toBeVisible();
		const cards = page.getByTestId('product-card');
		await expect(cards.first()).toBeVisible();
		await assertInternalLinksNot404(page, request, linkOpts({ maxChecks: 150 }));
	});

	test('all /news/{slug}', async ({ page, request }) => {
		test.skip(!fullBitrixSweep(), 'set E2E_FULL_BITRIX_SWEEP=1 for full matrix');
		const posts = await fetchBlogPosts(request);
		if (posts.length === 0) {
			test.skip();
			return;
		}
		test.setTimeout(900_000);
		for (const post of posts) {
			await test.step(`/news/${post.slug}`, async () => {
				const res = await page.goto(`/news/${post.slug}`, { waitUntil: 'domcontentloaded' });
				expect(res?.status()).not.toBe(404);
				await assertPageHealthy(page);
				await expect(page.getByRole('main')).toContainText(post.title.slice(0, 50));
				await expect(page.getByTestId('popular-products')).toBeVisible();
				const cards = page.getByTestId('product-card');
				await expect(cards.first()).toBeVisible();
				await assertInternalLinksNot404(page, request, linkOpts({ maxChecks: 150 }));
			});
		}
	});
});

async function assertProductSlug(page: Page, request: APIRequestContext, p: BitrixProduct) {
	const res = await page.goto(`/products/${p.slug}`, { waitUntil: 'domcontentloaded' });
	expect(res?.status()).not.toBe(404);
	await expect(page.getByTestId('product-detail-page')).toBeVisible();
	await expect(page.getByTestId('product-hero')).toBeVisible();
	await assertPageHealthy(page);
	const anchor = p.name.slice(0, Math.min(42, p.name.length));
	await expect(page.locator('main')).toContainText(anchor);
	await assertInternalLinksNot404(page, request, linkOpts({ maxChecks: 120 }));
}

async function assertProductId(page: Page, request: APIRequestContext, p: BitrixProduct) {
	const res = await page.goto(`/product/${p.id}`, { waitUntil: 'domcontentloaded' });
	expect(res?.status()).not.toBe(404);
	await expect(page.getByTestId('product-detail-page')).toBeVisible();
	await assertPageHealthy(page);
	const anchor = p.name.slice(0, Math.min(42, p.name.length));
	await expect(page.locator('main')).toContainText(anchor);
	await assertInternalLinksNot404(page, request, linkOpts({ maxChecks: 120 }));
}

test.describe('Every Bitrix product (slug + legacy id)', () => {
	test('sample /products/{slug} and /product/{id}', async ({ page, request }) => {
		const products = await fetchAllProducts(request);
		const withSlug = products.find((p) => p.slug);
		expect(withSlug?.slug).toBeTruthy();
		await assertProductSlug(page, request, withSlug!);
		const byId = products.find((p) => p.id);
		expect(byId?.id).toBeTruthy();
		await assertProductId(page, request, byId!);
	});

	test('all /products/{slug} and /product/{id}', async ({ page, request }) => {
		test.skip(!fullBitrixSweep(), 'set E2E_FULL_BITRIX_SWEEP=1 for full matrix');
		test.setTimeout(900_000);
		const products = await fetchAllProducts(request);
		for (const p of products) {
			if (!p.slug) continue;
			await test.step(`/products/${p.slug}`, async () => {
				await assertProductSlug(page, request, p);
			});
		}
		const byId = products.filter((p) => p.id);
		expect(byId.length).toBeGreaterThan(0);
		for (const p of byId) {
			await test.step(`/product/${p.id}`, async () => {
				await assertProductId(page, request, p);
			});
		}
	});
});
