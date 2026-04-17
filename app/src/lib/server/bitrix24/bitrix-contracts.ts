export type GetProductsParams = {
	page?: number;
	limit?: number;
	categoryId?: string | null;
	brand?: string | null;
	color?: string | null;
	tags?: string | null;
	sort?: string;
};

export type BlogPostsQuery = {
	limit?: number;
	offset?: number;
	tag?: string;
	simulateDelay?: boolean;
};
