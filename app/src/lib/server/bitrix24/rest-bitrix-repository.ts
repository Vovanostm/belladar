import { callRestMethod } from './client';
import { createCatalogSlice, createRestEffectiveCatalogIblockId } from './catalog';
import { resolveRestBlogSlice } from './blog';
import { createRestBrandsSlice } from './brands';
import { createOrdersSlice } from './orders';
import { createLeadsSlice } from './leads';
import { createMediaSlice } from './media';
import type { PictureDelivery } from './bitrix-public-url';
import type { BitrixRepository } from './repository-types';
import type { BitrixRepositoryEnv } from './create-bitrix-repository';

export function createRestBitrixRepository(opts: {
	env: BitrixRepositoryEnv;
	pictureDelivery: PictureDelivery;
}): BitrixRepository {
	const { env, pictureDelivery } = opts;
	const effectiveCatalogIblockId = createRestEffectiveCatalogIblockId(callRestMethod);
	const catalog = createCatalogSlice({
		callMethod: callRestMethod,
		effectiveCatalogIblockId,
		pictureDelivery
	});
	const brands = createRestBrandsSlice((params) => catalog.getProducts(params));
	const media = createMediaSlice(callRestMethod, { preferWebhookFetch: true });

	return {
		catalog,
		media,
		blog: resolveRestBlogSlice(callRestMethod, env),
		brands,
		orders: createOrdersSlice(callRestMethod),
		leads: createLeadsSlice(callRestMethod)
	};
}
