export const CACHE_KEYS = {
	products: {
		list: (
			page: number,
			limit: number,
			categoryId?: string,
			brand?: string,
			color?: string,
			tags?: string,
			sort?: string
		) =>
			`products:list:page:${page}:limit:${limit}:category:${categoryId || 'all'}:brand:${brand || 'all'}:color:${color || 'all'}:tags:${tags || 'all'}:sort:${sort || 'popularity'}`,
		detail: (id: string) => `product:${id}`,
		allLists: () => 'products:*'
	},
	categories: {
		tree: () => 'categories:tree',
		all: () => 'categories:*'
	}
} as const;

export const CACHE_TTL = {
	PRODUCTS_LIST: 900, // 15 minutes
	PRODUCT_DETAIL: 1800, // 30 minutes
	CATEGORIES: 3600 // 60 minutes
} as const;
