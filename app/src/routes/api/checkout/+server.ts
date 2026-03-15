import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as orders from '$lib/server/bitrix24/orders';
import { randomUUID } from 'node:crypto';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { items, address, phone, email } = await request.json();

		if (!Array.isArray(items) || items.length === 0) {
			return json({ error: 'Items array is required' }, { status: 400 });
		}

		if (!address || typeof address !== 'string') {
			return json({ error: 'Address is required' }, { status: 400 });
		}

		if (!phone || typeof phone !== 'string') {
			return json({ error: 'Phone is required' }, { status: 400 });
		}

		for (const item of items) {
			if (!item.productId || !item.quantity || !item.price) {
				return json(
					{ error: 'Each item must have productId, quantity, and price' },
					{ status: 400 }
				);
			}
		}

		const bitrixOrder = await orders.createOrder({
			items,
			address,
			phone,
			email
		});

		return json({
			success: true,
			orderId: randomUUID(),
			bitrixOrderId: bitrixOrder.id,
			status: bitrixOrder.statusId
		});
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		console.error('Checkout failed:', error);
		return json({ error: message }, { status: 500 });
	}
};
