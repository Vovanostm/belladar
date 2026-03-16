import { B24Hook } from '@bitrix24/b24jssdk';
import { callMockMethod } from './mock/mock-client';

const MODE = process.env.BITRIX24_MODE || 'production';

const webhookUrl = process.env.BITRIX24_WEBHOOK_URL ?? '';
if (MODE === 'production' && !webhookUrl) {
	throw new Error('BITRIX24_WEBHOOK_URL is required in production mode');
}

const sdk = MODE === 'production' ? B24Hook.fromWebhookUrl(webhookUrl) : null;

const RATE_LIMIT_MS = parseInt(process.env.BITRIX24_RATE_LIMIT_MS || '500', 10);
let lastCallTime = 0;

async function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function rateLimitedCall<T>(fn: () => Promise<T>): Promise<T> {
	const now = Date.now();
	const timeSinceLastCall = now - lastCallTime;

	if (timeSinceLastCall < RATE_LIMIT_MS) {
		await sleep(RATE_LIMIT_MS - timeSinceLastCall);
	}

	lastCallTime = Date.now();
	return fn();
}

export async function callWithRetry<T>(
	sdkFn: (method: string, params: object) => Promise<T>,
	method: string,
	params: object,
	attempts = 0
): Promise<T> {
	try {
		return await rateLimitedCall(() => sdkFn(method, params));
	} catch (error: unknown) {
		const err = error as { status?: number; message?: string };
		if (err.status === 429 && attempts < 3) {
			const delay = Math.min(1000 * 2 ** attempts, 10000);
			console.warn(`Rate limit hit, retrying in ${delay}ms...`);
			await sleep(delay);
			return callWithRetry(sdkFn, method, params, attempts + 1);
		} else if (err.status === 429 && attempts >= 3) {
			throw new Error('Max retries exceeded', { cause: error });
		} else if (err.status !== undefined && err.status >= 500 && attempts === 0) {
			console.warn('Bitrix24 server error, retrying once...');
			await sleep(1000);
			return callWithRetry(sdkFn, method, params, attempts + 1);
		} else {
			throw new Error(`Bitrix24 API error: ${err.message || String(error)}`, { cause: error });
		}
	}
}

export async function callMethod(method: string, params: Record<string, unknown> = {}) {
	if (MODE === 'mock') {
		console.log(`[MOCK] Bitrix24 API call: ${method}`, params);
		return callMockMethod(method, params);
	}

	return callWithRetry(sdk!.callMethod.bind(sdk), method, params);
}

export { sdk };
export const isMockMode = MODE === 'mock';

export { getBrands, getBrandBySlug, getProductsByBrand } from './brands';
export { getBlogPosts, getBlogPostBySlug } from './blog';
