import type { BitrixRepository } from './repository-types';
import { createMockBitrixRepository } from './mock-bitrix-repository';
import { createRestBitrixRepository } from './rest-bitrix-repository';
import { buildPictureDelivery, type BitrixPublicEnv } from './bitrix-public-url';

export type BitrixRepositoryEnv = BitrixPublicEnv & {
	BITRIX24_MODE?: string;
	BITRIX24_BLOG_SOURCE?: string;
	BITRIX24_NEWS_IBLOCK_ID?: string;
};

export type Bitrix24Mode = 'mock' | 'production';

export function normalizeBitrix24Mode(raw: string | undefined): Bitrix24Mode {
	const s = typeof raw === 'string' ? raw.trim() : '';
	if (s === '') {
		return 'mock';
	}
	const lower = s.toLowerCase();
	if (lower === 'production') {
		return 'production';
	}
	return 'mock';
}

export function createBitrixRepository(e: BitrixRepositoryEnv): BitrixRepository {
	const pictureDelivery = buildPictureDelivery(e);
	if (normalizeBitrix24Mode(e.BITRIX24_MODE) === 'mock') {
		return createMockBitrixRepository({ pictureDelivery });
	}
	return createRestBitrixRepository({ env: e, pictureDelivery });
}
