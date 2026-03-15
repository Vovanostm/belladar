import { timingSafeEqual } from 'crypto';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as cache from '$lib/server/cache/redis';
import { CACHE_KEYS } from '$lib/server/cache/keys';

interface WebhookEvent {
	event: string;
	data: {
		ID?: string;
		[key: string]: unknown;
	};
	timestamp: string;
}

export const POST: RequestHandler = async ({ request }) => {
	// Verify webhook secret (timing-safe comparison)
	const secret = request.headers.get('X-Webhook-Secret');
	const expected = process.env.BITRIX24_WEBHOOK_SECRET ?? '';
	if (
		!secret ||
		secret.length !== expected.length ||
		!timingSafeEqual(Buffer.from(secret, 'utf8'), Buffer.from(expected, 'utf8'))
	) {
		console.error('Invalid webhook secret');
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	// Parse webhook payload
	let event: WebhookEvent;
	try {
		event = (await request.json()) as WebhookEvent;
	} catch {
		return json({ error: 'Invalid JSON' }, { status: 400 });
	}

	if (!event?.event || typeof event.event !== 'string') {
		return json({ error: 'Invalid payload' }, { status: 400 });
	}

	console.log('Webhook received:', event);

	try {
		await handleWebhookEvent(event);
		return json({ success: true });
	} catch (error: unknown) {
		console.error('Webhook handler error:', error);
		return json({ error: 'Internal error' }, { status: 500 });
	}
};

async function handleWebhookEvent(event: WebhookEvent): Promise<void> {
	const { event: eventType, data } = event;

	// Product events
	if (eventType.startsWith('CATALOG.PRODUCT')) {
		await cache.invalidate(CACHE_KEYS.products.allLists());
		if (data.ID) {
			await cache.invalidate(CACHE_KEYS.products.detail(String(data.ID)));
		}
		console.log(`Cache invalidated for product ${data.ID ?? 'all'}`);
	}

	// Category events
	if (eventType.startsWith('CATALOG.SECTION')) {
		await cache.invalidate(CACHE_KEYS.categories.all());
		console.log('Cache invalidated for categories');
	}
}
