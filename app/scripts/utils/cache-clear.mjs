#!/usr/bin/env node
import 'dotenv/config';
import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
	console.error('❌ REDIS_URL is not set');
	process.exit(1);
}

const redis = new Redis(redisUrl);

async function clearCache() {
	try {
		console.log('Clearing Redis cache...');

		const keys = await redis.keys('*');
		if (keys.length > 0) {
			await redis.del(...keys);
			console.log(`✅ Cleared ${keys.length} cache keys`);
		} else {
			console.log('ℹ️  Cache is already empty');
		}
	} catch (error) {
		console.error('❌ Failed to clear cache:', error.message);
		process.exit(1);
	} finally {
		await redis.quit().catch(() => {});
	}
}

clearCache();
