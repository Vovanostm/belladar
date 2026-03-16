#!/usr/bin/env node
/**
 * Downloads Figma screenshots for visual test fixtures.
 *
 * Modes:
 * 1. MCP URLs: Read URLs from figma-mcp-urls.json (populated by agent from MCP get_screenshot)
 *    Usage: node scripts/download-figma-via-mcp.mjs --urls figma-mcp-urls.json
 * 2. REST API: Use Figma REST API (requires FIGMA_ACCESS_TOKEN)
 *    Usage: FIGMA_ACCESS_TOKEN=xxx node scripts/download-figma-via-mcp.mjs
 *
 * Format: PNG, Scale: 2
 * Fixtures: app/tests/visual/fixtures/figma/{desktop|mobile}/
 */

import { mkdirSync, writeFileSync, existsSync, cpSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const FIXTURES = join(ROOT, 'app', 'tests', 'visual', 'fixtures', 'figma');
const BACKUP_DIR = join(ROOT, 'app', 'tests', 'visual', 'fixtures', 'figma-backup-mcp');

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

async function fetchFromFigmaApi() {
	const token = process.env.FIGMA_ACCESS_TOKEN;
	if (!token) return null;

	const images = {};
	
	// Request one node at a time to avoid timeout
	for (const node of NODES) {
		const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(node.nodeId)}&format=png&scale=2`;
		
		console.log(`Requesting ${node.nodeId} (${node.path})...`);
		
		const res = await fetch(url, {
			headers: { 'X-Figma-Token': token },
		});

		if (!res.ok) {
			const text = await res.text();
			console.error(`Figma API error ${res.status} for ${node.nodeId}:`, text);
			continue;
		}

		const data = await res.json();
		if (data.err) {
			console.error(`Figma API error for ${node.nodeId}:`, data.err);
			continue;
		}

		if (data.images && data.images[node.nodeId]) {
			images[node.nodeId] = data.images[node.nodeId];
			console.log(`✓ Got URL for ${node.nodeId}`);
		}
		
		// Wait 1 second between requests to avoid rate limiting
		await new Promise(resolve => setTimeout(resolve, 1000));
	}

	return images;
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
	const args = process.argv.slice(2);
	const urlsFile = args.find((a) => a.startsWith('--urls='))?.split('=')[1] ?? args[args.indexOf('--urls') + 1];

	let images = {};

	if (urlsFile && existsSync(urlsFile)) {
		const data = JSON.parse(readFileSync(urlsFile, 'utf8'));
		images = data.images ?? data;
		console.log(`Using URLs from ${urlsFile}`);
	}

	if (Object.keys(images).length === 0) {
		images = await fetchFromFigmaApi();
		if (!images || Object.keys(images).length === 0) {
			console.error('Error: No image URLs available.');
			console.error('Options:');
			console.error('  1. Provide --urls=figma-mcp-urls.json with URLs from MCP get_screenshot');
			console.error('  2. Set FIGMA_ACCESS_TOKEN for Figma REST API');
			console.error('     Get token: Figma → Settings → Personal access tokens');
			process.exit(1);
		}
		console.log('Using Figma REST API');
	}

	backupFixtures();
	mkdirSync(join(FIXTURES, 'desktop'), { recursive: true });
	mkdirSync(join(FIXTURES, 'mobile'), { recursive: true });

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
		console.log(`${d.dest}: ${d.width}x${d.height} (${(d.size / 1024).toFixed(1)} KB)`);
	}
	console.log('\n--- Download log ---');
	for (const e of log) {
		const msg =
			e.status === 'ok'
				? `OK ${e.dest} (${e.bytes} bytes)`
				: `${e.status}: ${e.dest} - ${e.reason}`;
		console.log(msg);
	}

	return { log, dimensions, downloaded, total: NODES.length };
}

main()
	.then((result) => {
		if (result && result.downloaded < result.total) {
			process.exit(1);
		}
	})
	.catch((e) => {
		console.error(e);
		process.exit(1);
	});
