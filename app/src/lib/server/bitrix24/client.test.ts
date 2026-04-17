import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
	process.env.BITRIX24_MODE = 'mock';
	process.env.BITRIX24_WEBHOOK_URL =
		process.env.BITRIX24_WEBHOOK_URL || 'https://test.bitrix24.com/rest/1/xxx';
});

import { callWithRetry, unwrapSdkEnvelope, callRestMethod } from './client';

const mockCallMethod = vi.fn();

vi.mock('@bitrix24/b24jssdk', () => ({
	B24Hook: {
		fromWebhookUrl: () => ({ callMethod: mockCallMethod })
	}
}));

vi.mock('./bitrix-instrumentation', () => ({
	withBitrixSpan: (_method: string, _isBatch: boolean, fn: () => unknown) => fn()
}));

describe('unwrapSdkEnvelope', () => {
	it('extracts result from _data.result structure', () => {
		const envelope = { _data: { result: { id: 1, name: 'test' } } };
		const result = unwrapSdkEnvelope(envelope);
		expect(result).toEqual({ result: { id: 1, name: 'test' } });
	});

	it('includes total when _data.total is a finite number', () => {
		const envelope = { _data: { result: [{ id: '1' }], total: 42 } };
		const result = unwrapSdkEnvelope(envelope);
		expect(result).toEqual({ result: [{ id: '1' }], total: 42 });
	});

	it('extracts primitive values from _data.result', () => {
		const envelope = { _data: { result: 'success' } };
		const result = unwrapSdkEnvelope(envelope);
		expect(result).toEqual({ result: 'success' });
	});

	it('passes through when no _data property', () => {
		const raw = { result: [{ id: 1 }] };
		const result = unwrapSdkEnvelope(raw);
		expect(result).toBe(raw);
	});

	it('passes through null values', () => {
		const result = unwrapSdkEnvelope(null);
		expect(result).toBe(null);
	});

	it('passes through non-object values', () => {
		expect(unwrapSdkEnvelope('string')).toBe('string');
		expect(unwrapSdkEnvelope(123)).toBe(123);
		expect(unwrapSdkEnvelope(true)).toBe(true);
	});

	it('passes through when _data is not an object', () => {
		const envelope = { _data: 'invalid' };
		const result = unwrapSdkEnvelope(envelope);
		expect(result).toBe(envelope);
	});

	it('passes through when _data has no result property', () => {
		const envelope = { _data: { other: 'data' } };
		const result = unwrapSdkEnvelope(envelope);
		expect(result).toBe(envelope);
	});
});

describe('callRestMethod', () => {
	beforeEach(() => {
		mockCallMethod.mockReset();
	});

	it('returns unwrapped result from SDK envelope', async () => {
		mockCallMethod.mockResolvedValue({
			_data: { result: [{ id: 1, name: 'Product 1' }] }
		});

		const result = await callRestMethod('catalog.product.list', { select: ['ID', 'NAME'] });

		expect(mockCallMethod).toHaveBeenCalledWith('catalog.product.list', { select: ['ID', 'NAME'] });
		expect(result).toEqual({ result: [{ id: 1, name: 'Product 1' }] });
	});

	it('returns unwrapped primitive result from SDK envelope', async () => {
		mockCallMethod.mockResolvedValue({
			_data: { result: 'success' }
		});

		const result = await callRestMethod('catalog.product.delete', { id: 123 });

		expect(result).toEqual({ result: 'success' });
	});

	it('passes through non-envelope responses unchanged', async () => {
		mockCallMethod.mockResolvedValue({
			result: [{ id: 1 }]
		});

		const result = await callRestMethod('catalog.product.list');

		expect(result).toEqual({ result: [{ id: 1 }] });
	});
});

describe('missing webhook URL', () => {
	it('throws error when BITRIX24_WEBHOOK_URL is empty', async () => {
		// Mock env module to return empty webhook URL
		vi.doMock('$env/dynamic/private', () => ({
			env: { BITRIX24_WEBHOOK_URL: '' }
		}));

		vi.resetModules();

		// Import fresh module with empty URL
		// @ts-expect-error Vite virtual query not in TS module resolution
		const { callRestMethod: freshCallRestMethod } = await import('./client?empty');

		await expect(freshCallRestMethod('catalog.product.list')).rejects.toThrow(
			'BITRIX24_WEBHOOK_URL is required for Bitrix24 REST calls'
		);
	});

	it('throws error when BITRIX24_WEBHOOK_URL is undefined', async () => {
		// Mock env module to return undefined webhook URL
		vi.doMock('$env/dynamic/private', () => ({
			env: {}
		}));

		vi.resetModules();

		// Import fresh module with undefined URL
		// @ts-expect-error Vite virtual query not in TS module resolution
		const { callRestMethod: freshCallRestMethod } = await import('./client?undefined');

		await expect(freshCallRestMethod('catalog.product.list')).rejects.toThrow(
			'BITRIX24_WEBHOOK_URL is required for Bitrix24 REST calls'
		);
	});
});

describe('Bitrix24 client', () => {
	it('returns result on successful call', async () => {
		const mockCall = vi.fn().mockResolvedValue({ result: [{ id: 1 }] });

		const result = await callWithRetry(mockCall, 'catalog.product.list', {});

		expect(result).toEqual({ result: [{ id: 1 }] });
	});

	it('retries once on 5xx server error', async () => {
		const mockCall = vi
			.fn()
			.mockRejectedValueOnce({ status: 500 })
			.mockResolvedValue({ result: [] });

		const result = await callWithRetry(mockCall, 'catalog.product.list', {});

		expect(mockCall).toHaveBeenCalledTimes(2);
		expect(result).toEqual({ result: [] });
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
