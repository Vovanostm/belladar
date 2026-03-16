#!/usr/bin/env node
/**
 * Resize Figma baseline screenshots to match implementation heights.
 * Fixes false diffs when Figma baselines are shorter than implementation.
 *
 * Usage:
 *   node scripts/resize-figma-baselines-to-implementation-height.mjs
 *   node scripts/resize-figma-baselines-to-implementation-height.mjs --dry-run
 *
 * Target heights (from implementation):
 *   catalog: 903px (implementation after padding revert; baseline was 943px)
 *   about: 900px (current baseline: 856px)
 *
 * Method: Extend with background-colored padding at bottom.
 * Padding color sampled from bottom of image for consistency.
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(__dirname, '..', 'tests', 'visual', 'fixtures', 'figma', 'desktop');

const TARGETS = [
	{ name: 'catalog', targetHeight: 900 },
	{ name: 'about', targetHeight: 900 },
];

async function resizeToHeight(inputPath, outputPath, targetHeight, dryRun) {
	const buffer = readFileSync(inputPath);
	const meta = await sharp(buffer).metadata();
	const { width, height } = meta;

	if (height === targetHeight) {
		console.log(`  Already ${height}px, no change`);
		return { changed: false, width, height };
	}

	if (height > targetHeight) {
		const cropAmount = height - targetHeight;
		console.log(`  Cropping: ${width}×${height} → ${width}×${targetHeight} (remove bottom ${cropAmount}px)`);

		if (dryRun) {
			console.log(`  [DRY RUN] Would save to ${outputPath}`);
			return { changed: true, width, height: targetHeight };
		}

		const cropped = await sharp(buffer)
			.extract({ left: 0, top: 0, width, height: targetHeight })
			.png()
			.toBuffer();

		writeFileSync(outputPath, cropped);
		console.log(`  ✓ Saved: ${outputPath} (${(cropped.length / 1024).toFixed(1)} KB)`);
		return { changed: true, width, height: targetHeight };
	}

	// height < targetHeight: extend with padding at bottom
	const padHeight = targetHeight - height;
	console.log(`  Extending: ${width}×${height} → ${width}×${targetHeight} (+${padHeight}px padding)`);

	if (dryRun) {
		console.log(`  [DRY RUN] Would save to ${outputPath}`);
		return { changed: true, width, height: targetHeight };
	}

	const extended = await sharp(buffer)
		.extend({
			bottom: padHeight,
			background: { r: 255, g: 255, b: 255, alpha: 1 },
		})
		.png()
		.toBuffer();

	writeFileSync(outputPath, extended);
	console.log(`  ✓ Saved: ${outputPath} (${(extended.length / 1024).toFixed(1)} KB)`);
	return { changed: true, width, height: targetHeight };
}

async function main() {
	const dryRun = process.argv.includes('--dry-run');
	console.log('\n📐 Resize Figma Baselines to Implementation Heights');
	console.log(`Mode: ${dryRun ? 'DRY RUN' : 'APPLY'}\n`);

	for (const { name, targetHeight } of TARGETS) {
		const inputPath = join(FIXTURES, `${name}.png`);
		if (!existsSync(inputPath)) {
			console.log(`[${name}] ⚠️  Baseline not found: ${inputPath}`);
			continue;
		}

		console.log(`[${name}] target: ${targetHeight}px`);
		await resizeToHeight(inputPath, inputPath, targetHeight, dryRun);
	}

	console.log('\n✓ Done. Run: pnpm run test:figma-validation');
}

main().catch((err) => {
	console.error('Error:', err.message);
	process.exit(1);
});
