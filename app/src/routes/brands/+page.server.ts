import type { PageServerLoad } from './$types';
import type { Brand } from '$lib/server/bitrix24/types';
import { getBrands } from '$lib/server/bitrix24/brands';
import { getBlogPosts } from '$lib/server/bitrix24/blog';

export const load: PageServerLoad = async ({ url }) => {
	const searchQuery = url.searchParams.get('q');
	const letterFilter = url.searchParams.get('letter');

	let brands = await getBrands(searchQuery);

	if (letterFilter) {
		brands = brands.filter((b) => {
			const firstLetter = b.name[0].toUpperCase();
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
			const letter = brand.name[0].toUpperCase();
			if (!acc[letter]) acc[letter] = [];
			acc[letter].push(brand);
			return acc;
		},
		{} as Record<string, Brand[]>
	);

	const blogPosts = await getBlogPosts({ limit: 3 });

	return {
		groupedBrands: grouped,
		searchQuery: searchQuery || '',
		letterFilter: letterFilter || null,
		blogPosts
	};
};
