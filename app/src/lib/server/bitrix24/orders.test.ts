import { describe, it, expect, vi } from 'vitest';

vi.hoisted(() => {
	process.env.BITRIX24_MODE = 'mock';
	process.env.BITRIX24_WEBHOOK_URL =
		process.env.BITRIX24_WEBHOOK_URL || 'https://test.bitrix24.com/rest/1/xxx';
});

import { createOrdersSlice } from './orders';
import type { BitrixCallMethod } from './catalog';

describe('Orders service', () => {
	it('creates order in Bitrix24', async () => {
		const callMethod = vi.fn().mockResolvedValue({
			result: {
				order: {
					ID: '789',
					STATUS_ID: 'N',
					DATE_INSERT: '2026-03-15T10:30:00'
				}
			}
		}) as unknown as BitrixCallMethod;
		const orders = createOrdersSlice(callMethod);

		const order = await orders.createOrder({
			items: [{ productId: '123', quantity: 2, price: 299.99 }],
			address: '123 Main St',
			phone: '+1234567890',
			email: 'test@example.com'
		});

		expect(order.id).toBe('789');
		expect(callMethod).toHaveBeenCalledWith('sale.order.add', expect.any(Object));
	});

	it('gets order status from Bitrix24', async () => {
		const callMethod = vi.fn().mockResolvedValue({
			result: {
				order: {
					ID: '456',
					STATUS_ID: 'P',
					PRICE: '599.99',
					DATE_INSERT: '2026-03-15T11:00:00'
				}
			}
		}) as unknown as BitrixCallMethod;
		const orders = createOrdersSlice(callMethod);

		const status = await orders.getOrderStatus('456');

		expect(status.id).toBe('456');
		expect(status.status).toBe('P');
		expect(status.price).toBe(599.99);
		expect(callMethod).toHaveBeenCalledWith('sale.order.get', { ID: '456' });
	});
});
