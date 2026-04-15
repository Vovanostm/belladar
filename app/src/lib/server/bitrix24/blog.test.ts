import { describe, it, expect, vi } from 'vitest';

vi.mock('$lib/server/logger', () => ({
	logger: {
		warn: vi.fn(),
		debug: vi.fn(),
		info: vi.fn(),
		error: vi.fn()
	}
}));

import type { BitrixCallMethod } from './catalog';
import { createEmptyBlogSlice, createIblockBlogSlice, resolveRestBlogSlice } from './blog';

describe('createEmptyBlogSlice', () => {
	it('returns stable empty contract', async () => {
		const blog = createEmptyBlogSlice();
		expect(await blog.getBlogPosts()).toEqual([]);
		expect(await blog.getBlogPosts({ limit: 10, offset: 0 })).toEqual([]);
		expect(await blog.getBlogPostsCount()).toBe(0);
		expect(await blog.getBlogPostBySlug('x')).toBeNull();
		expect(await blog.getBlogPostBySlug('x', { simulateDelay: true })).toBeNull();
	});
});

describe('resolveRestBlogSlice', () => {
	const noop = vi.fn();

	it('uses empty slice by default', async () => {
		const blog = resolveRestBlogSlice(noop, {});
		expect(await blog.getBlogPosts()).toEqual([]);
		expect(noop).not.toHaveBeenCalled();
	});

	it('uses empty slice when bitrix source but no iblock id', async () => {
		const blog = resolveRestBlogSlice(noop, { BITRIX24_BLOG_SOURCE: 'bitrix' });
		expect(await blog.getBlogPosts()).toEqual([]);
		expect(noop).not.toHaveBeenCalled();
	});

	it('uses iblock slice when bitrix and valid iblock id', async () => {
		const callMethod = vi.fn().mockResolvedValue({ result: [], total: 0 });
		const blog = resolveRestBlogSlice(callMethod, {
			BITRIX24_BLOG_SOURCE: 'bitrix',
			BITRIX24_NEWS_IBLOCK_ID: '7'
		});
		expect(await blog.getBlogPosts()).toEqual([]);
		expect(callMethod).toHaveBeenCalledWith(
			'iblock.element.list',
			expect.objectContaining({
				filter: { IBLOCK_ID: 7, ACTIVE: 'Y' }
			})
		);
	});

	it('uses iblock slice when iblock id set and blog source unset', async () => {
		const callMethod = vi.fn().mockResolvedValue({ result: [], total: 0 });
		const blog = resolveRestBlogSlice(callMethod, {
			BITRIX24_NEWS_IBLOCK_ID: '12'
		});
		expect(await blog.getBlogPosts()).toEqual([]);
		expect(callMethod).toHaveBeenCalledWith(
			'iblock.element.list',
			expect.objectContaining({
				filter: { IBLOCK_ID: 12, ACTIVE: 'Y' }
			})
		);
	});

	it('uses empty slice when explicit off despite iblock id', async () => {
		const noop = vi.fn();
		const blog = resolveRestBlogSlice(noop, {
			BITRIX24_BLOG_SOURCE: 'empty',
			BITRIX24_NEWS_IBLOCK_ID: '12'
		});
		expect(await blog.getBlogPosts()).toEqual([]);
		expect(noop).not.toHaveBeenCalled();
	});
});

describe('createIblockBlogSlice', () => {
	it('maps list rows to BlogPost and reads total', async () => {
		const callMethod = vi.fn().mockResolvedValue({
			result: [
				{
					ID: '10',
					NAME: 'Hello',
					CODE: 'hello',
					PREVIEW_TEXT: 'Preview',
					DETAIL_TEXT: 'Full',
					ACTIVE: 'Y',
					DATE_ACTIVE_FROM: '2025-06-01'
				}
			],
			total: 1
		});
		const blog = createIblockBlogSlice(callMethod, 5);
		const posts = await blog.getBlogPosts({ limit: 10, offset: 0 });
		expect(posts).toHaveLength(1);
		expect(posts[0]?.slug).toBe('hello');
		expect(posts[0]?.title).toBe('Hello');
		expect(await blog.getBlogPostsCount()).toBe(1);
		expect(callMethod).toHaveBeenCalledWith(
			'iblock.element.list',
			expect.objectContaining({
				filter: { IBLOCK_ID: 5, ACTIVE: 'Y' }
			})
		);
	});

	it('getBlogPostBySlug filters CODE', async () => {
		const callMethod = vi.fn().mockResolvedValue({
			result: [
				{
					ID: '10',
					NAME: 'Hello',
					CODE: 'hello',
					DETAIL_TEXT: 'Body',
					ACTIVE: 'Y',
					DATE_ACTIVE_FROM: '2025-06-01'
				}
			]
		});
		const blog = createIblockBlogSlice(callMethod, 5);
		const post = await blog.getBlogPostBySlug('hello');
		expect(post?.slug).toBe('hello');
		expect(callMethod).toHaveBeenCalledWith(
			'iblock.element.list',
			expect.objectContaining({
				filter: { IBLOCK_ID: 5, ACTIVE: 'Y', CODE: 'hello' }
			})
		);
	});

	it('getBlogPostBySlug resolves slug from title when CODE is empty', async () => {
		const row = {
			ID: '77',
			NAME: 'Привет мир',
			CODE: '',
			DETAIL_TEXT: 'Body',
			ACTIVE: 'Y',
			DATE_ACTIVE_FROM: '2025-06-01'
		};
		const callMethod = vi.fn(
			async (_method: string, params: Record<string, unknown> | undefined) => {
				const filter = (params?.filter ?? {}) as Record<string, unknown>;
				if ('CODE' in filter && filter.CODE === 'privet-mir') {
					return { result: [] };
				}
				return { result: [row] };
			}
		) as unknown as BitrixCallMethod;
		const blog = createIblockBlogSlice(callMethod, 3);
		const posts = await blog.getBlogPosts({ limit: 10, offset: 0 });
		expect(posts[0]?.slug).toBe('privet-mir');
		const post = await blog.getBlogPostBySlug('privet-mir');
		expect(post?.id).toBe('77');
		expect(post?.slug).toBe('privet-mir');
	});

	it('getBlogPostBySlug resolves numeric slug by element ID', async () => {
		const row = {
			ID: '99',
			NAME: 'Only title',
			CODE: '',
			DETAIL_TEXT: 'X',
			ACTIVE: 'Y',
			DATE_ACTIVE_FROM: '2025-06-01'
		};
		const callMethod = vi.fn(
			async (_method: string, params: Record<string, unknown> | undefined) => {
				const filter = (params?.filter ?? {}) as Record<string, unknown>;
				if ('CODE' in filter && filter.CODE === '99') {
					return { result: [] };
				}
				if ('ID' in filter && filter.ID === 99) {
					return { result: [row] };
				}
				return { result: [] };
			}
		) as unknown as BitrixCallMethod;
		const blog = createIblockBlogSlice(callMethod, 8);
		const post = await blog.getBlogPostBySlug('99');
		expect(post?.id).toBe('99');
		expect(post?.title).toBe('Only title');
	});

	it('list first post slug matches getBlogPostBySlug', async () => {
		const rows = [
			{
				ID: '1',
				NAME: 'Alpha',
				CODE: 'alpha-code',
				DETAIL_TEXT: 'A',
				ACTIVE: 'Y',
				DATE_ACTIVE_FROM: '2025-01-01'
			},
			{
				ID: '2',
				NAME: 'Beta',
				CODE: '',
				DETAIL_TEXT: 'B',
				ACTIVE: 'Y',
				DATE_ACTIVE_FROM: '2025-01-02'
			}
		];
		const callMethod = vi.fn(
			async (_method: string, params: Record<string, unknown> | undefined) => {
				const filter = (params?.filter ?? {}) as Record<string, unknown>;
				if ('CODE' in filter) {
					const code = filter.CODE;
					const hit = rows.find((r) => r.CODE === code);
					return { result: hit ? [hit] : [] };
				}
				return { result: rows, total: 2 };
			}
		) as unknown as BitrixCallMethod;
		const blog = createIblockBlogSlice(callMethod, 1);
		const list = await blog.getBlogPosts({ limit: 10, offset: 0 });
		for (const p of list) {
			const detail = await blog.getBlogPostBySlug(p.slug);
			expect(detail?.id).toBe(p.id);
			expect(detail?.slug).toBe(p.slug);
		}
	});
});
