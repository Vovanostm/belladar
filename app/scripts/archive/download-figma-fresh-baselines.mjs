#!/usr/bin/env node
/**
 * Download fresh Figma baselines for Hero, Catalog, About sections.
 * Saves to tests/visual/fixtures/figma/desktop/{hero,catalog,about}.png
 *
 * Uses Figma REST API (requires token). For MCP-only workflow, use
 * Figma MCP get_screenshot in Cursor and manually save displayed images.
 *
 * Usage:
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/download-figma-fresh-baselines.mjs
 *   FIGMA_TOKEN=xxx node scripts/download-figma-fresh-baselines.mjs
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const FIXTURES = join(ROOT, 'tests', 'visual', 'fixtures', 'figma', 'desktop');

const FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';
const TOKEN = process.env.FIGMA_ACCESS_TOKEN || process.env.FIGMA_TOKEN;

const SECTIONS = [
	{ name: 'hero', nodeId: '1:921', expectedSize: '1440×805' },
	{ name: 'catalog', nodeId: '35:1617', expectedSize: '~1440×818' },
	{ name: 'about', nodeId: '1:691', expectedSize: '1402×833' },
];

async function fetchImageUrl(nodeId) {
	const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(nodeId)}&format=png&scale=1`;
	const res = await fetch(url, {
		headers: { 'X-Figma-Token': TOKEN },
	});
	if (!res.ok) {
		throw new Error(`Figma API ${res.status}: ${await res.text()}`);
	}
	const data = await res.json();
	if (data.err) throw new Error(data.err);
	const imageUrl = data.images?.[nodeId];
	if (!imageUrl) throw new Error(`No image URL for ${nodeId}`);
	return imageUrl;
}

async function downloadImage(url) {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Download failed: ${res.status}`);
	return Buffer.from(await res.arrayBuffer());
}

function getImageDimensions(buffer) {
	try {
		const img = PNG.sync.read(buffer);
		return { width: img.width, height: img.height };
	} catch {
		return null;
	}
}

async function main() {
	if (!TOKEN) {
		console.error('❌ FIGMA_ACCESS_TOKEN or FIGMA_TOKEN required');
		console.error('   Get token: Figma → Settings → Personal access tokens');
		process.exit(1);
	}

	mkdirSync(FIXTURES, { recursive: true });
	console.log('Downloading fresh Figma baselines...\n');

	for (const { name, nodeId, expectedSize } of SECTIONS) {
		try {
			console.log(`  ${name} (${nodeId})...`);
			const imageUrl = await fetchImageUrl(nodeId);
			const buffer = await downloadImage(imageUrl);
			const outPath = join(FIXTURES, `${name}.png`);
			writeFileSync(outPath, buffer);
			const dims = await getImageDimensions(buffer);
			const dimStr = dims ? `${dims.width}×${dims.height}` : 'unknown';
			const match = expectedSize && dims ? ` (expected ${expectedSize})` : '';
			console.log(`    ✓ ${outPath} (${dimStr}${match})`);
		} catch (err) {
			console.error(`    ✗ ${err.message}`);
		}
	}

	console.log('\nDone.');
}

main();
