#!/usr/bin/env node
/**
 * Bulk screenshot generator for all Figma nodes from component-tree.json.
 *
 * Uses Figma Images API for bulk export. Batches requests (50 nodes max per API call),
 * rate-limits to stay under Figma API limits, and saves screenshots to
 * figma/screenshots/components/{nodeId}.png.
 *
 * Usage:
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/generate-component-screenshots.mjs
 *   cd app && FIGMA_ACCESS_TOKEN=xxx node scripts/generate-component-screenshots.mjs
 *
 * Input:  figma/specs/component-tree.json (or figma/component-tree.json)
 * Output: figma/screenshots/components/{nodeId}.png + manifest.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..', '..');

const FIGMA_FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';
const BATCH_SIZE = 50;
const RATE_LIMIT_MS = 3000; // ~20 requests/min (Figma Tier 1 limit)
const SCALE = 1; // Match browser viewport (1440px width, not 2×)

const COMPONENT_TREE_PATHS = [
	path.join(ROOT, 'figma', 'specs', 'component-tree.json'),
	path.join(ROOT, 'figma', 'component-tree.json'),
];

const OUTPUT_DIR = path.join(ROOT, 'figma', 'screenshots', 'components');
const MANIFEST_PATH = path.join(OUTPUT_DIR, 'manifest.json');
const AUDIT_REPORT_PATH = path.join(ROOT, 'app', '_audit-reports', 'component-screenshots-2026-03-13.md');

/**
 * Get PNG dimensions from buffer (IHDR chunk).
 */
function getPngDimensions(buf) {
	if (buf.length < 29) return null;
	return {
		width: buf.readUInt32BE(16),
		height: buf.readUInt32BE(20),
	};
}

/**
 * Flatten component-tree to unique list of node IDs.
 */
function flattenNodeIds(tree) {
	const ids = new Set();

	function collect(obj) {
		if (!obj) return;
		if (obj.nodeId) ids.add(obj.nodeId);
		if (obj.pages) {
			for (const page of obj.pages) {
				collect(page);
				if (page.sections) {
					for (const section of page.sections) {
						collect(section);
						if (section.components) {
							for (const comp of section.components) collect(comp);
						}
					}
				}
			}
		}
	}

	collect(tree);
	return Array.from(ids);
}

/**
 * Chunk array into batches of max size.
 */
function chunk(arr, size) {
	const result = [];
	for (let i = 0; i < arr.length; i += size) {
		result.push(arr.slice(i, i + size));
	}
	return result;
}

/**
 * Sleep for ms milliseconds.
 */
function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch image URLs from Figma API for a batch of node IDs.
 */
async function fetchImageUrls(nodeIds, token) {
	const idsParam = nodeIds.join(',');
	const url = `https://api.figma.com/v1/images/${FIGMA_FILE_KEY}?ids=${encodeURIComponent(idsParam)}&format=png&scale=${SCALE}`;

	const response = await fetch(url, {
		headers: { 'X-Figma-Token': token },
	});

	if (!response.ok) {
		const text = await response.text();
		throw new Error(`Figma API error ${response.status}: ${text}`);
	}

	const data = await response.json();
	if (data.err) {
		throw new Error(`Figma API error: ${data.err}`);
	}

	return data.images ?? {};
}

/**
 * Download image from URL and save to disk.
 */
async function downloadAndSave(url, outPath) {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`Failed to download: ${response.status}`);
	}
	const buf = Buffer.from(await response.arrayBuffer());
	await fs.promises.writeFile(outPath, buf);
	return getPngDimensions(buf);
}

async function main() {
	const token = process.env.FIGMA_ACCESS_TOKEN;
	if (!token) {
		console.error('❌ FIGMA_ACCESS_TOKEN environment variable is required');
		console.error('   Get a token from: Figma → Settings → Personal access tokens');
		console.error('   Usage: FIGMA_ACCESS_TOKEN=xxx node scripts/generate-component-screenshots.mjs');
		process.exit(1);
	}

	// Resolve component-tree path
	let treePath = null;
	for (const p of COMPONENT_TREE_PATHS) {
		if (fs.existsSync(p)) {
			treePath = p;
			break;
		}
	}
	if (!treePath) {
		console.error('❌ component-tree.json not found. Tried:');
		COMPONENT_TREE_PATHS.forEach((p) => console.error('   ', p));
		process.exit(1);
	}

	const tree = JSON.parse(await fs.promises.readFile(treePath, 'utf-8'));
	const nodeIds = flattenNodeIds(tree);

	if (nodeIds.length === 0) {
		console.error('❌ No node IDs found in component-tree.json');
		process.exit(1);
	}

	console.log('🚀 Bulk Component Screenshot Generator\n');
	console.log(`   Input:  ${path.relative(ROOT, treePath)}`);
	console.log(`   Output: ${path.relative(ROOT, OUTPUT_DIR)}`);
	console.log(`   Nodes:  ${nodeIds.length} (batch size: ${BATCH_SIZE})\n`);

	await fs.promises.mkdir(OUTPUT_DIR, { recursive: true });

	const batches = chunk(nodeIds, BATCH_SIZE);
	const manifest = {
		generated: new Date().toISOString(),
		totalNodes: nodeIds.length,
		source: treePath,
		screenshots: [],
	};
	const errors = [];

	for (let i = 0; i < batches.length; i++) {
		const batch = batches[i];
		const start = i * BATCH_SIZE + 1;
		const end = Math.min((i + 1) * BATCH_SIZE, nodeIds.length);
		console.log(`Processing batch ${i + 1}/${batches.length} (nodes ${start}-${end})`);

		const imageUrls = await fetchImageUrls(batch, token);

		for (const nodeId of batch) {
			const url = imageUrls[nodeId] ?? imageUrls[nodeId.replace(':', '-')];
			if (!url) {
				errors.push({ nodeId, reason: 'No URL from Figma API' });
				continue;
			}

			const safeName = nodeId.replace(':', '-');
			const outPath = path.join(OUTPUT_DIR, `${safeName}.png`);

			try {
				const dims = await downloadAndSave(url, outPath);
				manifest.screenshots.push({
					nodeId,
					path: `${safeName}.png`,
					width: dims?.width ?? 0,
					height: dims?.height ?? 0,
				});
				console.log(`   ✅ ${safeName}.png`);
			} catch (err) {
				errors.push({ nodeId, reason: err.message });
				console.log(`   ❌ ${safeName}: ${err.message}`);
			}
		}

		if (i < batches.length - 1) {
			await sleep(RATE_LIMIT_MS);
		}
	}

	await fs.promises.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

	// Write audit report
	const reportDir = path.dirname(AUDIT_REPORT_PATH);
	await fs.promises.mkdir(reportDir, { recursive: true });

	const report = `# Component Screenshots Audit Report

**Generated**: ${manifest.generated}
**Script**: \`app/scripts/generate-component-screenshots.mjs\`

## Summary

| Metric | Value |
|--------|-------|
| Total nodes | ${manifest.totalNodes} |
| Screenshots saved | ${manifest.screenshots.length} |
| Errors | ${errors.length} |
| Output directory | \`figma/screenshots/components/\` |

## Manifest

- **Path**: \`figma/screenshots/components/manifest.json\`
- **Screenshots**: ${manifest.screenshots.length} files

## Errors

${errors.length === 0 ? 'None.' : errors.map((e) => `- \`${e.nodeId}\`: ${e.reason}`).join('\n')}

## Usage

\`\`\`bash
FIGMA_ACCESS_TOKEN=xxx node app/scripts/generate-component-screenshots.mjs
# or from app/:
FIGMA_ACCESS_TOKEN=xxx node scripts/generate-component-screenshots.mjs
\`\`\`

## Next Steps

1. Use screenshots for component-level pixel-perfect validation
2. Compare with Storybook captures via Playwright
3. Integrate into visual regression pipeline
`;

	await fs.promises.writeFile(AUDIT_REPORT_PATH, report);

	console.log('\n✅ Done');
	console.log(`   Screenshots: ${manifest.screenshots.length}/${manifest.totalNodes}`);
	console.log(`   Manifest:   ${path.relative(ROOT, MANIFEST_PATH)}`);
	console.log(`   Report:     ${path.relative(ROOT, AUDIT_REPORT_PATH)}`);
	if (errors.length > 0) {
		console.log(`   Errors:     ${errors.length}`);
	}
}

main().catch((err) => {
	console.error('\n❌ Error:', err.message);
	process.exit(1);
});
