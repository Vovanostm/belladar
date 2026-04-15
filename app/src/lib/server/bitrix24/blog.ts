import type { BlogPost } from './types';
import { mockBlogPosts } from './mock/fixtures';
import type { BlogPostsQuery } from './bitrix-contracts';
import type { BitrixCallMethod } from './catalog';
import { slugify } from '$lib/utils/slug';
import { PRODUCT_IMAGE_PLACEHOLDER_SVG } from '$lib/utils/placeholders';

export type RestBlogEnvPick = {
	BITRIX24_BLOG_SOURCE?: string;
	BITRIX24_NEWS_IBLOCK_ID?: string;
};

const IBLOCK_SELECT = [
	'ID',
	'NAME',
	'CODE',
	'DETAIL_TEXT',
	'PREVIEW_TEXT',
	'DETAIL_PICTURE',
	'PREVIEW_PICTURE',
	'DATE_ACTIVE_FROM',
	'DATE_CREATE',
	'ACTIVE'
] as const;

const IBLOCK_COUNT_PAGE = 50;
const IBLOCK_COUNT_MAX_START = 10000;

export async function fetchMockBlogPosts(options?: BlogPostsQuery): Promise<BlogPost[]> {
	let posts = mockBlogPosts.filter((p) => p.active);
	const tagFilter = options?.tag;
	if (tagFilter) {
		posts = posts.filter((p) => p.tags?.includes(tagFilter));
	}
	posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
	const offset = options?.offset ?? 0;
	const limit = options?.limit;
	if (limit !== undefined) {
		posts = posts.slice(offset, offset + limit);
	} else if (offset > 0) {
		posts = posts.slice(offset);
	}
	if (options?.simulateDelay) {
		const delay = 80 + Math.random() * 40;
		await new Promise((resolve) => setTimeout(resolve, delay));
	}
	return posts;
}

export function mockActiveBlogPostsCount(): number {
	return mockBlogPosts.filter((p) => p.active).length;
}

export async function fetchMockBlogPostBySlug(
	slug: string,
	options?: { simulateDelay?: boolean }
): Promise<BlogPost | null> {
	if (options?.simulateDelay) {
		const delay = 80 + Math.random() * 40;
		await new Promise((resolve) => setTimeout(resolve, delay));
	}
	const post = mockBlogPosts.find((p) => p.slug === slug && p.active);
	return post ?? null;
}

export function createMockBlogSlice() {
	return {
		getBlogPosts: (options?: BlogPostsQuery) => fetchMockBlogPosts(options),
		getBlogPostsCount: async () => mockActiveBlogPostsCount(),
		getBlogPostBySlug: (slug: string, opts?: { simulateDelay?: boolean }) =>
			fetchMockBlogPostBySlug(slug, opts)
	};
}

export function createEmptyBlogSlice() {
	return {
		async getBlogPosts(options?: BlogPostsQuery): Promise<BlogPost[]> {
			void options;
			return [];
		},
		async getBlogPostsCount(): Promise<number> {
			return 0;
		},
		async getBlogPostBySlug(
			slug: string,
			options?: { simulateDelay?: boolean }
		): Promise<BlogPost | null> {
			void slug;
			void options;
			return null;
		}
	};
}

function asRecord(raw: unknown): Record<string, unknown> | null {
	if (raw != null && typeof raw === 'object' && !Array.isArray(raw)) {
		return raw as Record<string, unknown>;
	}
	return null;
}

function pickStr(r: Record<string, unknown>, ...keys: string[]): string {
	for (const k of keys) {
		const v = r[k];
		if (v !== undefined && v !== null && `${v}` !== '') {
			return String(v);
		}
	}
	return '';
}

function strCoerce(v: unknown): string {
	if (v == null) return '';
	if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
		return String(v);
	}
	return '';
}

function normalizeActive(v: unknown): boolean {
	if (v === true || v === 'Y' || v === 'y' || v === 1 || v === '1') return true;
	if (v === false || v === 'N' || v === 'n' || v === 0 || v === '0') return false;
	const s = strCoerce(v);
	return s.toUpperCase() === 'Y';
}

function parseListRowsAndTotal(result: unknown): {
	rows: Record<string, unknown>[];
	total?: number;
} {
	if (Array.isArray(result)) {
		return {
			rows: result.filter((x) => x && typeof x === 'object') as Record<string, unknown>[]
		};
	}
	const inner = asRecord(result);
	if (!inner) return { rows: [] };
	const total =
		typeof inner.total === 'number' && Number.isFinite(inner.total) ? inner.total : undefined;
	const nested = inner.elements ?? inner.items ?? inner.ELEMENTS;
	if (Array.isArray(nested)) {
		return {
			rows: nested.filter((x) => x && typeof x === 'object') as Record<string, unknown>[],
			total
		};
	}
	return { rows: [], total };
}

function mergeResponseTotal(
	response: { result?: unknown; total?: number },
	parsed: { rows: Record<string, unknown>[]; total?: number }
): { rows: Record<string, unknown>[]; total?: number } {
	const tot =
		typeof response.total === 'number' && Number.isFinite(response.total)
			? response.total
			: parsed.total;
	return { rows: parsed.rows, total: tot };
}

function heroImageFromRow(r: Record<string, unknown>): string {
	const detail = r.DETAIL_PICTURE ?? r.detailPicture;
	const preview = r.PREVIEW_PICTURE ?? r.previewPicture;
	const o = asRecord(detail) ?? asRecord(preview);
	if (o) {
		const src = pickStr(o, 'SRC', 'src', 'URL', 'url');
		if (src) return src;
	}
	return PRODUCT_IMAGE_PLACEHOLDER_SVG;
}

function publishedAtFromRow(r: Record<string, unknown>): string {
	const d = pickStr(
		r,
		'DATE_ACTIVE_FROM',
		'dateActiveFrom',
		'DATE_CREATE',
		'dateCreate',
		'TIMESTAMP_X',
		'timestampX'
	);
	return d || new Date().toISOString().slice(0, 10);
}

function excerptFromRow(r: Record<string, unknown>, content: string): string {
	const prev = pickStr(r, 'PREVIEW_TEXT', 'previewText');
	if (prev) return prev.slice(0, 500);
	return content.slice(0, 200);
}

function mapRowToBlogPost(row: Record<string, unknown>): BlogPost | null {
	const id = pickStr(row, 'ID', 'id');
	const name = pickStr(row, 'NAME', 'name');
	const code = pickStr(row, 'CODE', 'code');
	const slug = code || slugify(name) || id;
	if (!id || !name) return null;
	const active = normalizeActive(row.ACTIVE ?? row.active);
	const content = pickStr(row, 'DETAIL_TEXT', 'detailText', 'PREVIEW_TEXT', 'previewText');
	const excerpt = excerptFromRow(row, content);
	return {
		id,
		slug,
		title: name,
		content: content || excerpt,
		excerpt,
		heroImage: heroImageFromRow(row),
		publishedAt: publishedAtFromRow(row),
		active
	};
}

export function createIblockBlogSlice(callMethod: BitrixCallMethod, iblockId: number) {
	const baseFilter: Record<string, unknown> = { IBLOCK_ID: iblockId, ACTIVE: 'Y' };

	return {
		async getBlogPosts(options?: BlogPostsQuery): Promise<BlogPost[]> {
			const offset = options?.offset ?? 0;
			const limit = Math.min(500, Math.max(1, options?.limit ?? 50));
			const response = (await callMethod('iblock.element.list', {
				filter: baseFilter,
				select: [...IBLOCK_SELECT],
				order: { DATE_ACTIVE_FROM: 'DESC', ID: 'DESC' },
				start: offset,
				limit
			})) as { result?: unknown; total?: number };

			const parsed = parseListRowsAndTotal(response.result);
			const { rows } = mergeResponseTotal(response, parsed);
			let posts = rows.map(mapRowToBlogPost).filter((p): p is BlogPost => p !== null);
			const tagFilter = options?.tag;
			if (tagFilter) {
				posts = posts.filter((p) => p.tags?.includes(tagFilter));
			}
			return posts;
		},

		async getBlogPostsCount(): Promise<number> {
			const response = (await callMethod('iblock.element.list', {
				filter: baseFilter,
				select: ['ID'],
				start: 0,
				limit: 1
			})) as { result?: unknown; total?: number };

			const parsed = parseListRowsAndTotal(response.result);
			const merged = mergeResponseTotal(response, parsed);
			if (typeof merged.total === 'number') return merged.total;

			let count = 0;
			let start = 0;
			while (start < IBLOCK_COUNT_MAX_START) {
				const page = (await callMethod('iblock.element.list', {
					filter: baseFilter,
					select: ['ID'],
					start,
					limit: IBLOCK_COUNT_PAGE
				})) as { result?: unknown; total?: number };
				const pr = parseListRowsAndTotal(page.result);
				const m = mergeResponseTotal(page, pr);
				count += m.rows.length;
				if (m.rows.length < IBLOCK_COUNT_PAGE) break;
				start += IBLOCK_COUNT_PAGE;
			}
			return count;
		},

		async getBlogPostBySlug(
			slug: string,
			options?: { simulateDelay?: boolean }
		): Promise<BlogPost | null> {
			void options;
			const response = (await callMethod('iblock.element.list', {
				filter: { ...baseFilter, CODE: slug },
				select: [...IBLOCK_SELECT],
				limit: 1
			})) as { result?: unknown };

			const parsed = parseListRowsAndTotal(response.result);
			const first = mergeResponseTotal(response, parsed).rows[0];
			if (first) {
				const post = mapRowToBlogPost(first);
				return post?.active ? post : null;
			}
			return null;
		}
	};
}

function normalizeBlogSource(raw: string | undefined): 'empty' | 'bitrix' {
	const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
	if (s === 'bitrix') return 'bitrix';
	return 'empty';
}

function parsePositiveIblockId(raw: string | undefined): number | null {
	if (raw == null || raw === '') return null;
	const n = parseInt(String(raw).trim(), 10);
	return Number.isFinite(n) && n > 0 ? n : null;
}

export function resolveRestBlogSlice(callMethod: BitrixCallMethod, env: RestBlogEnvPick) {
	const source = normalizeBlogSource(env.BITRIX24_BLOG_SOURCE);
	const iblockId = parsePositiveIblockId(env.BITRIX24_NEWS_IBLOCK_ID);
	if (source === 'bitrix' && iblockId !== null) {
		return createIblockBlogSlice(callMethod, iblockId);
	}
	return createEmptyBlogSlice();
}
