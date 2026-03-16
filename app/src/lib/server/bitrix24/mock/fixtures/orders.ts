export const mockOrderIdCounter = { current: 1000 };

export function generateMockOrderResponse(orderId: string) {
	return {
		result: {
			order: {
				ID: orderId,
				STATUS_ID: 'N',
				DATE_INSERT: new Date().toISOString(),
				PRICE: '0'
			}
		}
	};
}

export function generateOrderStatusResponse(orderId: string) {
	const statuses = ['N', 'P', 'S', 'D'];
	const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

	return {
		result: {
			order: {
				ID: orderId,
				STATUS_ID: randomStatus,
				PRICE: String(Math.random() * 50000 + 10000),
				DATE_INSERT: new Date(Date.now() - Math.random() * 7 * 86400000).toISOString()
			}
		}
	};
}
