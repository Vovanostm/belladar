import { Buffer } from 'node:buffer';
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

export function createMediaSlice(callMethod: BitrixCallMethod) {
	return {
		async downloadCatalogProductFile(params: {
			productId: string;
			fileId: string;
			fieldName?: string;
		}): Promise<CatalogFileDownload | null> {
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
