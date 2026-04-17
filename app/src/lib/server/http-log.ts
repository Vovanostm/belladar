const SAFE_QUERY_KEYS = [
	'page',
	'category',
	'categoryId',
	'brand',
	'color',
	'tags',
	'sort',
	'slug',
	'limit',
	'offset'
] as const;

export function buildSafeQueryString(
	searchParams: URLSearchParams
): Record<string, string> | undefined {
	const out: Record<string, string> = {};
	for (const key of SAFE_QUERY_KEYS) {
		const value = searchParams.get(key);
		if (value !== null) {
			out[key] = value;
		}
	}
	return Object.keys(out).length > 0 ? out : undefined;
}
