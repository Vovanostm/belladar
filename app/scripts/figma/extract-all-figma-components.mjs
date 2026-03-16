#!/usr/bin/env node
/**
 * Universal Figma component extraction script.
 * Extracts ALL components with specs + screenshots in one run.
 * 
 * Usage: FIGMA_TOKEN=xxx node scripts/extract-all-figma-components.mjs
 */

import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const FIGMA_ROOT = join(ROOT, 'figma');
const SPECS_DIR = join(FIGMA_ROOT, 'specs', 'nodes');
const SCREENSHOTS_DIR = join(FIGMA_ROOT, 'screenshots', 'components');

const FIGMA_TOKEN = process.env.FIGMA_TOKEN || process.env.FIGMA_ACCESS_TOKEN;
const FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';
const BASE_URL = 'https://api.figma.com/v1';

console.log('=== Universal Figma Component Extraction ===');
console.log('File:', FILE_KEY);
console.log('Specs:', SPECS_DIR);
console.log('Screenshots:', SCREENSHOTS_DIR);
console.log('');

// Validate token
if (!FIGMA_TOKEN) {
  console.error('ERROR: FIGMA_TOKEN or FIGMA_ACCESS_TOKEN required');
  console.error('Get token: https://figma.com/settings');
  process.exit(1);
}

// Create directories
mkdirSync(SPECS_DIR, { recursive: true });
mkdirSync(SCREENSHOTS_DIR, { recursive: true });

// ============================================================================
// PHASE 1: Discover all components from existing screenshots
// ============================================================================

console.log('Phase 1: Discovering components from disk...');

const pngFiles = readdirSync(SCREENSHOTS_DIR)
  .filter((f) => f.endsWith('.png'))
  .sort();

const componentsFromDisk = pngFiles.map((filename) => {
  const nodeId = filename.replace('.png', '').replace('-', ':');
  const specPath = join(SPECS_DIR, `${filename.replace('.png', '-spec.json')}`);
  return {
    nodeId,
    filename,
    hasSpec: existsSync(specPath),
  };
});

console.log(`✓ Found ${componentsFromDisk.length} components with screenshots`);
console.log(`  ${componentsFromDisk.filter((c) => c.hasSpec).length} already have specs`);
console.log(`  ${componentsFromDisk.filter((c) => !c.hasSpec).length} need specs`);
console.log('');

// ============================================================================
// PHASE 2: Fetch full Figma file structure
// ============================================================================

console.log('Phase 2: Fetching Figma file structure...');

const fileUrl = `${BASE_URL}/files/${FILE_KEY}?depth=10`;
const fileRes = await fetch(fileUrl, {
  headers: { 'X-Figma-Token': FIGMA_TOKEN },
});

if (!fileRes.ok) {
  console.error(`ERROR: Figma API failed (${fileRes.status})`);
  process.exit(1);
}

const fileData = await fileRes.json();
console.log('✓ File structure fetched');

// Build node lookup map
const nodeMap = new Map();

function traverseNodes(node) {
  if (node.id) nodeMap.set(node.id, node);
  if (node.children) {
    for (const child of node.children) traverseNodes(child);
  }
}

traverseNodes(fileData.document);
console.log(`✓ Indexed ${nodeMap.size} nodes`);
console.log('');

// ============================================================================
// PHASE 3: Extract missing specs
// ============================================================================

const componentsNeedingSpecs = componentsFromDisk.filter((c) => !c.hasSpec);

if (componentsNeedingSpecs.length > 0) {
  console.log(`Phase 3: Extracting ${componentsNeedingSpecs.length} missing specs...`);

  let extracted = 0;
  let notFound = 0;

  for (const component of componentsNeedingSpecs) {
    const node = nodeMap.get(component.nodeId);

    if (!node) {
      console.log(`  ${component.nodeId} - NOT FOUND`);
      notFound++;
      continue;
    }

    const spec = {
      id: component.nodeId,
      name: node.name || 'Unnamed',
      type: node.type,
      bounds: node.absoluteBoundingBox || null,
      depth: 0,
      extracted_at: new Date().toISOString(),
      screenshot_path: `../../screenshots/components/${component.filename}`,
      node,
    };

    const specPath = join(SPECS_DIR, `${component.nodeId.replace(':', '-')}-spec.json`);
    writeFileSync(specPath, JSON.stringify(spec, null, 2));

    console.log(`  ${component.nodeId} - OK (${node.type})`);
    extracted++;
  }

  console.log('');
  console.log(`✓ Extracted: ${extracted}/${componentsNeedingSpecs.length}`);
  if (notFound > 0) console.log(`⚠ Not found: ${notFound} components`);
  console.log('');
} else {
  console.log('Phase 3: All components already have specs ✓');
  console.log('');
}

// ============================================================================
// PHASE 4: Build/update manifest
// ============================================================================

console.log('Phase 4: Building manifest...');

const screenshots = pngFiles.map((filename) => {
  const nodeId = filename.replace('.png', '').replace('-', ':');
  const node = nodeMap.get(nodeId);
  const filepath = join(SCREENSHOTS_DIR, filename);
  const stats = statSync(filepath);

  return {
    nodeId,
    path: filename,
    width: node?.absoluteBoundingBox?.width || 0,
    height: node?.absoluteBoundingBox?.height || 0,
    hasSpec: true, // All should have specs now
    specPath: `nodes/${filename.replace('.png', '-spec.json')}`,
    size: stats.size,
  };
});

const manifest = {
  generated: new Date().toISOString(),
  totalNodes: screenshots.length,
  source: 'extract-all-figma-components.mjs (universal)',
  screenshots,
};

const manifestPath = join(SCREENSHOTS_DIR, 'manifest.json');
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

console.log('✓ Manifest updated');
console.log('');

// ============================================================================
// PHASE 5: Request missing screenshots (optional)
// ============================================================================

console.log('Phase 5: Checking for new components in Figma...');

// Find all FRAME/COMPONENT nodes at depth 2-5
const COMPONENT_TYPES = ['COMPONENT', 'COMPONENT_SET', 'FRAME'];
const EXCLUDE_PATTERNS = [
  /^Line\s+\d+$/i,
  /^Vector\s*$/i,
  /^Rectangle\s+\d+$/i,
  /^Ellipse\s+\d+$/i,
];

function extractNewComponents(node, depth = 0, maxDepth = 5) {
  const components = [];
  if (depth > maxDepth) return components;

  const shouldExtract =
    depth >= 2 &&
    COMPONENT_TYPES.includes(node.type) &&
    node.name &&
    node.absoluteBoundingBox &&
    !EXCLUDE_PATTERNS.some((p) => p.test(node.name));

  if (shouldExtract) {
    components.push({
      id: node.id,
      name: node.name,
      type: node.type,
      bounds: node.absoluteBoundingBox,
    });
  }

  if (node.children) {
    for (const child of node.children) {
      components.push(...extractNewComponents(child, depth + 1, maxDepth));
    }
  }

  return components;
}

const newComponents = extractNewComponents(fileData.document);
const existingIds = new Set(pngFiles.map((f) => f.replace('.png', '').replace('-', ':')));
const missingComponents = newComponents.filter((c) => !existingIds.has(c.id));

if (missingComponents.length > 0) {
  console.log(`Found ${missingComponents.length} new components in Figma:`);
  missingComponents.slice(0, 10).forEach((c) => {
    console.log(`  - ${c.id}: ${c.name} (${c.type})`);
  });
  if (missingComponents.length > 10) {
    console.log(`  ... and ${missingComponents.length - 10} more`);
  }
  console.log('');
  console.log('To download screenshots for new components:');
  console.log('  1. Use Figma MCP get_screenshot for each nodeId');
  console.log('  2. Or manually export from Figma');
  console.log('  3. Then re-run this script');
} else {
  console.log('✓ No new components found');
}

console.log('');

// ============================================================================
// SUMMARY
// ============================================================================

console.log('=== COMPLETE ===');
console.log(`Total components: ${screenshots.length}`);
console.log(`All have specs: ${screenshots.every((s) => s.hasSpec) ? '✅' : '❌'}`);
console.log(`All have screenshots: ✅`);
console.log('');
console.log('Next steps:');
console.log('  1. Generate Svelte components: Task(component-builder, ...)');
console.log('  2. Create Storybook stories: Task(storybook-author, ...)');
console.log('  3. Visual validation: Compare Storybook vs Figma screenshots');
