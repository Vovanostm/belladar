#!/usr/bin/env node
import 'dotenv/config';
import { B24Hook } from '@bitrix24/b24jssdk';

const webhookUrl = process.env.BITRIX24_WEBHOOK_URL;
if (!webhookUrl) {
	console.error('BITRIX24_WEBHOOK_URL is not set');
	process.exit(1);
}

const sdk = B24Hook.fromWebhookUrl(webhookUrl);
const catalogIblockId = parseInt(process.env.BITRIX24_CATALOG_IBLOCK_ID ?? '14', 10) || 14;

async function testConnection() {
	try {
		console.log('Testing Bitrix24 connection...');
		console.log('Webhook URL:', webhookUrl.substring(0, 40) + '...');

		const catalogList = await sdk.callMethod('catalog.catalog.list', {
			select: ['id', 'name', 'iblockId', 'productIblockId', 'lid'],
			start: 0
		});
		const catalogs = catalogList.result?.catalogs ?? [];
		console.log('Trade catalogs count:', catalogs.length);
		for (const c of catalogs) {
			const name = c.name ?? '';
			const iblockId = c.iblockId ?? c.iblock_id;
			const productIblockId = c.productIblockId ?? c.product_iblock_id;
			console.log(
				`  catalog id=${c.id} name="${name}" iblockId=${iblockId} productIblockId=${productIblockId}`
			);
		}

		const response = await sdk.callMethod('catalog.product.list', {
			filter: { iblockId: catalogIblockId, active: 'Y' },
			select: ['id', 'name', 'iblockId', 'active'],
			order: { sort: 'desc' },
			start: 0,
			limit: 1
		});

		console.log('Connection OK');
		const products = Array.isArray(response.result)
			? response.result
			: (response.result?.products ?? []);
		console.log('Products (first page sample):', products.length);
		if (products[0]) {
			console.log('Sample product:', products[0].name ?? products[0].NAME);
		}
	} catch (error) {
		console.error('Connection failed:', error.message);
		process.exit(1);
	}
}

testConnection();
