import { describe, it, expect } from 'vitest';
import { createBitrixRepository, normalizeBitrix24Mode } from './create-bitrix-repository';

describe('normalizeBitrix24Mode', () => {
	it.each([
		[undefined, 'mock'],
		['', 'mock'],
		['   ', 'mock'],
		['mock', 'mock'],
		['MOCK', 'mock'],
		[' mock ', 'mock'],
		['production', 'production'],
		['PRODUCTION', 'production'],
		[' Production ', 'production'],
		['staging', 'mock'],
		['dev', 'mock']
	] as const)('maps %j to %s', (raw, expected) => {
		expect(normalizeBitrix24Mode(raw)).toBe(expected);
	});
});

describe('createBitrixRepository', () => {
	it('returns mock repository when BITRIX24_MODE is mock', async () => {
		const repo = createBitrixRepository({ BITRIX24_MODE: 'mock' });
		const n = await repo.blog.getBlogPostsCount();
		expect(n).toBeGreaterThanOrEqual(0);
		const brands = await repo.brands.getBrands();
		expect(Array.isArray(brands)).toBe(true);
	});

	it('returns rest repository when BITRIX24_MODE is production', async () => {
		const repo = createBitrixRepository({ BITRIX24_MODE: 'production' });
		const posts = await repo.blog.getBlogPosts();
		expect(posts).toEqual([]);
		expect(await repo.blog.getBlogPostsCount()).toBe(0);
		expect(await repo.blog.getBlogPostBySlug('any')).toBeNull();
	});

	it('returns mock repository for empty string', async () => {
		const repo = createBitrixRepository({ BITRIX24_MODE: '' });
		const n = await repo.blog.getBlogPostsCount();
		expect(n).toBeGreaterThanOrEqual(0);
	});

	it('returns mock repository for unknown mode', async () => {
		const repo = createBitrixRepository({ BITRIX24_MODE: 'staging' });
		const n = await repo.blog.getBlogPostsCount();
		expect(n).toBeGreaterThanOrEqual(0);
	});

	it('treats mixed-case production as REST', async () => {
		const repo = createBitrixRepository({ BITRIX24_MODE: 'PRODUCTION' });
		expect(await repo.blog.getBlogPosts()).toEqual([]);
	});

	it('mock media download returns file bytes', async () => {
		const repo = createBitrixRepository({ BITRIX24_MODE: 'mock' });
		const file = await repo.media.downloadCatalogProductFile({
			productId: '101',
			fileId: 'chair-01',
			fieldName: 'detailPicture'
		});
		expect(file).not.toBeNull();
		expect(file!.body.byteLength).toBeGreaterThan(8);
	});
});
