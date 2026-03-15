import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as orders from '$lib/server/bitrix24/orders';
import { randomUUID } from 'node:crypto';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { items, address, phone, email } = await request.json();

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
