import { describe, it, expect, vi } from 'vitest';
import { createRestBrandsSlice } from './brands';
import type { Product } from '$lib/types/product';

function product(overrides: Partial<Product> & { id: string; name: string }): Product {
	return {
		price: 0,
		image: '',
		categoryId: '1',
		active: true,
		slug: 'x',
		...overrides
	};
}

describe('createRestBrandsSlice', () => {
	it('getBrands derives unique brands from catalog products without throwing', async () => {
		const getProducts = vi
			.fn()
			.mockResolvedValue([
				product({ id: '1', name: 'A', brand: 'Acme Co' }),
				product({ id: '2', name: 'B', brand: 'Acme Co' }),
				product({ id: '3', name: 'C', brand: 'Beta Ltd' })
			]);
		const brands = createRestBrandsSlice(getProducts);
		const list = await brands.getBrands();
		expect(list).toHaveLength(2);
		expect(list.map((b) => b.name).sort()).toEqual(['Acme Co', 'Beta Ltd']);
		expect(list.every((b) => b.active && b.slug && b.id)).toBe(true);
	});

	it('getBrandBySlug resolves slug from property value', async () => {
		const getProducts = vi
			.fn()
			.mockResolvedValue([product({ id: '1', name: 'Chair', brand: 'IKEA' })]);
		const brands = createRestBrandsSlice(getProducts);
		const b = await brands.getBrandBySlug('ikea');
		expect(b?.name).toBe('IKEA');
	});

	it('getProductsByBrand requests catalog by brand name', async () => {
		const getProducts = vi
			.fn()
			.mockResolvedValueOnce([product({ id: '1', name: 'Chair', brand: 'IKEA' })])
			.mockResolvedValueOnce([product({ id: '1', name: 'Chair', brand: 'IKEA' })]);
		const brands = createRestBrandsSlice(getProducts);
		const rows = await brands.getProductsByBrand('ikea', { limit: 5 });
		expect(rows).toHaveLength(1);
		expect(getProducts).toHaveBeenLastCalledWith(
			expect.objectContaining({ brand: 'IKEA', limit: 5 })
		);
	});

	it('getProductsByBrand returns empty when slug unknown', async () => {
		const getProducts = vi.fn().mockResolvedValue([]);
		const brands = createRestBrandsSlice(getProducts);
		expect(await brands.getProductsByBrand('nope')).toEqual([]);
	});
});
