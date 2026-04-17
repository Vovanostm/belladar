import { error } from '@sveltejs/kit';
import type { Product } from '$lib/types/product';
import type { BlogPost } from '$lib/server/bitrix24/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	let post: BlogPost | null;
	try {
		post = await locals.bitrix.blog.getBlogPostBySlug(params.slug);
	} catch (err: unknown) {
		locals.log.error({ err }, 'news_detail_blog_failed');
		throw error(503, 'Сервис временно недоступен');
	}

	if (!post || !post.active) {
		throw error(404, 'Статья не найдена');
	}

	let popularProducts: Product[] = [];
	try {
		popularProducts = await locals.bitrix.catalog.getProducts({
			sort: 'popularity',
			limit: 4
		});
	} catch (err: unknown) {
		locals.log.error({ err }, 'news_detail_catalog_failed');
	}

	return {
		post,
		popularProducts
	};
};
