#!/usr/bin/env node
/**
 * Downloads Figma screenshots via REST API and saves to fixtures/figma/.
 * Requires: FIGMA_ACCESS_TOKEN env var (from Figma Settings → Personal access tokens)
 *
 * Usage: FIGMA_ACCESS_TOKEN=xxx node app/scripts/download-figma-fixtures.mjs
 * Or:   cd app && FIGMA_ACCESS_TOKEN=xxx node scripts/download-figma-fixtures.mjs
 */

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const FIXTURES = join(ROOT, 'app', 'tests', 'visual', 'fixtures', 'figma');

const FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';

const NODES = [
	{ nodeId: '1:646', dest: 'desktop/homepage-full.png' },
	{ nodeId: '1:1153', dest: 'desktop/brands-page.png' },
	{ nodeId: '1:1371', dest: 'desktop/brand-detail-page.png' },
	{ nodeId: '1:1616', dest: 'desktop/catalog-page.png' },
	{ nodeId: '1:1839', dest: 'desktop/product-detail-page.png' },
	{ nodeId: '1:4124', dest: 'mobile/homepage-full.png' },
	{ nodeId: '1:5658', dest: 'mobile/mobile-menu.png' },
	{ nodeId: '1:4396', dest: 'mobile/brands-page.png' },
	{ nodeId: '1:4566', dest: 'mobile/brand-detail-page.png' },
	{ nodeId: '1:4770', dest: 'mobile/catalog-page.png' },
	{ nodeId: '1:4941', dest: 'mobile/product-detail-page.png' },
];

function getPngDimensions(buf) {
	// PNG signature + IHDR chunk: 8 + 4 + 4 + 13 = 29 bytes
	if (buf.length < 29) return null;
	const w = buf.readUInt32BE(16);
	const h = buf.readUInt32BE(20);
	return { width: w, height: h };
}

async function main() {
	const token = process.env.FIGMA_ACCESS_TOKEN;
	if (!token) {
		console.error('Error: FIGMA_ACCESS_TOKEN is required.');
		console.error('Get a token from: Figma → Settings → Personal access tokens');
		console.error('Usage: FIGMA_ACCESS_TOKEN=xxx node scripts/download-figma-fixtures.mjs');
		process.exit(1);
	}

	mkdirSync(join(FIXTURES, 'desktop'), { recursive: true });
	mkdirSync(join(FIXTURES, 'mobile'), { recursive: true });

	// Figma API: ids use comma separation, format png, scale 2 for high-res
	const ids = NODES.map((n) => n.nodeId).join(',');
	const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(ids)}&format=png&scale=2`;

	const res = await fetch(url, {
		headers: { 'X-Figma-Token': token },
	});

	if (!res.ok) {
		const text = await res.text();
		console.error(`Figma API error ${res.status}:`, text);
		process.exit(1);
	}

	const data = await res.json();
	const images = data.images ?? {};
	const err = data.err;
	if (err) {
		console.error('Figma API returned error:', err);
		process.exit(1);
	}

	const log = [];
	const dimensions = [];
	let downloaded = 0;

	for (const { nodeId, dest } of NODES) {
		const imageUrl = images[nodeId];
		if (!imageUrl) {
			log.push({ status: 'skip', nodeId, dest, reason: 'No URL from Figma API' });
			continue;
		}

		const imgRes = await fetch(imageUrl);
		if (!imgRes.ok) {
			log.push({ status: 'fail', nodeId, dest, reason: `HTTP ${imgRes.status}` });
			continue;
		}

		const buf = Buffer.from(await imgRes.arrayBuffer());
		const outPath = join(FIXTURES, dest);
		writeFileSync(outPath, buf);

		const dims = getPngDimensions(buf);
		if (dims) dimensions.push({ dest, ...dims, size: buf.length });
		log.push({ status: 'ok', nodeId, dest, bytes: buf.length });
		downloaded++;
	}

	console.log(`\nDownloaded: ${downloaded}/${NODES.length} screenshots to ${FIXTURES}`);
	console.log('\n--- Dimension report ---');
	for (const d of dimensions) {
		console.log(`${d.dest}: ${d.width}x${d.height} (${(d.size / 1024).toFixed(1)} KB)`);
	}
	console.log('\n--- Download log ---');
	for (const e of log) {
		const msg = e.status === 'ok' ? `OK ${e.dest} (${e.bytes} bytes)` : `${e.status}: ${e.dest} - ${e.reason}`;
		console.log(msg);
	}
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
