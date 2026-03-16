import Redis from 'ioredis';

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
		console.error('Redis error:', err.message);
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
		console.error(`Redis GET error for key ${key}:`, error);
	}

	const data = await fetcher();

	try {
		await redis.setex(key, ttlSeconds, JSON.stringify(data));
	} catch (error) {
		console.error(`Redis SET error for key ${key}:`, error);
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
				console.log(`Deleted ${keys.length} keys matching ${pattern}`);
			}
		} else {
			await redis.del(pattern);
			console.log(`Deleted key: ${pattern}`);
		}
	} catch (error) {
		console.error(`Redis invalidation error for ${pattern}:`, error);
	}
}

export { redis };
