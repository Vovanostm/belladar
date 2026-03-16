#!/usr/bin/env node
/**
 * Generate Figma Baselines for Visual Regression Tests
 * 
 * Downloads Figma screenshots and prepares them as Playwright baselines.
 * Handles DPR scaling and file placement.
 * 
 * Usage:
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/generate-figma-baselines.mjs
 * 
 * Output:
 *   tests/visual-regression/figma-pixel-perfect.spec.ts-snapshots/
 *     ├── hero-desktop-Desktop-Chrome-linux.png
 *     ├── hero-mobile-iPhone-SE-webkit.png
 *     └── ...
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const FIGMA_FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';
const FIGMA_ACCESS_TOKEN = process.env.FIGMA_ACCESS_TOKEN;

if (!FIGMA_ACCESS_TOKEN) {
	console.error('❌ FIGMA_ACCESS_TOKEN environment variable is required');
	process.exit(1);
}

const SECTIONS = [
	{ name: 'hero', nodeId: '1:921' },
	{ name: 'about', nodeId: '1:691' },
	{ name: 'catalog', nodeId: '35:1617' },
	{ name: 'portfolio', nodeId: '1:647' },
	{ name: 'contacts', nodeId: '1:798' },
	{ name: 'blog', nodeId: '1:946' },
];

const VIEWPORTS = [
	{ 
		label: 'desktop', 
		width: 1440, 
		dpr: 1,
		// Playwright snapshot naming convention
		snapshotSuffix: 'Desktop-Chrome-linux',
	},
	{ 
		label: 'mobile', 
		width: 375, 
		dpr: 2,
		snapshotSuffix: 'iPhone-SE-webkit',
	},
];

const SNAPSHOTS_DIR = path.join(
	__dirname,
	'../tests/visual-regression',
	'figma-pixel-perfect.spec.ts-snapshots'
);

/**
 * Fetch image URLs from Figma API
 */
async function fetchImageUrls(nodeIds) {
	const url = `https://api.figma.com/v1/images/${FIGMA_FILE_KEY}?ids=${nodeIds.join(',')}&format=png&scale=2`;

	const response = await fetch(url, {
		headers: {
			'X-Figma-Token': FIGMA_ACCESS_TOKEN,
		},
	});

	if (!response.ok) {
		throw new Error(`Figma API error: ${response.status} ${response.statusText}`);
	}

	const data = await response.json();
	return data.images;
}

/**
 * Download and process image
 */
async function downloadAndResize(url, section, viewport) {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`Failed to download image: ${response.status}`);
	}

	const buffer = Buffer.from(await response.arrayBuffer());
	const img = sharp(buffer);
	const metadata = await img.metadata();

	console.log(`  Original: ${metadata.width}×${metadata.height}`);

	// Resize to match Playwright viewport with DPR
	const targetWidth = viewport.width * viewport.dpr;
	const targetHeight = Math.round((metadata.height / metadata.width) * targetWidth);

	const resized = await img
		.resize(targetWidth, targetHeight, {
			fit: 'fill',
			kernel: 'lanczos3', // High-quality resampling
		})
		.png()
		.toBuffer();

	console.log(`  Resized:  ${targetWidth}×${targetHeight}`);

	// Save with Playwright naming convention
	const filename = `${section.name}-${viewport.label}-${viewport.snapshotSuffix}.png`;
	const outputPath = path.join(SNAPSHOTS_DIR, filename);
	
	await fs.promises.writeFile(outputPath, resized);
	console.log(`  ✅ Saved: ${filename}`);

	return { filename, width: targetWidth, height: targetHeight };
}

/**
 * Main execution
 */
async function main() {
	console.log('🚀 Generating Figma Baselines...\n');

	// Create snapshots directory
	await fs.promises.mkdir(SNAPSHOTS_DIR, { recursive: true });

	for (const viewport of VIEWPORTS) {
		console.log(`\n${'='.repeat(60)}`);
		console.log(`📐 Processing ${viewport.label.toUpperCase()} viewport (${viewport.width}px @ ${viewport.dpr}x DPR)`);
		console.log('='.repeat(60));

		// Fetch all image URLs for this viewport
		const nodeIds = SECTIONS.map((s) => s.nodeId.replace(':', '-'));
		console.log(`\n📡 Fetching image URLs from Figma...`);
		const imageUrls = await fetchImageUrls(nodeIds);

		for (const section of SECTIONS) {
			const figmaNodeId = section.nodeId.replace(':', '-');
			const imageUrl = imageUrls[figmaNodeId];

			if (!imageUrl) {
				console.log(`\n⚠️ [${section.name.toUpperCase()}] No image URL (skipped)`);
				continue;
			}

			console.log(`\n[${section.name.toUpperCase()}]`);
			await downloadAndResize(imageUrl, section, viewport);
		}
	}

	console.log('\n\n✅ Baseline generation complete!');
	console.log(`📁 Baselines saved to: ${SNAPSHOTS_DIR}`);
	console.log('\nNext steps:');
	console.log('1. Review baselines visually');
	console.log('2. Run tests: pnpm exec playwright test tests/visual-regression/figma-pixel-perfect.spec.ts');
	console.log('3. Check diffs if tests fail');
}

main().catch((err) => {
	console.error('\n❌ Error:', err.message);
	process.exit(1);
});
