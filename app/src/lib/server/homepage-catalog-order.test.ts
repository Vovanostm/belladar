import { describe, it, expect } from 'vitest';
import { HOMEPAGE_CATALOG_ROOT_ORDER, sortHomepageCatalogRoots } from './homepage-catalog-order';

describe('sortHomepageCatalogRoots', () => {
	it('orders known root labels by HOMEPAGE_CATALOG_ROOT_ORDER', () => {
		const tiles = [
			{ name: 'Кровати', slug: 'k' },
			{ name: 'Столы', slug: 's' },
			{ name: 'Тумбы', slug: 't' }
		];
		const sorted = sortHomepageCatalogRoots(tiles);
		expect(sorted.map((x) => x.name)).toEqual(['Тумбы', 'Столы', 'Кровати']);
	});

	it('is case- and whitespace-insensitive for known labels', () => {
		const tiles = [{ name: '  столы ', slug: 'a' }];
		const sorted = sortHomepageCatalogRoots(tiles);
		expect(sorted[0].name).toBe('  столы ');
	});

	it('places unknown roots after known, sorted by ru locale', () => {
		const tiles = [
			{ name: 'Яблоко', slug: 'y' },
			{ name: 'Столы', slug: 's' },
			{ name: 'Абрикос', slug: 'a' }
		];
		const sorted = sortHomepageCatalogRoots(tiles);
		expect(sorted.map((x) => x.name)).toEqual(['Столы', 'Абрикос', 'Яблоко']);
	});

	it('HOMEPAGE_CATALOG_ROOT_ORDER has nine entries', () => {
		expect(HOMEPAGE_CATALOG_ROOT_ORDER).toHaveLength(9);
	});
});
