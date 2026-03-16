import { getBlogPostBySlug, getProducts } from '$lib/server/bitrix24/catalog';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const post = await getBlogPostBySlug(params.slug);

	if (!post || !post.active) {
		throw error(404, 'Статья не найдена');
	}

	const popularProducts = await getProducts({
		sort: 'popularity',
		limit: 4
	});

	return {
		post,
		popularProducts
	};
};
