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
	brand?: string;
	color?: string;
	tags?: string[];
	article?: string;
}
