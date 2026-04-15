import type { PageServerLoad } from './$types';

const POSTS_PER_PAGE = 12;

export const load: PageServerLoad = async ({ url, locals }) => {
	const pageParam = url.searchParams.get('page');
	const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);
	const offset = (page - 1) * POSTS_PER_PAGE;

	try {
		const [posts, total] = await Promise.all([
			locals.bitrix.blog.getBlogPosts({ limit: POSTS_PER_PAGE, offset }),
			locals.bitrix.blog.getBlogPostsCount()
		]);

		const totalPages = Math.ceil(total / POSTS_PER_PAGE);

		return {
			posts,
			page,
			totalPages,
			total,
			loadError: false
		};
	} catch (err: unknown) {
		locals.log.error({ err }, 'news_list_load_failed');
		return {
			posts: [],
			page,
			totalPages: 0,
			total: 0,
			loadError: true
		};
	}
};
