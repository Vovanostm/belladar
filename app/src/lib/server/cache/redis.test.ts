import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getCached } from './redis';

const mockGet = vi.hoisted(() => vi.fn());
const mockSetex = vi.hoisted(() => vi.fn());
const mockDel = vi.hoisted(() => vi.fn());
const mockKeys = vi.hoisted(() => vi.fn());
const mockOn = vi.hoisted(() => vi.fn());

vi.mock('ioredis', () => ({
	default: class MockRedis {
		get = mockGet;
		setex = mockSetex;
		del = mockDel;
		keys = mockKeys;
		on = mockOn;
	}
}));

describe('Redis cache', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('returns cached value if available', async () => {
		mockGet.mockResolvedValue(JSON.stringify({ id: 1 }));

		const result = await getCached('test:key', async () => ({ id: 2 }));

		expect(result).toEqual({ id: 1 });
		expect(mockGet).toHaveBeenCalledWith('test:key');
	});

	it('fetches and caches on miss', async () => {
		mockGet.mockResolvedValue(null);
		mockSetex.mockResolvedValue('OK');

		const fetcher = vi.fn().mockResolvedValue({ id: 2 });
		const result = await getCached('test:key', fetcher, 900);

		expect(result).toEqual({ id: 2 });
		expect(fetcher).toHaveBeenCalled();
		expect(mockSetex).toHaveBeenCalledWith('test:key', 900, JSON.stringify({ id: 2 }));
	});

	it('falls back to fetcher if Redis unavailable', async () => {
		mockGet.mockRejectedValue(new Error('Redis down'));

		const fetcher = vi.fn().mockResolvedValue({ id: 3 });
		const result = await getCached('test:key', fetcher);

		expect(result).toEqual({ id: 3 });
	});
});
