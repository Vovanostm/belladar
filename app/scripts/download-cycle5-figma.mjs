#!/usr/bin/env node
/**
 * Downloads Figma screenshots for Cycle 5 pixelmatch comparison.
 * Uses Figma REST API (requires FIGMA_ACCESS_TOKEN).
 *
 * Output: app/test-results/cycle5/figma/{section}.png
 *
 * Usage: cd app && FIGMA_ACCESS_TOKEN=xxx node scripts/download-cycle5-figma.mjs
 *
 * Get token: Figma → Settings → Personal access tokens
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP = join(__dirname, '..');
const FIGMA_DIR = join(APP, 'test-results', 'cycle5', 'figma');

const FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';

const SECTIONS = [
	{ id: 'hero', nodeId: '1:921', figma: 'hero.png' },
	{ id: 'aboutus', nodeId: '1:691', figma: 'aboutus.png' },
	{ id: 'catalog', nodeId: '35:1617', figma: 'catalog.png' },
	{ id: 'newarrivals', nodeId: '1:717', figma: 'newarrivals.png' },
	{ id: 'newdecor', nodeId: '1:753', figma: 'newdecor.png' },
	{ id: 'portfolio', nodeId: '1:647', figma: 'portfolio.png' },
	{ id: 'contacts', nodeId: '1:798', figma: 'contacts.png' },
	{ id: 'blog', nodeId: '1:946', figma: 'blog.png' },
	{ id: 'footer', nodeId: '1:818', figma: 'footer.png' },
];

async function main() {
	const token = process.env.FIGMA_ACCESS_TOKEN;
	if (!token) {
		console.error('Error: FIGMA_ACCESS_TOKEN is required.');
		console.error('Get token: Figma → Settings → Personal access tokens');
		console.error('Usage: cd app && FIGMA_ACCESS_TOKEN=xxx node scripts/download-cycle5-figma.mjs');
		process.exit(1);
	}

	mkdirSync(FIGMA_DIR, { recursive: true });

	for (const { id, nodeId, figma } of SECTIONS) {
		const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(nodeId)}&format=png&scale=1`;
		try {
			const res = await fetch(url, { headers: { 'X-Figma-Token': token } });
			if (!res.ok) {
				console.error(`${id}: API error ${res.status}`);
				continue;
			}
			const data = await res.json();
			const imageUrl = data.images?.[nodeId];
			if (!imageUrl || typeof imageUrl !== 'string') {
				console.error(`${id}: No image URL in response`);
				continue;
			}
			const imgRes = await fetch(imageUrl);
			if (!imgRes.ok) {
				console.error(`${id}: Download failed ${imgRes.status}`);
				continue;
			}
			const buf = Buffer.from(await imgRes.arrayBuffer());
			const destPath = join(FIGMA_DIR, figma);
			writeFileSync(destPath, buf);
			console.log(`${id}: OK (${(buf.length / 1024).toFixed(1)} KB)`);
		} catch (err) {
			console.error(`${id}: ${err.message}`);
		}
		await new Promise((r) => setTimeout(r, 500));
	}

	console.log(`\nFigma screenshots saved to ${FIGMA_DIR}`);
	console.log('Run: node scripts/cycle5-pixelmatch.mjs');
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
