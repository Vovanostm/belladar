#!/usr/bin/env node
import 'dotenv/config';
import { B24Hook } from '@bitrix24/b24jssdk';

const webhookUrl = process.env.BITRIX24_WEBHOOK_URL;
if (!webhookUrl) {
	console.error('❌ BITRIX24_WEBHOOK_URL is not set');
	process.exit(1);
}

const sdk = B24Hook.fromWebhookUrl(webhookUrl);

async function testConnection() {
	try {
		console.log('Testing Bitrix24 connection...');
		console.log('Webhook URL:', webhookUrl.substring(0, 40) + '...');

		const response = await sdk.callMethod('catalog.product.list', {
			filter: { iblockId: 14 },
			select: ['id', 'name', 'iblockId'],
			start: 0,
			limit: 1
		});

		console.log('✅ Connection successful!');
		console.log('Products found:', response.result?.products?.length || 0);
		if (response.result?.products?.[0]) {
			console.log('Sample product:', response.result.products[0].name);
		}
	} catch (error) {
		console.error('❌ Connection failed:', error.message);
		process.exit(1);
	}
}

testConnection();
