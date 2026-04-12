import { env } from '$env/dynamic/private';
import type { BlogPost } from './types';
import { mockBlogPosts } from './mock/fixtures/blog-posts';

export async function getBlogPosts(options?: {
	limit?: number;
	offset?: number;
}): Promise<BlogPost[]> {
	if ((env.BITRIX24_MODE ?? 'mock') === 'mock') {
		const { limit = 12, offset = 0 } = options || {};
		return mockBlogPosts.filter((p) => p.active).slice(offset, offset + limit);
	}

	throw new Error('Production Bitrix24 blog API not implemented');
}

export async function getBlogPostsCount(): Promise<number> {
	if ((env.BITRIX24_MODE ?? 'mock') === 'mock') {
		return mockBlogPosts.filter((p) => p.active).length;
	}

	throw new Error('Production Bitrix24 blog API not implemented');
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
	if ((env.BITRIX24_MODE ?? 'mock') === 'mock') {
		const post = mockBlogPosts.find((p) => p.slug === slug && p.active);
		return post || null;
	}

	throw new Error('Production Bitrix24 blog API not implemented');
}
