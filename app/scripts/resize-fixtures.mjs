#!/usr/bin/env node
/**
 * Resizes Figma fixtures to match app capture dimensions.
 * Run from app/: node scripts/resize-fixtures.mjs
 * Or: pnpm run figma:resize-fixtures
 *
 * Use when Figma exports at scale=2 (2880px desktop, 804px mobile) but app
 * captures at 1440px desktop, 750px mobile. Creates backup before resizing.
 *
 * Target dimensions from app capture (test:extract).
 * Resize: scale to target width, then crop/extend to target height (top-aligned).
 */

import sharp from 'sharp';
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(__dirname, '..', 'tests', 'visual', 'fixtures', 'figma');
const BACKUP_DIR = join(__dirname, '..', 'tests', 'visual', 'fixtures', 'figma-backup-before-resize');

/** Target dimensions: { width, height } from app capture (test:extract). */
const TARGETS = {
	'desktop/brands-page.png': { width: 1440, height: 875 },
	'desktop/brand-detail-page.png': { width: 1440, height: 1274 },
	'desktop/catalog-page.png': { width: 1440, height: 1406 },
	'desktop/product-detail-page.png': { width: 1440, height: 1536 },
	'mobile/brands-page.png': { width: 750, height: 1738 },
	'mobile/brand-detail-page.png': { width: 750, height: 2186 },
	'mobile/catalog-page.png': { width: 750, height: 2776 },
	'mobile/product-detail-page.png': { width: 750, height: 2564 },
	'mobile/mobile-menu.png': { width: 638, height: 1334 },
};

function backupFile(relPath) {
	const filePath = join(FIXTURES, relPath);
	if (!existsSync(filePath)) return false;
	const destDir = join(BACKUP_DIR, dirname(relPath));
	mkdirSync(destDir, { recursive: true });
	copyFileSync(filePath, join(BACKUP_DIR, relPath));
	return true;
}

async function resizeOne(relPath, target) {
	const filePath = join(FIXTURES, relPath);
	if (!existsSync(filePath)) {
		console.warn(`Skip ${relPath}: not found`);
		return;
	}

	const img = sharp(readFileSync(filePath));
	const meta = await img.metadata();
	const { width: w, height: h } = meta;
	const { width: tw, height: th } = target;

	if (w === tw && h === th) {
		console.log(`${relPath}: already ${tw}×${th} (no change)`);
		return;
	}

	// Compute resized height (scale by width ratio)
	const rh = Math.round(h * (tw / w));

	let result;
	if (rh >= th) {
		// Crop from top to target height
		result = await img
			.resize({ width: tw })
			.extract({ left: 0, top: 0, width: tw, height: th })
			.png()
			.toBuffer();
	} else {
		// Height too short: extend with white background
		result = await img
			.resize({ width: tw })
			.extend({
				bottom: th - rh,
				background: { r: 255, g: 255, b: 255, alpha: 1 },
			})
			.png()
			.toBuffer();
	}

	writeFileSync(filePath, result);
	console.log(`${relPath}: ${w}×${h} → ${tw}×${th}`);
}

async function main() {
	console.log('Resize fixtures to match app capture dimensions');
	console.log(`Source: ${FIXTURES}`);
	console.log(`Backup: ${BACKUP_DIR}\n`);

	// Backup all before resizing
	let backedUp = 0;
	for (const relPath of Object.keys(TARGETS)) {
		if (backupFile(relPath)) backedUp++;
	}
	if (backedUp > 0) console.log(`Backed up ${backedUp} files to ${BACKUP_DIR}\n`);

	for (const [relPath, target] of Object.entries(TARGETS)) {
		await resizeOne(relPath, target);
	}
	console.log('\nDone.');
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
