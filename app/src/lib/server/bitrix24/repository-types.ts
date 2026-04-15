import type { Product, Category, BlogPost, Brand } from './types';
import type { GetProductsParams, BlogPostsQuery } from './bitrix-contracts';
import type { CreateOrderParams } from './orders';
import type { CreateLeadParams, Lead } from './leads';

export type { GetProductsParams, BlogPostsQuery };

export type BitrixRepository = {
	catalog: {
		getProducts: (params: GetProductsParams) => Promise<Product[]>;
		getProductById: (id: string) => Promise<Product>;
		getProductBySlug: (slug: string) => Promise<Product | null>;
		getCategories: () => Promise<Category[]>;
	};
	media: {
		downloadCatalogProductFile: (params: {
			productId: string;
			fileId: string;
			fieldName?: string;
		}) => Promise<{ body: Uint8Array; contentType: string } | null>;
	};
	blog: {
		getBlogPosts: (options?: BlogPostsQuery) => Promise<BlogPost[]>;
		getBlogPostsCount: () => Promise<number>;
		getBlogPostBySlug: (
			slug: string,
			options?: { simulateDelay?: boolean }
		) => Promise<BlogPost | null>;
	};
	brands: {
		getBrands: (search?: string | null) => Promise<Brand[]>;
		getProductCountsByBrand: () => Promise<Record<string, number>>;
		getBrandBySlug: (slug: string) => Promise<Brand | null>;
		getProductsByBrand: (
			brandSlug: string,
			options?: { limit?: number; activeOnly?: boolean }
		) => Promise<Product[]>;
	};
	orders: {
		createOrder: (params: CreateOrderParams) => Promise<{
			id: string;
			statusId: string;
			dateInsert: string;
		}>;
		getOrderStatus: (orderId: string) => Promise<{
			id: string;
			status: string;
			price: number;
			dateInsert: string;
		}>;
	};
	leads: {
		createLead: (params: CreateLeadParams) => Promise<Lead>;
	};
};
