import Redis from 'ioredis';
import { logger } from '$lib/server/logger';

const cacheLog = logger.child({ component: 'redis' });

const redisUrl = process.env.REDIS_URL;

const redis = redisUrl
	? new Redis(redisUrl, {
			maxRetriesPerRequest: 3,
			retryStrategy(times) {
				const delay = Math.min(times * 50, 2000);
				return delay;
			}
		})
	: null;

if (redis) {
	redis.on('error', (err) => {
		cacheLog.error({ err }, 'connection_error');
	});
}

export async function getCached<T>(
	key: string,
	fetcher: () => Promise<T>,
	ttlSeconds = 900
): Promise<T> {
	if (!redis) {
		return fetcher();
	}

	try {
		const cached = await redis.get(key);
		if (cached) {
			return JSON.parse(cached) as T;
		}
	} catch (error) {
		cacheLog.error({ err: error, key }, 'get_error');
	}

	const data = await fetcher();

	try {
		await redis.setex(key, ttlSeconds, JSON.stringify(data));
	} catch (error) {
		cacheLog.error({ err: error, key }, 'set_error');
	}

	return data;
}

export async function invalidate(pattern: string): Promise<void> {
	if (!redis) {
		return;
	}

	try {
		if (pattern.endsWith('*')) {
			const keys = await redis.keys(pattern);
			if (keys.length > 0) {
				await redis.del(...keys);
				cacheLog.info({ keyCount: keys.length, pattern }, 'keys_deleted');
			}
		} else {
			await redis.del(pattern);
			cacheLog.info({ pattern }, 'key_deleted');
		}
	} catch (error) {
		cacheLog.error({ err: error, pattern }, 'invalidation_error');
	}
}

export { redis };
