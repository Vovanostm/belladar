import {
	generateMockLead,
	generateMockOrderResponse,
	generateOrderStatusResponse,
	mockCategories,
	mockOrderIdCounter,
	mockProducts
} from './fixtures';
import { simulateDelay } from './delays';
import type { BitrixApiResponse, BitrixProduct } from '../types';

function collectDescendantSectionIds(rootId: string): Set<string> {
	const ids = new Set<string>([rootId]);
	let frontier = [rootId];
	while (frontier.length) {
		const next: string[] = [];
		for (const id of frontier) {
			for (const c of mockCategories) {
				if (c.IBLOCK_SECTION_ID === id && !ids.has(c.ID)) {
					ids.add(c.ID);
					next.push(c.ID);
				}
			}
		}
		frontier = next;
	}
	return ids;
}

export async function callMockMethod(
	method: string,
	params: Record<string, unknown>
): Promise<unknown> {
	await simulateDelay(method);

	switch (method) {
		case 'catalog.product.list':
			return handleProductList(params);

		case 'catalog.price.list':
			return handlePriceList(params);

		case 'catalog.product.get':
			return handleProductGet(params);

		case 'catalog.product.download':
			return handleProductDownload(params);

		case 'catalog.section.list':
			return handleSectionList(params);

		case 'sale.order.add':
			return handleOrderAdd();

		case 'sale.order.get':
			return handleOrderGet(params);

		case 'crm.lead.add':
			return handleLeadAdd(params);

		default:
			throw new Error(`Mock method not implemented: ${method}`);
	}
}

function handlePriceList(
	params: Record<string, unknown>
): BitrixApiResponse<{ prices: unknown[] }> {
	const { filter = {} } = params as { filter?: Record<string, unknown> };
	const f = filter as Record<string, unknown>;
	const want = new Set<string>();
	const at = f['@productId'];
	if (Array.isArray(at)) {
		for (const x of at) want.add(String(x));
	}
	const single = f.productId;
	if (single != null) {
		if (Array.isArray(single)) {
			for (const x of single) want.add(String(x));
		} else {
			want.add(String(single));
		}
	}

	const prices: Array<{
		productId: number;
		price: number;
		currency: string;
		catalogGroupId: number;
	}> = [];
	for (const p of mockProducts) {
		if (want.size && !want.has(p.ID)) continue;
		const pr = parseFloat(p.PRICE);
		if (!Number.isFinite(pr)) continue;
		prices.push({
			productId: parseInt(p.ID, 10),
			price: pr,
			currency: 'RUB',
			catalogGroupId: 1
		});
	}
	return { result: { prices } };
}

function handleProductList(params: Record<string, unknown>): BitrixApiResponse<BitrixProduct[]> {
	const {
		filter = {},
		start = 0,
		limit = 50,
		order
	} = params as {
		filter?: Record<string, unknown>;
		start?: number;
		limit?: number;
		sort?: string;
		order?: Record<string, string>;
	};

	const f = filter as Record<string, unknown>;
	const sectionRaw = f.iblockSectionId ?? f.SECTION_ID;
	const sectionFilter = sectionRaw != null && `${sectionRaw}` !== '' ? String(sectionRaw) : null;
	const sectionIds = sectionFilter ? collectDescendantSectionIds(sectionFilter) : null;

	const filtered = mockProducts.filter((p) => {
		const activeFilter = f.active ?? f.ACTIVE;
		if (activeFilter && p.ACTIVE !== activeFilter) return false;
		if (sectionIds && !sectionIds.has(p.SECTION_ID)) return false;
		if (f.PROPERTY_BRAND && p.PROPERTY_BRAND !== f.PROPERTY_BRAND) return false;
		if (f.PROPERTY_COLOR && p.PROPERTY_COLOR !== f.PROPERTY_COLOR) return false;
		if (
			f.PROPERTY_TAGS &&
			(!p.PROPERTY_TAGS || !p.PROPERTY_TAGS.includes(f.PROPERTY_TAGS as string))
		) {
			return false;
		}
		return true;
	});

	const ord = order ?? {};
	const sortKey =
		ord.id === 'desc' || ord.id === 'asc'
			? 'id'
			: ord.sort === 'desc' || ord.sort === 'asc'
				? 'sort'
				: ord.purchasingPrice === 'asc' || ord.purchasingPrice === 'desc'
					? 'purchasingPrice'
					: null;
	if (sortKey === 'id' && ord.id === 'desc') {
		filtered.sort((a, b) => parseInt(String(b.ID), 10) - parseInt(String(a.ID), 10));
	} else if (sortKey === 'id' && ord.id === 'asc') {
		filtered.sort((a, b) => parseInt(String(a.ID), 10) - parseInt(String(b.ID), 10));
	} else if (sortKey === 'sort' && ord.sort === 'desc') {
		filtered.sort((a, b) => (b.SORT || 0) - (a.SORT || 0));
	} else if (sortKey === 'purchasingPrice' && ord.purchasingPrice === 'asc') {
		filtered.sort((a, b) => parseFloat(a.PRICE) - parseFloat(b.PRICE));
	} else if (sortKey === 'purchasingPrice' && ord.purchasingPrice === 'desc') {
		filtered.sort((a, b) => parseFloat(b.PRICE) - parseFloat(a.PRICE));
	} else if (params.sort === 'popularity') {
		filtered.sort((a, b) => (b.SORT || 0) - (a.SORT || 0));
	} else if (params.sort === 'price_asc') {
		filtered.sort((a, b) => parseFloat(a.PRICE) - parseFloat(b.PRICE));
	} else if (params.sort === 'price_desc') {
		filtered.sort((a, b) => parseFloat(b.PRICE) - parseFloat(a.PRICE));
	}

	const paginated = filtered.slice(start, start + limit);

	return { result: paginated };
}

function handleProductGet(params: Record<string, unknown>): BitrixApiResponse<BitrixProduct> {
	const product = mockProducts.find((p) => p.ID === (params.id as string));
	if (!product) {
		throw new Error(`Product not found: ${params.id}`);
	}
	return { result: product };
}

const MOCK_PNG_BASE64 =
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGfKQIZXwAAAABJRU5ErkJggg==';

function handleProductDownload(params: Record<string, unknown>): { result: string } {
	const fields = params.fields as Record<string, unknown> | undefined;
	if (!fields) {
		throw new Error('catalog.product.download: missing fields');
	}
	const productId = String(fields.productId ?? fields.product_id ?? '');
	const product = mockProducts.find((p) => p.ID === productId);
	if (!product) {
		throw new Error(`Product not found: ${productId}`);
	}
	return { result: MOCK_PNG_BASE64 };
}

function handleSectionList(params: Record<string, unknown>): {
	result: {
		sections: Array<Record<string, unknown>>;
	};
} {
	const { filter = {} } = params as { filter?: Record<string, unknown> };
	const activeFilter = (filter.active ?? filter.ACTIVE) as string | undefined;

	const filtered = mockCategories.filter((c) => {
		if (activeFilter && c.ACTIVE !== activeFilter) return false;
		return true;
	});

	const sections = filtered.map((c) => {
		const row: Record<string, unknown> = {
			id: c.ID,
			name: c.NAME,
			iblockSectionId: c.IBLOCK_SECTION_ID,
			active: c.ACTIVE,
			code: c.CODE
		};
		if (c.DETAIL_PICTURE) {
			row.detailPicture = {
				id: c.DETAIL_PICTURE.ID,
				src: c.DETAIL_PICTURE.SRC
			};
		}
		if (c.PREVIEW_PICTURE) {
			row.previewPicture = {
				id: c.PREVIEW_PICTURE.ID,
				src: c.PREVIEW_PICTURE.SRC
			};
		}
		return row;
	});
	return { result: { sections } };
}

function handleOrderAdd(): { result: { order: Record<string, unknown> } } {
	const orderId = String(mockOrderIdCounter.current++);
	return generateMockOrderResponse(orderId);
}

function handleOrderGet(params: Record<string, unknown>): {
	result: { order: Record<string, unknown> };
} {
	return generateOrderStatusResponse(params.ID as string);
}

function handleLeadAdd(params: Record<string, unknown>): {
	result: string;
	lead: Record<string, unknown>;
} {
	const fields = (params.fields as Record<string, unknown>) || {};
	const phoneArr = fields.PHONE as Array<{ VALUE?: string }> | undefined;
	const emailArr = fields.EMAIL as Array<{ VALUE?: string }> | undefined;
	return generateMockLead({
		name: (fields.NAME as string) || '',
		phone: phoneArr?.[0]?.VALUE || '',
		email: emailArr?.[0]?.VALUE,
		comments: fields.COMMENTS as string | undefined
	});
}
