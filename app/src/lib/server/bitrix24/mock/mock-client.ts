import { mockProducts } from './fixtures/products';
import { mockCategories } from './fixtures/categories';
import {
	generateMockOrderResponse,
	generateOrderStatusResponse,
	mockOrderIdCounter
} from './fixtures/orders';
import { generateMockLead } from './fixtures/leads';
import { simulateDelay } from './delays';
import type { BitrixApiResponse } from '../types';

export async function callMockMethod(
	method: string,
	params: Record<string, any>
): Promise<any> {
	await simulateDelay(method);

	switch (method) {
		case 'catalog.product.list':
			return handleProductList(params);

		case 'catalog.product.get':
			return handleProductGet(params);

		case 'catalog.section.list':
			return handleSectionList(params);

		case 'sale.order.add':
			return handleOrderAdd(params);

		case 'sale.order.get':
			return handleOrderGet(params);

		case 'crm.lead.add':
			return handleLeadAdd(params);

		default:
			throw new Error(`Mock method not implemented: ${method}`);
	}
}

function handleProductList(params: Record<string, any>): BitrixApiResponse<any[]> {
	const { filter = {}, start = 0, limit = 50 } = params;

	let filtered = mockProducts.filter((p) => {
		if (filter.ACTIVE && p.ACTIVE !== filter.ACTIVE) return false;
		if (filter.SECTION_ID && p.SECTION_ID !== filter.SECTION_ID) return false;
		if (filter.PROPERTY_BRAND && p.PROPERTY_BRAND !== filter.PROPERTY_BRAND) return false;
		if (filter.PROPERTY_COLOR && p.PROPERTY_COLOR !== filter.PROPERTY_COLOR) return false;
		if (filter.PROPERTY_TAGS && (!p.PROPERTY_TAGS || !p.PROPERTY_TAGS.includes(filter.PROPERTY_TAGS)))
			return false;
		return true;
	});

	if (params.sort === 'popularity') {
		filtered.sort((a, b) => (b.SORT || 0) - (a.SORT || 0));
	} else if (params.sort === 'price_asc') {
		filtered.sort((a, b) => parseFloat(a.PRICE) - parseFloat(b.PRICE));
	} else if (params.sort === 'price_desc') {
		filtered.sort((a, b) => parseFloat(b.PRICE) - parseFloat(a.PRICE));
	}

	const paginated = filtered.slice(start, start + limit);

	return { result: paginated };
}

function handleProductGet(params: Record<string, any>): BitrixApiResponse<any> {
	const product = mockProducts.find((p) => p.ID === params.id);
	if (!product) {
		throw new Error(`Product not found: ${params.id}`);
	}
	return { result: product };
}

function handleSectionList(params: Record<string, any>): BitrixApiResponse<any[]> {
	const { filter = {} } = params;

	let filtered = mockCategories.filter((c) => {
		if (filter.ACTIVE && c.ACTIVE !== filter.ACTIVE) return false;
		return true;
	});

	return { result: filtered };
}

function handleOrderAdd(params: Record<string, any>): any {
	const orderId = String(mockOrderIdCounter.current++);
	return generateMockOrderResponse(orderId);
}

function handleOrderGet(params: Record<string, any>): any {
	return generateOrderStatusResponse(params.ID);
}

function handleLeadAdd(params: Record<string, any>): any {
	const fields = params.fields || {};
	return generateMockLead({
		name: fields.NAME || '',
		phone: fields.PHONE?.[0]?.VALUE || '',
		email: fields.EMAIL?.[0]?.VALUE,
		comments: fields.COMMENTS
	});
}
