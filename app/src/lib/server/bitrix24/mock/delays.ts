const MOCK_DELAYS: Record<string, number> = {
	'catalog.product.list': 150,
	'catalog.product.get': 80,
	'catalog.product.download': 40,
	'catalog.section.list': 100,
	'sale.order.add': 200,
	'sale.order.get': 120
};

export async function simulateDelay(method: string): Promise<void> {
	const baseDelay = MOCK_DELAYS[method] || 100;
	const delay = baseDelay * (0.7 + Math.random() * 0.6);
	await new Promise((resolve) => setTimeout(resolve, delay));
}
