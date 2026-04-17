export type { Product } from '$lib/types/product';

/** Bitrix24 REST API response shape (SDK returns this; types may not declare it) */
export interface BitrixApiResponse<T> {
	result: T;
}

export interface BitrixProduct {
	ID: string;
	NAME: string;
	PRICE: string;
	PROPERTY_SLUG?: string;
	DETAIL_PICTURE?: {
		ID: string;
		SRC: string;
	};
	PREVIEW_PICTURE?: {
		ID: string;
		SRC: string;
	};
	DETAIL_PICTURES?: Array<{
		ID: string;
		SRC: string;
	}>;
	SECTION_ID: string;
	ACTIVE: 'Y' | 'N';
	DETAIL_TEXT?: string;
	QUANTITY?: string;
	PROPERTY_BRAND?: string;
	PROPERTY_COLOR?: string;
	PROPERTY_TAGS?: string[];
	PROPERTY_SPECS?: Record<string, string>;
	PROPERTY_COLORS?: Array<{
		name: string;
		value: string;
	}>;
	SORT?: number;
}

export interface BitrixSection {
	ID: string;
	NAME: string;
	IBLOCK_SECTION_ID: string | null;
	ACTIVE: 'Y' | 'N';
	CODE?: string;
	DETAIL_PICTURE?: {
		ID: string;
		SRC: string;
	};
	PREVIEW_PICTURE?: {
		ID: string;
		SRC: string;
	};
}

export interface Category {
	id: string;
	name: string;
	parentId: string | null;
	slug: string;
	active: boolean;
	image?: string;
}

export interface BlogPost {
	id: string;
	slug: string;
	title: string;
	content: string;
	excerpt: string;
	heroImage: string;
	publishedAt: string;
	author?: string;
	tags?: string[];
	active: boolean;
}

export interface Brand {
	id: string;
	slug: string;
	name: string;
	description: string;
	logo?: string;
	foundedYear?: number;
	country?: string;
	featured?: boolean;
	active: boolean;
}
