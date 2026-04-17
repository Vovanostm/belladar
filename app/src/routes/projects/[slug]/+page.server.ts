import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getPortfolioProjectBySlug } from '$lib/data/portfolio-projects';

export const load: PageServerLoad = async ({ params }) => {
	const project = getPortfolioProjectBySlug(params.slug);
	if (!project) {
		throw error(404, 'Not found');
	}
	return { project };
};
