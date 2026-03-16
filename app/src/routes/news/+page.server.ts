import type { PageServerLoad } from './$types';
import { getBlogPosts, getBlogPostsCount } from '$lib/server/bitrix24/blog';

const POSTS_PER_PAGE = 12;

export const load: PageServerLoad = async ({ url }) => {
	const pageParam = url.searchParams.get('page');
	const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
	const offset = (page - 1) * POSTS_PER_PAGE;

	const [posts, total] = await Promise.all([
		getBlogPosts({ limit: POSTS_PER_PAGE, offset }),
		getBlogPostsCount()
	]);

	const totalPages = Math.ceil(total / POSTS_PER_PAGE);

	return {
		posts,
		page,
		totalPages,
		total
	};
};
