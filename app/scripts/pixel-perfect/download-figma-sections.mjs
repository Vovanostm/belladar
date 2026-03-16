#!/usr/bin/env node
/**
 * Downloads Figma section screenshots via MCP and crops to content bounds.
 * 
 * Usage:
 *   node scripts/download-figma-sections.mjs                    # All sections
 *   node scripts/download-figma-sections.mjs --sections=hero    # Single section
 *   node scripts/download-figma-sections.mjs --dry-run          # Test without saving
 * 
 * Requires: Figma MCP server (plugin-figma-figma) available
 */

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const FIXTURES = join(ROOT, 'app', 'tests', 'visual', 'fixtures', 'figma');

const FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';

// Section node mapping from component-tree.json
const SECTIONS = [
	{ name: 'hero', nodeId: '1:921', description: 'Hero section with promo and CTAs', autoCrop: true },
	{ name: 'catalog', nodeId: '35:1617', description: 'Category grid section', autoCrop: false },
	{ name: 'about', nodeId: '1:691', description: 'About section with steps', autoCrop: false },
	{ name: 'portfolio', nodeId: '1:647', description: 'Portfolio projects section', autoCrop: false },
	{ name: 'footer', nodeId: '1:818', description: 'Footer with navigation', autoCrop: true },
	{ name: 'blog', nodeId: '1:946', description: 'Blog articles section', autoCrop: false },
	{ name: 'contacts', nodeId: '1:798', description: 'Contact information section', autoCrop: false },
	{ name: 'header', nodeId: '1:940', description: 'Header navigation', autoCrop: true },
	{ name: 'decor', nodeId: '1:753', description: 'Decor products section', autoCrop: false },
];

const VIEWPORTS = [
	{ name: 'desktop', width: 1440 },
	{ name: 'mobile', width: 375 },
];

/**
 * Detects Figma UI chrome (dark gray sidebars/toolbars) and returns frame bounds.
 * 
 * Strategy: Remove ONLY dark UI chrome (RGB < 50), preserve light design padding.
 * Uses 80% threshold - column must be MOSTLY dark to be considered UI chrome.
 * 
 * Preserves designer's intentional whitespace and frame padding.
 */
function detectContentBounds(img) {
	const uiChromeThreshold = 50; // Figma UI is very dark (RGB < 50)
	const chromeDetectionRatio = 0.8; // 80% dark pixels = UI chrome
	const sampleInterval = 10; // Sample every 10 pixels for performance

	// Find left boundary
	let leftBoundary = 0;
	for (let x = 0; x < img.width; x++) {
		let darkPixels = 0;
		let totalPixels = 0;

		for (let y = 0; y < Math.min(1000, img.height); y += sampleInterval) {
			const idx = (y * img.width + x) * 4;
			const r = img.data[idx];
			const g = img.data[idx + 1];
			const b = img.data[idx + 2];

			totalPixels++;
			if (r < uiChromeThreshold && g < uiChromeThreshold && b < uiChromeThreshold) {
				darkPixels++;
			}
		}

		// Only crop if column is MOSTLY dark (Figma UI), not just some dark pixels
		if (darkPixels / totalPixels < chromeDetectionRatio) {
			leftBoundary = x;
			break;
		}
	}

	// Find right boundary
	let rightBoundary = img.width;
	for (let x = img.width - 1; x >= 0; x--) {
		let darkPixels = 0;
		let totalPixels = 0;

		for (let y = 0; y < Math.min(1000, img.height); y += sampleInterval) {
			const idx = (y * img.width + x) * 4;
			const r = img.data[idx];
			const g = img.data[idx + 1];
			const b = img.data[idx + 2];

			totalPixels++;
			if (r < uiChromeThreshold && g < uiChromeThreshold && b < uiChromeThreshold) {
				darkPixels++;
			}
		}

		if (darkPixels / totalPixels < chromeDetectionRatio) {
			rightBoundary = x + 1;
			break;
		}
	}

	// Find top boundary
	let topBoundary = 0;
	for (let y = 0; y < img.height; y++) {
		let darkPixels = 0;
		let totalPixels = 0;

		for (let x = leftBoundary; x < rightBoundary; x += sampleInterval) {
			const idx = (y * img.width + x) * 4;
			const r = img.data[idx];
			const g = img.data[idx + 1];
			const b = img.data[idx + 2];

			totalPixels++;
			if (r < uiChromeThreshold && g < uiChromeThreshold && b < uiChromeThreshold) {
				darkPixels++;
			}
		}

		if (darkPixels / totalPixels < chromeDetectionRatio) {
			topBoundary = y;
			break;
		}
	}

	// Find bottom boundary
	let bottomBoundary = img.height;
	for (let y = img.height - 1; y >= 0; y--) {
		let darkPixels = 0;
		let totalPixels = 0;

		for (let x = leftBoundary; x < rightBoundary; x += sampleInterval) {
			const idx = (y * img.width + x) * 4;
			const r = img.data[idx];
			const g = img.data[idx + 1];
			const b = img.data[idx + 2];

			totalPixels++;
			if (r < uiChromeThreshold && g < uiChromeThreshold && b < uiChromeThreshold) {
				darkPixels++;
			}
		}

		if (darkPixels / totalPixels < chromeDetectionRatio) {
			bottomBoundary = y + 1;
			break;
		}
	}

	return {
		left: leftBoundary,
		right: rightBoundary,
		top: topBoundary,
		bottom: bottomBoundary,
		width: rightBoundary - leftBoundary,
		height: bottomBoundary - topBoundary,
	};
}

/**
 * Fetches Figma screenshot via REST API.
 * Returns Buffer or null on error.
 */
async function fetchFigmaScreenshot(nodeId) {
	const token = process.env.FIGMA_ACCESS_TOKEN;
	if (!token) {
		console.error('❌ FIGMA_ACCESS_TOKEN required');
		console.error('Get token: Figma → Settings → Personal access tokens');
		return null;
	}

	try {
		// Step 1: Get image URL from Figma API
		const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(nodeId)}&format=png&scale=2`;
		console.log(`  Requesting image URL for ${nodeId}...`);

		const res = await fetch(url, {
			headers: { 'X-Figma-Token': token },
		});

		if (!res.ok) {
			const text = await res.text();
			console.error(`  Figma API error ${res.status}: ${text}`);
			return null;
		}

		const data = await res.json();
		if (data.err) {
			console.error(`  Figma API error: ${data.err}`);
			return null;
		}

		const imageUrl = data.images?.[nodeId];
		if (!imageUrl) {
			console.error(`  No image URL returned for ${nodeId}`);
			return null;
		}

		// Step 2: Download actual image
		console.log(`  Downloading screenshot...`);
		const imgRes = await fetch(imageUrl);
		if (!imgRes.ok) {
			console.error(`  Image download failed: ${imgRes.status}`);
			return null;
		}

		return Buffer.from(await imgRes.arrayBuffer());
	} catch (err) {
		console.error(`  Error fetching screenshot: ${err.message}`);
		return null;
	}
}

/**
 * Crops image to content bounds and saves to fixtures.
 */
async function cropAndSave(buffer, section, viewport, dryRun = false) {
	try {
		// Load PNG
		const img = PNG.sync.read(buffer);
		console.log(`  Original: ${img.width}×${img.height}`);

		// Detect content bounds (or use full frame if autoCrop disabled)
		const bounds = section.autoCrop 
			? detectContentBounds(img)
			: { left: 0, right: img.width, top: 0, bottom: img.height, width: img.width, height: img.height };
		
		if (section.autoCrop) {
			console.log(`  Content bounds: left=${bounds.left}, right=${bounds.right}, top=${bounds.top}, bottom=${bounds.bottom}`);
			console.log(`  Cropped size: ${bounds.width}×${bounds.height}`);
		} else {
			console.log(`  Auto-crop DISABLED - using full frame dimensions`);
		}

		// Create cropped PNG
		const cropped = new PNG({ width: bounds.width, height: bounds.height });

		for (let y = 0; y < bounds.height; y++) {
			for (let x = 0; x < bounds.width; x++) {
				const srcIdx = ((y + bounds.top) * img.width + (x + bounds.left)) * 4;
				const dstIdx = (y * bounds.width + x) * 4;

				cropped.data[dstIdx] = img.data[srcIdx];
				cropped.data[dstIdx + 1] = img.data[srcIdx + 1];
				cropped.data[dstIdx + 2] = img.data[srcIdx + 2];
				cropped.data[dstIdx + 3] = img.data[srcIdx + 3];
			}
		}

		// Resize to match Playwright screenshot dimensions (accounting for DPR)
		const viewportConfig = VIEWPORTS.find((v) => v.label === viewport);
		const targetWidth = viewportConfig?.width || 1440;
		const aspectRatio = bounds.height / bounds.width;
		const targetHeight = Math.round(targetWidth * aspectRatio);

		console.log(`  Resizing: ${bounds.width}×${bounds.height} → ${targetWidth}×${targetHeight} (DPR=${viewportConfig?.dpr || 1})`);

		if (dryRun) {
			console.log(`  [DRY RUN] Would save to fixtures/figma/${viewport}/${section.name}.png`);
			return { success: true, dryRun: true };
		}

		// Use sharp to resize (better quality than PNG.js scaling)
		const croppedBuffer = PNG.sync.write(cropped);
		const resizedBuffer = await sharp(croppedBuffer)
			.resize(targetWidth, targetHeight, { fit: 'fill', kernel: 'lanczos3' })
			.png()
			.toBuffer();

		// Save resized image
		const outputPath = join(FIXTURES, viewport, `${section.name}.png`);
		mkdirSync(dirname(outputPath), { recursive: true });
		writeFileSync(outputPath, resizedBuffer);

		console.log(`  ✓ Saved: ${outputPath} (${(resizedBuffer.length / 1024).toFixed(1)} KB)`);
		return { success: true, path: outputPath, size: resizedBuffer.length };
	} catch (err) {
		console.error(`  ❌ Crop failed: ${err.message}`);
		return { success: false, error: err.message };
	}
}

async function main() {
	const args = process.argv.slice(2);
	const dryRun = args.includes('--dry-run');
	const sectionsArg = args.find((a) => a.startsWith('--sections='))?.split('=')[1];

	const sectionsToFetch = sectionsArg
		? SECTIONS.filter((s) => sectionsArg.split(',').includes(s.name))
		: SECTIONS;

	console.log(`\n📦 Figma Section Screenshot Downloader`);
	console.log(`File: ${FILE_KEY}`);
	console.log(`Sections: ${sectionsToFetch.map((s) => s.name).join(', ')}`);
	console.log(`Mode: ${dryRun ? 'DRY RUN' : 'DOWNLOAD & SAVE'}\n`);

	if (!dryRun && !process.env.FIGMA_ACCESS_TOKEN) {
		console.error('❌ Error: FIGMA_ACCESS_TOKEN environment variable required');
		console.error('Get token: Figma → Settings → Personal access tokens');
		console.error('Usage: FIGMA_ACCESS_TOKEN=xxx node scripts/download-figma-sections.mjs');
		process.exit(1);
	}

	const results = [];
	let downloadedCount = 0;

	for (const section of sectionsToFetch) {
		console.log(`\n[${section.name.toUpperCase()}] ${section.description}`);
		console.log(`Node ID: ${section.nodeId}`);

		// Fetch screenshot from Figma
		const buffer = await fetchFigmaScreenshot(section.nodeId);
		if (!buffer) {
			results.push({ section: section.name, viewport: 'all', status: 'failed', reason: 'fetch failed' });
			continue;
		}

		// Process for desktop viewport (we only have one design, not separate mobile artboards)
		const result = await cropAndSave(buffer, section, 'desktop', dryRun);

		if (result.success) {
			downloadedCount++;
			results.push({
				section: section.name,
				viewport: 'desktop',
				status: dryRun ? 'dry-run' : 'success',
				...result,
			});
		} else {
			results.push({
				section: section.name,
				viewport: 'desktop',
				status: 'failed',
				error: result.error,
			});
		}

		// Wait 1 second to avoid rate limiting
		if (!dryRun) {
			await new Promise((resolve) => setTimeout(resolve, 1000));
		}
	}

	// Summary
	console.log(`\n${'='.repeat(60)}`);
	console.log(`📊 Summary`);
	console.log(`${'='.repeat(60)}`);
	console.log(`Total sections: ${sectionsToFetch.length}`);
	console.log(`Downloaded: ${downloadedCount}/${sectionsToFetch.length}`);
	console.log(`Failed: ${results.filter((r) => r.status === 'failed').length}`);

	if (results.filter((r) => r.status === 'failed').length > 0) {
		console.log(`\n❌ Failed sections:`);
		results
			.filter((r) => r.status === 'failed')
			.forEach((r) => {
				console.log(`  - ${r.section}: ${r.reason || r.error}`);
			});
	}

	if (!dryRun && downloadedCount > 0) {
		console.log(`\n✓ Screenshots saved to: ${FIXTURES}`);
		console.log(`\nNext steps:`);
		console.log(`1. Inspect downloaded images: open ${FIXTURES}/desktop/`);
		console.log(`2. Run Figma validation tests: pnpm run test:figma-validation`);
		console.log(`3. Document discrepancies found`);
	}

	process.exit(results.filter((r) => r.status === 'failed').length > 0 ? 1 : 0);
}

main().catch((err) => {
	console.error('Fatal error:', err);
	process.exit(1);
});
