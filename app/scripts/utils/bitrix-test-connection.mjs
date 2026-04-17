#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { B24Hook } from '@bitrix24/b24jssdk';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const webhookUrl = (process.env.BITRIX24_WEBHOOK_URL ?? '').trim();
if (!webhookUrl) {
	console.error('BITRIX24_WEBHOOK_URL is not set in app/.env (do not print values)');
	process.exit(1);
}

function unwrapEnvelope(raw) {
	if (raw == null || typeof raw !== 'object') return raw;
	if (!Object.prototype.hasOwnProperty.call(raw, '_data')) return raw;
	const data = raw._data;
	if (!data || typeof data !== 'object' || !Object.prototype.hasOwnProperty.call(data, 'result')) {
		return raw;
	}
	return { result: data.result, total: data.total };
}

const sdk = B24Hook.fromWebhookUrl(webhookUrl);
const catalogIblockId = parseInt(process.env.BITRIX24_CATALOG_IBLOCK_ID ?? '14', 10) || 14;
const bitrixMode = (process.env.BITRIX24_MODE ?? '').trim().toLowerCase();

async function testConnection() {
	try {
		console.log('Testing Bitrix24 connection...');
		try {
			const host = new URL(webhookUrl).hostname;
			console.log('Incoming webhook base: loaded (hostname only):', host);
		} catch {
			console.log('Incoming webhook base: loaded (invalid URL shape — check app/.env)');
		}

		const catalogListRaw = await sdk.callMethod('catalog.catalog.list', {
			select: ['id', 'name', 'iblockId', 'productIblockId', 'lid'],
			start: 0
		});
		const catalogList = unwrapEnvelope(catalogListRaw);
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

		const productListRaw = await sdk.callMethod('catalog.product.list', {
			filter: { iblockId: catalogIblockId, active: 'Y' },
			select: ['id', 'name', 'iblockId', 'active', 'detailPicture', 'previewPicture', 'purchasingPrice'],
			order: { id: 'desc' },
			start: 0,
			limit: 1
		});
		const productList = unwrapEnvelope(productListRaw);

		console.log('Connection OK');
		const products = Array.isArray(productList.result)
			? productList.result
			: (productList.result?.products ?? []);
		console.log('Products (first page sample):', products.length);
		const p0 = products[0];
		if (p0) {
			console.log('Sample product:', p0.name ?? p0.NAME);
			const pid = p0.id ?? p0.ID;
			if (pid != null && `${pid}` !== '') {
				const n = parseInt(String(pid), 10);
				if (Number.isFinite(n)) {
					try {
						const priceRaw = await sdk.callMethod('catalog.price.list', {
							select: ['productId', 'price', 'currency', 'catalogGroupId'],
							filter: { productId: n },
							start: 0
						});
						const priceRes = unwrapEnvelope(priceRaw);
						const prices = priceRes.result?.prices ?? (Array.isArray(priceRes.result) ? priceRes.result : []);
						console.log('catalog.price.list rows for sample product:', prices.length);
						if (prices[0]) {
							const row = prices[0];
							console.log(
								'  sample price:',
								row.price,
								row.currency ?? '',
								'group',
								row.catalogGroupId ?? ''
							);
						}
					} catch (e) {
						console.log(
							'catalog.price.list: failed (check incoming webhook catalog rights):',
							e?.message ?? e
						);
					}
				}
			}
		}

		if (bitrixMode === 'production') {
			console.log(
				'BITRIX24_MODE=production: storefront uses /api/bitrix/media for catalog images unless BITRIX24_MEDIA_PROXY=0|false|no|off'
			);
		}
	} catch (error) {
		console.error('Connection failed:', error.message);
		process.exit(1);
	}
}

testConnection();
