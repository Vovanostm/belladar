import { describe, it, expect, vi } from 'vitest';
import { callWithRetry } from './client';

vi.mock('@bitrix24/b24jssdk', () => ({
	B24Hook: {
		fromWebhookUrl: () => ({ callMethod: vi.fn() })
	}
}));

describe('Bitrix24 client', () => {
	it('returns result on successful call', async () => {
		const mockCall = vi.fn().mockResolvedValue({ result: [{ id: 1 }] });

		const result = await callWithRetry(mockCall, 'catalog.product.list', {});

		expect(result).toEqual({ result: [{ id: 1 }] });
	});

	it('retries on 429 rate limit', async () => {
		const mockCall = vi
			.fn()
			.mockRejectedValueOnce({ status: 429 })
			.mockResolvedValue({ result: [] });

		const result = await callWithRetry(mockCall, 'catalog.product.list', {});

		expect(mockCall).toHaveBeenCalledTimes(2);
		expect(result).toEqual({ result: [] });
	});

	it('throws after max retries', async () => {
		const mockCall = vi.fn().mockRejectedValue({ status: 429 });

		await expect(callWithRetry(mockCall, 'test', {})).rejects.toThrow('Max retries exceeded');
	}, 10000);
});
