#!/usr/bin/env node
/**
 * Downloads real Figma screenshots for pixel-perfect visual comparison.
 * Uses Figma REST API (requires FIGMA_ACCESS_TOKEN).
 *
 * Backup: app/tests/visual/fixtures/figma-backup-real/
 * Output: app/tests/visual/fixtures/figma/{desktop|mobile}/
 *
 * Usage: cd app && FIGMA_ACCESS_TOKEN=xxx node scripts/download-figma-real-screenshots.mjs
 *
 * Get token: Figma → Settings → Personal access tokens
 */

import { mkdirSync, writeFileSync, existsSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const FIXTURES = join(ROOT, 'app', 'tests', 'visual', 'fixtures', 'figma');
const BACKUP_DIR = join(ROOT, 'app', 'tests', 'visual', 'fixtures', 'figma-backup-real');

const FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';

const NODES = [
	{ nodeId: '1:646', path: 'desktop/homepage-full.png' },
	{ nodeId: '1:1153', path: 'desktop/brands-page.png' },
	{ nodeId: '1:1371', path: 'desktop/brand-detail-page.png' },
	{ nodeId: '1:1616', path: 'desktop/catalog-page.png' },
	{ nodeId: '1:1839', path: 'desktop/product-detail-page.png' },
	{ nodeId: '1:4124', path: 'mobile/homepage-full.png' },
	{ nodeId: '1:5658', path: 'mobile/mobile-menu.png' },
	{ nodeId: '1:4396', path: 'mobile/brands-page.png' },
	{ nodeId: '1:4566', path: 'mobile/brand-detail-page.png' },
	{ nodeId: '1:4770', path: 'mobile/catalog-page.png' },
	{ nodeId: '1:4941', path: 'mobile/product-detail-page.png' },
];

function getPngDimensions(buf) {
	if (buf.length < 29) return null;
	const w = buf.readUInt32BE(16);
	const h = buf.readUInt32BE(20);
	return { width: w, height: h };
}

function backupFixtures() {
	if (existsSync(join(FIXTURES, 'desktop')) || existsSync(join(FIXTURES, 'mobile'))) {
		mkdirSync(BACKUP_DIR, { recursive: true });
		if (existsSync(join(FIXTURES, 'desktop'))) {
			mkdirSync(join(BACKUP_DIR, 'desktop'), { recursive: true });
			cpSync(join(FIXTURES, 'desktop'), join(BACKUP_DIR, 'desktop'), { recursive: true });
		}
		if (existsSync(join(FIXTURES, 'mobile'))) {
			mkdirSync(join(BACKUP_DIR, 'mobile'), { recursive: true });
			cpSync(join(FIXTURES, 'mobile'), join(BACKUP_DIR, 'mobile'), { recursive: true });
		}
		console.log(`Backup created: ${BACKUP_DIR}`);
	}
}

async function main() {
	const token = process.env.FIGMA_ACCESS_TOKEN;
	if (!token) {
		console.error('Error: FIGMA_ACCESS_TOKEN is required.');
		console.error('Get a token from: Figma → Settings → Personal access tokens');
		console.error('Usage: cd app && FIGMA_ACCESS_TOKEN=xxx node scripts/download-figma-real-screenshots.mjs');
		process.exit(1);
	}

	backupFixtures();
	mkdirSync(join(FIXTURES, 'desktop'), { recursive: true });
	mkdirSync(join(FIXTURES, 'mobile'), { recursive: true });

	const images = {};
	for (const node of NODES) {
		const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(node.nodeId)}&format=png&scale=2`;
		console.log(`Requesting ${node.nodeId} (${node.path})...`);
		const res = await fetch(url, { headers: { 'X-Figma-Token': token } });
		if (!res.ok) {
			console.error(`Figma API error ${res.status} for ${node.nodeId}:`, await res.text());
			continue;
		}
		const data = await res.json();
		if (data.err) {
			console.error(`Figma API error for ${node.nodeId}:`, data.err);
			continue;
		}
		if (data.images && data.images[node.nodeId]) {
			images[node.nodeId] = data.images[node.nodeId];
			console.log(`  ✓ Got URL`);
		}
		await new Promise((r) => setTimeout(r, 500));
	}

	const log = [];
	const dimensions = [];
	let downloaded = 0;

	for (const { nodeId, path: dest } of NODES) {
		const imageUrl = images[nodeId];
		if (!imageUrl || typeof imageUrl !== 'string') {
			log.push({ status: 'skip', nodeId, dest, reason: 'No URL' });
			continue;
		}
		try {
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
		} catch (err) {
			log.push({ status: 'fail', nodeId, dest, reason: String(err.message) });
		}
	}

	console.log(`\nDownloaded: ${downloaded}/${NODES.length} screenshots to ${FIXTURES}`);
	console.log('\n--- Dimension report ---');
	for (const d of dimensions) {
		console.log(`  ${d.dest}: ${d.width}x${d.height} (${(d.size / 1024).toFixed(1)} KB)`);
	}
	console.log('\n--- Download log ---');
	for (const e of log) {
		const msg = e.status === 'ok' ? `OK ${e.dest} (${e.bytes} bytes)` : `${e.status}: ${e.dest} - ${e.reason}`;
		console.log(`  ${msg}`);
	}

	if (downloaded < NODES.length) process.exit(1);
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
