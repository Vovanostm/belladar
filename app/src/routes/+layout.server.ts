import type { LayoutServerLoad } from './$types';
import type { Category } from '$lib/server/bitrix24/types';

function buildFooterLinks(categories: Category[]) {
	const roots = categories
		.filter((c) => c.active && c.parentId === null)
		.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
	return [
		{ name: 'Новинки', href: '/catalog/new' as const },
		...roots.map((c) => ({ name: c.name, href: `/catalog/${c.slug}` as const }))
	];
}

function resolveDecorHref(categories: Category[]): string {
	const decor =
		categories.find((c) => c.active && c.slug === 'decor') ??
		categories.find((c) => c.active && c.name.trim().toLowerCase() === 'декор');
	return decor ? `/catalog/${decor.slug}` : '/catalog';
}

export const load: LayoutServerLoad = async ({ locals }) => {
	try {
		const categories = await locals.bitrix.catalog.getCategories();
		return {
			categories,
			footerCategoryLinks: buildFooterLinks(categories),
			decorCatalogHref: resolveDecorHref(categories)
		};
	} catch (e) {
		locals.log.error({ err: e }, 'layout_categories_failed');
		return {
			categories: [] as Category[],
			footerCategoryLinks: [{ name: 'Каталог', href: '/catalog' }],
			decorCatalogHref: '/catalog'
		};
	}
};
