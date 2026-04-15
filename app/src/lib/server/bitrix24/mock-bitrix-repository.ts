import { withBitrixSpan } from './bitrix-instrumentation';
import { callMockMethod } from './mock/mock-client';
import type { PictureDelivery } from './bitrix-public-url';
import {
	createCatalogSlice,
	createMockEffectiveCatalogIblockId,
	type BitrixCallMethod
} from './catalog';
import { createMockBlogSlice } from './blog';
import { createMockBrandsSlice } from './brands';
import { createMediaSlice } from './media';
import { createOrdersSlice } from './orders';
import { createLeadsSlice } from './leads';
import type { BitrixRepository } from './repository-types';

export function createMockBitrixRepository(opts: {
	pictureDelivery: PictureDelivery;
}): BitrixRepository {
	const mockMethod: BitrixCallMethod = async (method, params = {}) =>
		withBitrixSpan(method, true, () => callMockMethod(method, params));

	const effectiveCatalogIblockId = createMockEffectiveCatalogIblockId();
	const catalog = createCatalogSlice({
		callMethod: mockMethod,
		effectiveCatalogIblockId,
		pictureDelivery: opts.pictureDelivery
	});
	const brands = createMockBrandsSlice((params) => catalog.getProducts(params));
	const media = createMediaSlice(mockMethod);

	return {
		catalog,
		media,
		blog: createMockBlogSlice(),
		brands,
		orders: createOrdersSlice(mockMethod),
		leads: createLeadsSlice(mockMethod)
	};
}
