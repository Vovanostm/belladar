import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Category } from '$lib/server/bitrix24/types';
import { sortHomepageCatalogRoots } from '$lib/server/homepage-catalog-order';

const FALLBACK_IMAGES = [
	'/images/catalog/product-1.png',
	'/images/catalog/product-3.png',
	'/images/catalog/product-5.png',
	'/images/catalog/product-9.png'
] as const;

function categoryDescendantIds(categories: Category[], rootId: string): Set<string> {
	const childrenByParent = new Map<string | null, Category[]>();
	for (const c of categories) {
		const p = c.parentId;
		const list = childrenByParent.get(p) ?? [];
		list.push(c);
		childrenByParent.set(p, list);
	}
	const out = new Set<string>();
	const stack = [rootId];
	while (stack.length) {
		const id = stack.pop()!;
		out.add(id);
		for (const k of childrenByParent.get(id) ?? []) stack.push(k.id);
	}
	return out;
}

function rootCategoryId(categories: Category[], categoryId: string): string | null {
	const byId = new Map(categories.map((c) => [c.id, c]));
	let cur = byId.get(categoryId);
	if (!cur) return null;
	while (cur.parentId) {
		const p = byId.get(cur.parentId);
		if (!p) break;
		cur = p;
	}
	return cur.id;
}

export const load: PageServerLoad = async ({ parent, locals }) => {
	try {
		const { categories } = await parent();
		const products = await locals.bitrix.catalog.getProducts({ limit: 500, sort: 'popularity' });

		const rootsWithProducts = new Set<string>();
		for (const p of products) {
			const root = rootCategoryId(categories, p.categoryId);
			if (root) rootsWithProducts.add(root);
		}
		const tiles = sortHomepageCatalogRoots(
			categories.filter((c) => c.active && c.parentId === null && rootsWithProducts.has(c.id))
		).slice(0, 9);

		const catalogCategories = tiles.map((c, i) => {
			const desc = categoryDescendantIds(categories, c.id);
			const prod = products.find((p) => desc.has(p.categoryId));
			const sectionImage = c.image?.trim() ? c.image : undefined;
			return {
				name: c.name,
				slug: c.slug,
				imageSrc: sectionImage ?? prod?.image ?? FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]
			};
		});

		return { catalogCategories };
	} catch (e) {
		locals.log.error({ err: e }, 'homepage_load_failed');
		throw error(500, 'Failed to load homepage');
	}
};
