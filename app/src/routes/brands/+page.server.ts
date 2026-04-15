import type { PageServerLoad } from './$types';
import type { Brand } from '$lib/server/bitrix24/types';

export const load: PageServerLoad = async ({ url, locals }) => {
	const searchQuery = url.searchParams.get('q');
	const letterFilter = url.searchParams.get('letter');

	let brands = await locals.bitrix.brands.getBrands(searchQuery);
	brands = brands.filter((b) => b.name.trim().length > 0);

	if (letterFilter) {
		brands = brands.filter((b) => {
			const first = b.name.trim()[0];
			if (!first) return false;
			const firstLetter = first.toUpperCase();
			if (letterFilter === '#') {
				return /[0-9]/.test(firstLetter);
			}
			if (letterFilter === 'RU') {
				return /[А-Я]/.test(firstLetter);
			}
			return firstLetter === letterFilter;
		});
	}

	const grouped = brands.reduce(
		(acc, brand) => {
			const first = brand.name.trim()[0];
			const letter = first ? first.toUpperCase() : '#';
			if (!acc[letter]) acc[letter] = [];
			acc[letter].push(brand);
			return acc;
		},
		{} as Record<string, Brand[]>
	);

	const blogPosts = await locals.bitrix.blog.getBlogPosts({ limit: 3 });

	return {
		groupedBrands: grouped,
		searchQuery: searchQuery || '',
		letterFilter: letterFilter || null,
		blogPosts
	};
};
