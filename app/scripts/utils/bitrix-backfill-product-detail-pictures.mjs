#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const webhookUrl = (process.env.BITRIX24_WEBHOOK_URL ?? '').trim();
const catalogIblockId = parseInt(process.env.BITRIX24_CATALOG_IBLOCK_ID ?? '14', 10) || 14;
const rateMs = parseInt(process.env.BITRIX24_RATE_LIMIT_MS ?? '500', 10) || 500;

const TINY_PNG_B64 =
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGfKQIZXwAAAABJRU5ErkJggg==';

function usage() {
	console.error(`Usage: node scripts/utils/bitrix-backfill-product-detail-pictures.mjs [options]
  Copies previewPicture bytes into detailPicture when detail is missing (storefront uses detail first).
  Options:
    --dry-run          Log actions only
    --placeholder      If no preview, set detailPicture to a 1×1 PNG (last resort)
    --limit=N          Max products to update (default 500)
    --sleep-ms=N       Delay between REST calls (default ${rateMs})
Requires BITRIX24_WEBHOOK_URL in app/.env. Does not print secrets.`);
}

function parseArgs() {
	const out = { dryRun: false, placeholder: false, limit: 500, sleepMs: rateMs };
	for (const a of process.argv.slice(2)) {
		if (a === '--') continue;
		if (a === '--dry-run') out.dryRun = true;
		else if (a === '--placeholder') out.placeholder = true;
		else if (a.startsWith('--limit=')) out.limit = Math.max(1, parseInt(a.slice(8), 10) || 500);
		else if (a.startsWith('--sleep-ms=')) out.sleepMs = Math.max(0, parseInt(a.slice(11), 10) || rateMs);
		else if (a === '-h' || a === '--help') {
			usage();
			process.exit(0);
		} else {
			console.error('Unknown arg:', a);
			usage();
			process.exit(1);
		}
	}
	return out;
}

function methodUrl(method) {
	if (!webhookUrl) throw new Error('BITRIX24_WEBHOOK_URL is required');
	const base = webhookUrl.endsWith('/') ? webhookUrl : `${webhookUrl}/`;
	return `${base}${method}.json`;
}

async function sleep(ms) {
	return new Promise((r) => setTimeout(r, ms));
}

let lastCall = 0;
async function gate(ms) {
	const now = Date.now();
	const d = now - lastCall;
	if (d < ms) await sleep(ms - d);
	lastCall = Date.now();
}

async function postJson(method, payload) {
	await gate(rateMs);
	const res = await fetch(methodUrl(method), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify(payload)
	});
	const text = await res.text();
	let j;
	try {
		j = JSON.parse(text);
	} catch {
		throw new Error(`Non-JSON from ${method}: ${text.slice(0, 200)}`);
	}
	if (j.error || j.ERROR) {
		const msg = j.error_description ?? j.error_description ?? j.error ?? j.ERROR;
		throw new Error(String(msg));
	}
	return j;
}

function picId(pic) {
	if (pic == null || typeof pic !== 'object') return null;
	const id = pic.id ?? pic.ID ?? pic.fileId ?? pic.FILE_ID;
	if (id === undefined || id === null || `${id}` === '') return null;
	return String(id);
}

function hasDetail(row) {
	return picId(row.detailPicture ?? row.DETAIL_PICTURE) != null;
}

function previewId(row) {
	return picId(row.previewPicture ?? row.PREVIEW_PICTURE);
}

function productId(row) {
	const id = row.id ?? row.ID;
	return id != null ? String(id) : null;
}

function extForBuffer(buf) {
	if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
	if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
	if (buf.length >= 6 && buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return 'gif';
	return 'bin';
}

async function downloadFile(productIdStr, fileIdStr, fieldName) {
	await gate(rateMs);
	const pid = parseInt(productIdStr, 10);
	const fid = parseInt(fileIdStr, 10);
	if (!Number.isFinite(pid) || !Number.isFinite(fid)) return null;
	const res = await fetch(methodUrl('catalog.product.download'), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: '*/*' },
		body: JSON.stringify({
			fields: { productId: pid, fileId: fid, fieldName }
		})
	});
	const buf = new Uint8Array(await res.arrayBuffer());
	if (!buf.byteLength) return null;
	const ct = (res.headers.get('content-type') ?? '').toLowerCase();
	const looksJson = ct.includes('application/json') || buf[0] === 0x7b;
	if (looksJson) {
		try {
			const j = JSON.parse(new TextDecoder().decode(buf));
			if (j.error || j.ERROR) return null;
			const r = j.result;
			if (typeof r === 'string' && r.length) return Buffer.from(r, 'base64');
			if (r && typeof r === 'object') {
				const b64 = r.FILE_DATA ?? r.fileData ?? r.file;
				if (typeof b64 === 'string' && b64.length) return Buffer.from(b64, 'base64');
			}
		} catch {
			return null;
		}
		return null;
	}
	if (!res.ok) return null;
	return Buffer.from(buf);
}

async function updateDetailPicture(pidStr, filename, buffer, dryRun) {
	const b64 = buffer.toString('base64');
	if (dryRun) {
		console.log(`[dry-run] would update product ${pidStr} detailPicture (${filename}, ${buffer.length} bytes)`);
		return true;
	}
	const id = parseInt(pidStr, 10);
	await postJson('catalog.product.update', {
		id,
		fields: {
			detailPicture: {
				fileData: [filename, b64]
			}
		}
	});
	return true;
}

async function listPage(start, limit) {
	const j = await postJson('catalog.product.list', {
		select: ['id', 'iblockId', 'name', 'detailPicture', 'previewPicture', 'active'],
		filter: { iblockId: catalogIblockId, active: 'Y' },
		order: { id: 'asc' },
		start,
		limit
	});
	const raw = j.result;
	if (Array.isArray(raw)) return raw;
	if (raw && typeof raw === 'object' && Array.isArray(raw.products)) return raw.products;
	return [];
}

async function main() {
	const opts = parseArgs();
	if (!webhookUrl) {
		console.error('BITRIX24_WEBHOOK_URL is not set in app/.env');
		process.exit(1);
	}
	try {
		const host = new URL(webhookUrl).hostname;
		console.log('Target host (masked path):', host);
	} catch {
		console.log('Webhook URL shape invalid');
		process.exit(1);
	}

	let start = 0;
	const pageSize = 50;
	let updated = 0;
	let skipped = 0;
	let failed = 0;
	let processed = 0;

	while (processed < opts.limit) {
		const batch = await listPage(start, pageSize);
		if (!batch.length) break;
		for (const row of batch) {
			if (processed >= opts.limit) break;
			processed++;
			const pid = productId(row);
			if (!pid) {
				skipped++;
				continue;
			}
			if (hasDetail(row)) {
				skipped++;
				continue;
			}
			const prev = previewId(row);
			let buf = null;
			let fname = `product-${pid}-detail.png`;
			if (prev) {
				try {
					buf = await downloadFile(pid, prev, 'previewPicture');
				} catch (e) {
					console.error(`download failed product ${pid}:`, e?.message ?? e);
				}
				if (buf && buf.length) {
					fname = `product-${pid}-detail.${extForBuffer(buf)}`;
				}
			}
			if (!buf && opts.placeholder) {
				buf = Buffer.from(TINY_PNG_B64, 'base64');
				fname = `product-${pid}-placeholder.png`;
			}
			if (!buf) {
				skipped++;
				continue;
			}
			try {
				await updateDetailPicture(pid, fname, buf, opts.dryRun);
				updated++;
				console.log(`${opts.dryRun ? '[dry-run] ' : ''}OK product ${pid} ← ${fname}`);
			} catch (e) {
				failed++;
				console.error(`update failed product ${pid}:`, e?.message ?? e);
			}
			await sleep(opts.sleepMs);
		}
		if (batch.length < pageSize) break;
		start += pageSize;
	}

	console.log('Done. updated:', updated, 'skipped:', skipped, 'failed:', failed, 'scanned:', processed);
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
