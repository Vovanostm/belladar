#!/usr/bin/env node
/**
 * Cycle 5 — Pixelmatch image diff analysis.
 * Compares Figma screenshots with implementation screenshots.
 *
 * Prerequisites:
 * 1. Figma screenshots: Run with FIGMA_ACCESS_TOKEN to download, or place in test-results/cycle5/figma/
 * 2. Impl screenshots: From Cycle 3 at test-results/cycle3/
 *
 * Usage:
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/cycle5-pixelmatch.mjs
 *   # Or with existing figma screenshots:
 *   node scripts/cycle5-pixelmatch.mjs
 */

import { mkdirSync, writeFileSync, readFileSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP = join(__dirname, '..');
const CYCLE5 = join(APP, 'test-results', 'cycle5');
const FIGMA_DIR = join(CYCLE5, 'figma');
const IMPL_DIR = join(APP, 'test-results', 'cycle3');
const DIFF_DIR = join(CYCLE5, 'diffs');
const REPORT_PATH = join(APP, '..', '_audit-reports', 'cycle5-pixelmatch-results.json');

const FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';

const SECTIONS = [
	{ id: 'hero', nodeId: '1:921', figma: 'hero.png', impl: 'hero-1440px.png' },
	{ id: 'aboutus', nodeId: '1:691', figma: 'aboutus.png', impl: 'aboutus-1440px.png' },
	{ id: 'catalog', nodeId: '35:1617', figma: 'catalog.png', impl: 'catalog-1440px.png' },
	{ id: 'newarrivals', nodeId: '1:717', figma: 'newarrivals.png', impl: 'newarrivals-1440px.png' },
	{ id: 'newdecor', nodeId: '1:753', figma: 'newdecor.png', impl: 'newdecor-1440px.png' },
	{ id: 'portfolio', nodeId: '1:647', figma: 'portfolio.png', impl: 'portfolio-1440px.png' },
	{ id: 'contacts', nodeId: '1:798', figma: 'contacts.png', impl: 'contacts-1440px.png' },
	{ id: 'blog', nodeId: '1:946', figma: 'blog.png', impl: 'blog-1440px.png' },
	{ id: 'footer', nodeId: '1:818', figma: 'footer.png', impl: 'footer-1440px.png' },
];

async function downloadFigmaImage(nodeId, destPath) {
	const token = process.env.FIGMA_ACCESS_TOKEN;
	if (!token) return false;

	const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(nodeId)}&format=png&scale=1`;
	const res = await fetch(url, { headers: { 'X-Figma-Token': token } });
	if (!res.ok) return false;

	const data = await res.json();
	const imageUrl = data.images?.[nodeId];
	if (!imageUrl || typeof imageUrl !== 'string') return false;

	const imgRes = await fetch(imageUrl);
	if (!imgRes.ok) return false;

	const buf = Buffer.from(await imgRes.arrayBuffer());
	writeFileSync(destPath, buf);
	return true;
}

function loadPng(path) {
	const buf = readFileSync(path);
	return PNG.sync.read(buf);
}

function resizeToMatch(img, targetWidth, targetHeight) {
	const resized = new PNG({ width: targetWidth, height: targetHeight });
	for (let y = 0; y < targetHeight; y++) {
		for (let x = 0; x < targetWidth; x++) {
			const srcX = Math.floor((x / targetWidth) * img.width);
			const srcY = Math.floor((y / targetHeight) * img.height);
			const idx = (srcY * img.width + srcX) << 2;
			const dstIdx = (y * targetWidth + x) << 2;
			resized.data[dstIdx] = img.data[idx];
			resized.data[dstIdx + 1] = img.data[idx + 1];
			resized.data[dstIdx + 2] = img.data[idx + 2];
			resized.data[dstIdx + 3] = img.data[idx + 3];
		}
	}
	return resized;
}

function compareImages(figmaPath, implPath, diffPath, threshold = 0.1) {
	if (!existsSync(figmaPath) || !existsSync(implPath)) {
		return { error: 'Missing image', diffPixels: 0, totalPixels: 0, percentDiff: 0 };
	}

	let figma = loadPng(figmaPath);
	let impl = loadPng(implPath);

	const width = figma.width;
	const height = figma.height;

	if (impl.width !== width || impl.height !== height) {
		impl = resizeToMatch(impl, width, height);
	}

	const diff = new PNG({ width, height });
	const numDiffPixels = pixelmatch(
		figma.data,
		impl.data,
		diff.data,
		width,
		height,
		{ threshold }
	);

	const totalPixels = width * height;
	const percentDiff = (numDiffPixels / totalPixels) * 100;

	mkdirSync(dirname(diffPath), { recursive: true });
	writeFileSync(diffPath, PNG.sync.write(diff));

	return { diffPixels: numDiffPixels, totalPixels, percentDiff };
}

async function main() {
	mkdirSync(FIGMA_DIR, { recursive: true });
	mkdirSync(DIFF_DIR, { recursive: true });

	const selfTest = process.argv.includes('--self-test');

	const token = process.env.FIGMA_ACCESS_TOKEN;
	if (selfTest) {
		console.log('Self-test mode: copying impl screenshots to figma/ for pipeline verification');
		for (const { id, figma, impl } of SECTIONS) {
			const src = join(IMPL_DIR, impl);
			const dest = join(FIGMA_DIR, figma);
			if (existsSync(src)) {
				copyFileSync(src, dest);
				console.log(`  ${id}: copied`);
			}
		}
	} else if (token) {
		console.log('Downloading Figma screenshots...');
		for (const { id, nodeId, figma } of SECTIONS) {
			const dest = join(FIGMA_DIR, figma);
			const ok = await downloadFigmaImage(nodeId, dest);
			console.log(`  ${id}: ${ok ? 'OK' : 'FAIL'}`);
			await new Promise((r) => setTimeout(r, 500));
		}
	} else {
		console.log('FIGMA_ACCESS_TOKEN not set. Using existing figma screenshots if present.');
	}

	const results = [];
	for (const { id, figma, impl } of SECTIONS) {
		const figmaPath = join(FIGMA_DIR, figma);
		const implPath = join(IMPL_DIR, impl);
		const diffPath = join(DIFF_DIR, `diff-${id}.png`);

		const r = compareImages(figmaPath, implPath, diffPath);
		const status = r.error ? 'SKIP' : r.percentDiff < 2 ? 'PASS' : r.percentDiff < 5 ? 'REVIEW' : 'FAIL';
		results.push({ section: id, ...r, status });
		if (!r.error) {
			console.log(`${id}: ${r.percentDiff.toFixed(2)}% diff (${status})`);
		} else {
			console.log(`${id}: ${r.error}`);
		}
	}

	writeFileSync(REPORT_PATH, JSON.stringify({ results, timestamp: new Date().toISOString() }, null, 2));
	console.log(`\nResults written to ${REPORT_PATH}`);
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
