import { env } from '$env/dynamic/private';
import { B24Hook } from '@bitrix24/b24jssdk';
import { withBitrixSpan } from './bitrix-instrumentation';

let sdk: ReturnType<typeof B24Hook.fromWebhookUrl> | null = null;

function getSdk(): ReturnType<typeof B24Hook.fromWebhookUrl> {
	const url = (env.BITRIX24_WEBHOOK_URL ?? '').trim();
	if (!url) {
		throw new Error('BITRIX24_WEBHOOK_URL is required for Bitrix24 REST calls');
	}
	if (!sdk) {
		sdk = B24Hook.fromWebhookUrl(url);
	}
	return sdk;
}

const RATE_LIMIT_MS = parseInt(env.BITRIX24_RATE_LIMIT_MS ?? '500', 10);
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
			await sleep(delay);
			return callWithRetry(sdkFn, method, params, attempts + 1);
		} else if (err.status === 429 && attempts >= 3) {
			throw new Error('Max retries exceeded', { cause: error });
		} else if (err.status !== undefined && err.status >= 500 && attempts === 0) {
			await sleep(1000);
			return callWithRetry(sdkFn, method, params, attempts + 1);
		} else {
			throw new Error(`Bitrix24 API error: ${err.message || String(error)}`, { cause: error });
		}
	}
}

export function unwrapSdkEnvelope(raw: unknown): unknown {
	if (raw === null || typeof raw !== 'object') return raw;
	if (!('_data' in raw)) return raw;
	const data = (raw as { _data?: unknown })._data;
	if (!data || typeof data !== 'object' || !('result' in data)) return raw;
	const d = data as { result: unknown; total?: unknown };
	const out: { result: unknown; total?: number } = { result: d.result };
	if (typeof d.total === 'number' && Number.isFinite(d.total)) {
		out.total = d.total;
	}
	return out;
}

export async function callRestMethod(method: string, params: Record<string, unknown> = {}) {
	return withBitrixSpan(method, false, async () => {
		const activeSdk = getSdk();
		const raw = await callWithRetry(activeSdk.callMethod.bind(activeSdk), method, params);
		return unwrapSdkEnvelope(raw);
	});
}
