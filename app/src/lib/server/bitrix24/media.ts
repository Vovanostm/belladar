import { Buffer } from 'node:buffer';
import { env } from '$env/dynamic/private';
import type { BitrixCallMethod } from './catalog';

export const MAX_CATALOG_FILE_BYTES = 12 * 1024 * 1024;

export type CatalogFileDownload = {
	body: Uint8Array;
	contentType: string;
};

function parseDownloadResult(raw: unknown): CatalogFileDownload | null {
	if (raw == null) return null;
	if (typeof raw === 'string') {
		if (!raw.length) return null;
		try {
			const buf = Buffer.from(raw, 'base64');
			if (buf.length > MAX_CATALOG_FILE_BYTES) return null;
			return { body: new Uint8Array(buf), contentType: 'application/octet-stream' };
		} catch {
			return null;
		}
	}
	if (typeof raw === 'object' && raw !== null) {
		const r = raw as Record<string, unknown>;
		const b64 = r.FILE_DATA ?? r.fileData ?? r.file;
		if (typeof b64 === 'string' && b64.length) {
			try {
				const buf = Buffer.from(b64, 'base64');
				if (buf.length > MAX_CATALOG_FILE_BYTES) return null;
				const ct = String(r.CONTENT_TYPE ?? r.contentType ?? 'application/octet-stream')
					.split(';')[0]
					.trim();
				return { body: new Uint8Array(buf), contentType: ct };
			} catch {
				return null;
			}
		}
	}
	return null;
}

function coerceIdForBitrix(id: string): number | string {
	const n = parseInt(id, 10);
	return Number.isFinite(n) ? n : id;
}

const RATE_LIMIT_MS = parseInt(env.BITRIX24_RATE_LIMIT_MS ?? '500', 10);
let lastWebhookPost = 0;

async function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function gateWebhookPost(): Promise<void> {
	const now = Date.now();
	const elapsed = now - lastWebhookPost;
	if (elapsed < RATE_LIMIT_MS) {
		await sleep(RATE_LIMIT_MS - elapsed);
	}
	lastWebhookPost = Date.now();
}

function incomingWebhookMethodUrl(method: string): string {
	const base = (env.BITRIX24_WEBHOOK_URL ?? '').trim();
	if (!base) {
		throw new Error('BITRIX24_WEBHOOK_URL is required for catalog.product.download');
	}
	const root = base.endsWith('/') ? base : `${base}/`;
	const name = method.endsWith('.json') ? method : `${method}.json`;
	return `${root}${name}`;
}

async function downloadCatalogProductViaIncomingWebhook(params: {
	productId: string;
	fileId: string;
	fieldName?: string;
}): Promise<CatalogFileDownload | null> {
	const fields = {
		productId: coerceIdForBitrix(params.productId),
		fileId: coerceIdForBitrix(params.fileId),
		fieldName: params.fieldName ?? 'detailPicture'
	};
	const url = incomingWebhookMethodUrl('catalog.product.download');
	let lastError: unknown;
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			await gateWebhookPost();
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: '*/*' },
				body: JSON.stringify({ fields })
			});
			if (res.status === 429 && attempt < 2) {
				await sleep(1000 * 2 ** attempt);
				continue;
			}
			if (res.status >= 500 && res.status < 600 && attempt < 2) {
				await sleep(1000);
				continue;
			}
			const buf = new Uint8Array(await res.arrayBuffer());
			if (!buf.byteLength) return null;
			const ctHeader = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
			const looksJson = ctHeader.includes('application/json') || buf[0] === 0x7b;
			if (looksJson) {
				try {
					const text = new TextDecoder().decode(buf);
					const j = JSON.parse(text) as Record<string, unknown>;
					if (j.error != null || j.ERROR != null) return null;
					const payload = j.result !== undefined ? j.result : j;
					return parseDownloadResult(payload);
				} catch {
					return null;
				}
			}
			if (!res.ok) return null;
			if (buf.byteLength > MAX_CATALOG_FILE_BYTES) return null;
			const contentType = ctHeader && !ctHeader.includes('octet-stream') ? ctHeader : 'image/jpeg';
			return { body: buf, contentType };
		} catch (e) {
			lastError = e;
			if (attempt < 2) await sleep(500);
		}
	}
	throw new Error(`Bitrix catalog.product.download failed: ${String(lastError)}`, {
		cause: lastError
	});
}

export function createMediaSlice(
	callMethod: BitrixCallMethod,
	opts?: { preferWebhookFetch?: boolean }
) {
	const preferWebhookFetch = opts?.preferWebhookFetch === true;
	return {
		async downloadCatalogProductFile(params: {
			productId: string;
			fileId: string;
			fieldName?: string;
		}): Promise<CatalogFileDownload | null> {
			if (preferWebhookFetch) {
				try {
					return await downloadCatalogProductViaIncomingWebhook(params);
				} catch {
					return null;
				}
			}
			const raw = await callMethod('catalog.product.download', {
				fields: {
					productId: coerceIdForBitrix(params.productId),
					fileId: coerceIdForBitrix(params.fileId),
					fieldName: params.fieldName ?? 'detailPicture'
				}
			});
			const envelope = raw as { result?: unknown };
			const result =
				envelope && typeof envelope === 'object' && 'result' in envelope ? envelope.result : raw;
			return parseDownloadResult(result);
		}
	};
}
