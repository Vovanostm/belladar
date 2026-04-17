import { redirect, error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async ({ params, locals }) => {
	const { slug } = params;
	if (slug === 'new') {
		throw redirect(302, '/catalog?tags=' + encodeURIComponent('Новинка'));
	}

	const categories = await locals.bitrix.catalog.getCategories();
	const match = categories.find((c) => c.slug === slug);
	if (!match) {
		throw error(404, 'Not found');
	}

	throw redirect(302, '/catalog?category=' + encodeURIComponent(match.id));
};
