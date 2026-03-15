/** Bitrix24 REST API response shape (SDK returns this; types may not declare it) */
export interface BitrixApiResponse<T> {
	result: T;
}

export interface BitrixProduct {
	ID: string;
	NAME: string;
	PRICE: string;
	DETAIL_PICTURE?: {
		ID: string;
		SRC: string;
	};
	SECTION_ID: string;
	ACTIVE: 'Y' | 'N';
	DETAIL_TEXT?: string;
	QUANTITY?: string;
}

export interface Product {
	id: string;
	name: string;
	price: number;
	image: string;
	categoryId: string;
	active: boolean;
	slug: string;
	description?: string;
	quantity?: number;
}

export interface BitrixSection {
	ID: string;
	NAME: string;
	IBLOCK_SECTION_ID: string | null;
	ACTIVE: 'Y' | 'N';
}

export interface Category {
	id: string;
	name: string;
	parentId: string | null;
	slug: string;
	active: boolean;
}
