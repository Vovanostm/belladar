import { Buffer } from 'node:buffer';
import { error } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { isBitrixMediaProxyEnabled } from '$lib/server/bitrix24/bitrix-public-url';
import { MAX_CATALOG_FILE_BYTES } from '$lib/server/bitrix24/media';
import type { RequestHandler } from './$types';

const FIELD_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/;
const TOKEN_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/;

function mediaProxyEnabled(): boolean {
	return isBitrixMediaProxyEnabled({
		BITRIX24_MODE: env.BITRIX24_MODE,
		BITRIX24_MEDIA_PROXY: env.BITRIX24_MEDIA_PROXY
	});
}

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!mediaProxyEnabled()) {
		error(404, 'Not found');
	}
	const productId = url.searchParams.get('productId')?.trim() ?? '';
	const fileId = url.searchParams.get('fileId')?.trim() ?? '';
	const fieldName = url.searchParams.get('fieldName')?.trim() || 'detailPicture';
	if (!TOKEN_RE.test(productId) || !TOKEN_RE.test(fileId) || !FIELD_RE.test(fieldName)) {
		error(400, 'Bad request');
	}
	const res = await locals.bitrix.media.downloadCatalogProductFile({
		productId,
		fileId,
		fieldName
	});
	if (!res) {
		error(404, 'Not found');
	}
	if (res.body.byteLength > MAX_CATALOG_FILE_BYTES) {
		error(413, 'Payload too large');
	}
	return new Response(Buffer.from(res.body), {
		headers: {
			'Content-Type': res.contentType,
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
