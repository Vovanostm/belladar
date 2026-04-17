import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, locals }) => {
	try {
		const limit = Math.min(
			500,
			Math.max(1, parseInt(url.searchParams.get('limit') || '200', 10) || 200)
		);
		const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10) || 0);
		const [posts, total] = await Promise.all([
			locals.bitrix.blog.getBlogPosts({ limit, offset }),
			locals.bitrix.blog.getBlogPostsCount()
		]);
		return json({ posts, total });
	} catch (err: unknown) {
		locals.log.error({ err }, 'api_blog_posts_failed');
		return json({ posts: [], total: 0 });
	}
};
