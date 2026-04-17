// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Logger } from 'pino';

declare global {
	namespace App {
		interface Locals {
			requestId: string;
			log: Logger;
			bitrix: import('$lib/server/bitrix24/repository-types').BitrixRepository;
		}
		interface PageData {
			categories?: import('$lib/server/bitrix24/types').Category[];
			footerCategoryLinks?: { name: string; href: string }[];
			decorCatalogHref?: string;
			catalogCategories?: { name: string; slug: string; imageSrc: string }[];
		}
	}
}

export {};
