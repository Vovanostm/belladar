#!/usr/bin/env node
/**
 * Maps Figma nodes to Svelte components.
 * Reads component tree, scans components dir, applies intelligent name matching.
 *
 * Usage: node scripts/map-components.mjs
 * Or:    cd app && node scripts/map-components.mjs
 *
 * Outputs:
 *   - figma/component-mappings.json
 *   - _audit-reports/component-mapping-{date}.md
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const COMPONENT_TREE_PATH = join(ROOT, 'figma', 'specs', 'component-tree.json');
const COMPONENT_HINTS_PATH = join(ROOT, 'figma', 'component-hints.json');
const COMPONENTS_DIR = join(ROOT, 'app', 'src', 'lib', 'components');
const OUTPUT_PATH = join(ROOT, 'figma', 'component-mappings.json');
const AUDIT_DIR = join(ROOT, '_audit-reports');

/** Normalize Figma name to PascalCase for matching (e.g. "Hero Section" → "HeroSection"). */
function toPascalCase(name) {
  return name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

/** Extract all Figma nodes from component tree (sections + nested components). Deduplicated by nodeId. */
function extractFigmaNodes(tree) {
  const seen = new Set();
  const nodes = [];
  for (const page of tree.pages || []) {
    for (const section of page.sections || []) {
      const sectionNodeId = section.nodeId;
      const sectionName = section.name;
      if (sectionNodeId && sectionName && !seen.has(sectionNodeId)) {
        seen.add(sectionNodeId);
        nodes.push({
          figmaNodeId: sectionNodeId,
          figmaName: sectionName,
          type: section.type || 'SECTION',
        });
      }
      for (const comp of section.components || []) {
        if (comp.nodeId && comp.name && !seen.has(comp.nodeId)) {
          seen.add(comp.nodeId);
          nodes.push({
            figmaNodeId: comp.nodeId,
            figmaName: comp.name,
            type: comp.type || 'COMPONENT',
          });
        }
      }
    }
  }
  return nodes;
}

/** Recursively scan for .svelte files (excluding .stories.svelte). */
function scanSvelteComponents(dir, baseDir = dir, acc = []) {
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      scanSvelteComponents(full, baseDir, acc);
    } else if (e.isFile() && e.name.endsWith('.svelte') && !e.name.endsWith('.stories.svelte')) {
      acc.push(relative(baseDir, full));
    }
  }
  return acc;
}

/** Extract data-testid and data-node-id from Svelte file content. */
function extractTestIdsAndNodeIds(content, componentPath) {
  const testIds = [];
  const nodeIdToComponent = new Map(); // nodeId -> { componentPath, testId }

  // Match data-testid="value" or data-testid='value'
  const testIdRe = /data-testid\s*=\s*["']([^"']+)["']/g;
  let m;
  while ((m = testIdRe.exec(content)) !== null) {
    testIds.push(m[1]);
  }

  // Match data-node-id="1:921" or data-node-id='1:921'
  const nodeIdRe = /data-node-id\s*=\s*["']([^"']+)["']/g;
  let firstTestId = testIds[0] || null;
  while ((m = nodeIdRe.exec(content)) !== null) {
    const nodeId = m[1];
    // Check if this node-id is on the same line as or near a data-testid (root element)
    const lineStart = content.lastIndexOf('\n', m.index);
    const lineEnd = content.indexOf('\n', m.index);
    const line = content.slice(lineStart, lineEnd === -1 ? undefined : lineEnd);
    const testIdOnLine = line.match(/data-testid\s*=\s*["']([^"']+)["']/);
    const testId = testIdOnLine ? testIdOnLine[1] : firstTestId;
    nodeIdToComponent.set(nodeId, { componentPath, testId });
  }

  return { testIds, nodeIdToComponent, primaryTestId: testIds[0] || null };
}

/** Build component index: path -> { primaryTestId, pascalName } and nodeId -> componentPath. */
function buildComponentIndex(componentPaths) {
  const byPath = new Map();
  const nodeIdToPath = new Map();
  const pascalToPaths = new Map(); // PascalCase name -> [paths]

  for (const relPath of componentPaths) {
    const fullPath = join(COMPONENTS_DIR, relPath);
    if (!existsSync(fullPath)) continue;
    const content = readFileSync(fullPath, 'utf8');
    const { primaryTestId, nodeIdToComponent } = extractTestIdsAndNodeIds(content, relPath);

    const baseName = relPath.replace(/\.svelte$/, '').split('/').pop();
    const pascalName = toPascalCase(baseName.replace(/-/g, ' '));

    byPath.set(relPath, { primaryTestId, pascalName, baseName });

    for (const [nodeId, info] of nodeIdToComponent) {
      nodeIdToPath.set(nodeId, { componentPath: relPath, testId: info.testId });
    }

    const paths = pascalToPaths.get(pascalName) || [];
    paths.push(relPath);
    pascalToPaths.set(pascalName, paths);
  }

  return { byPath, nodeIdToPath, pascalToPaths };
}

/** Match a Figma node to a component. Returns { componentPath, testId, confidence }. */
function matchNode(figmaNode, hints, nodeIdToPath, pascalToPaths, byPath) {
  const { figmaNodeId, figmaName } = figmaNode;

  // 1. Manual hints (highest priority)
  if (hints && hints[figmaNodeId]) {
    const componentPath = hints[figmaNodeId];
    const info = byPath.get(componentPath);
    return {
      componentPath,
      testId: info?.primaryTestId ?? null,
      confidence: 'high',
    };
  }

  // 2. data-node-id from Svelte (reverse lookup)
  const nodeMatch = nodeIdToPath.get(figmaNodeId);
  if (nodeMatch) {
    return {
      componentPath: nodeMatch.componentPath,
      testId: nodeMatch.testId,
      confidence: 'high',
    };
  }

  const figmaPascal = toPascalCase(figmaName);

  // 3. Exact name match
  const exactPaths = pascalToPaths.get(figmaPascal);
  if (exactPaths && exactPaths.length > 0) {
    const componentPath = exactPaths[0];
    const info = byPath.get(componentPath);
    return {
      componentPath,
      testId: info?.primaryTestId ?? null,
      confidence: 'high',
    };
  }

  // 4. Partial match: Figma name contains component name or vice versa (e.g. HeroSection → Hero)
  for (const [pascalName, paths] of pascalToPaths) {
    if (figmaPascal.includes(pascalName) || pascalName.includes(figmaPascal)) {
      const componentPath = paths[0];
      const info = byPath.get(componentPath);
      return {
        componentPath,
        testId: info?.primaryTestId ?? null,
        confidence: 'medium',
      };
    }
  }

  // 5. Variant strip: "Button Primary" → Button, "Product Card" → ProductCard
  const firstWord = figmaPascal.match(/^[A-Z][a-z]*/)?.[0] || figmaPascal;
  const variantStripped = figmaPascal.replace(/(Primary|Secondary|Small|Large)$/i, '');
  for (const [pascalName, paths] of pascalToPaths) {
    if (pascalName === variantStripped || pascalName === firstWord) {
      const componentPath = paths[0];
      const info = byPath.get(componentPath);
      return {
        componentPath,
        testId: info?.primaryTestId ?? null,
        confidence: 'medium',
      };
    }
  }

  // 6. Prefix match: "ProductCard" in paths for "Product Card"
  const prefix = figmaPascal.slice(0, Math.min(8, figmaPascal.length));
  for (const [pascalName, paths] of pascalToPaths) {
    if (pascalName.startsWith(prefix) || prefix.startsWith(pascalName.slice(0, 6))) {
      const componentPath = paths[0];
      const info = byPath.get(componentPath);
      return {
        componentPath,
        testId: info?.primaryTestId ?? null,
        confidence: 'low',
      };
    }
  }

  return null;
}

function main() {
  if (!existsSync(COMPONENT_TREE_PATH)) {
    console.error(`Error: Component tree not found at ${COMPONENT_TREE_PATH}`);
    process.exit(1);
  }

  const tree = JSON.parse(readFileSync(COMPONENT_TREE_PATH, 'utf8'));
  let hints = null;
  if (existsSync(COMPONENT_HINTS_PATH)) {
    hints = JSON.parse(readFileSync(COMPONENT_HINTS_PATH, 'utf8'));
  }

  const figmaNodes = extractFigmaNodes(tree);
  const componentPaths = scanSvelteComponents(COMPONENTS_DIR);
  const { byPath, nodeIdToPath, pascalToPaths } = buildComponentIndex(componentPaths);

  const mappings = [];
  const unmapped = [];

  for (const node of figmaNodes) {
    const match = matchNode(node, hints, nodeIdToPath, pascalToPaths, byPath);
    if (match) {
      mappings.push({
        figmaNodeId: node.figmaNodeId,
        figmaName: node.figmaName,
        componentPath: match.componentPath,
        confidence: match.confidence,
        testId: match.testId,
      });
    } else {
      unmapped.push({
        figmaNodeId: node.figmaNodeId,
        figmaName: node.figmaName,
      });
    }
  }

  const output = {
    generatedAt: new Date().toISOString(),
    source: relative(ROOT, COMPONENT_TREE_PATH),
    mappings,
    unmapped,
  };

  const outputDir = dirname(OUTPUT_PATH);
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf8');
  console.log(`Wrote ${OUTPUT_PATH}`);

  const date = new Date().toISOString().slice(0, 10);
  const reportPath = join(AUDIT_DIR, `component-mapping-${date}.md`);
  if (!existsSync(AUDIT_DIR)) {
    mkdirSync(AUDIT_DIR, { recursive: true });
  }

  const highCount = mappings.filter((m) => m.confidence === 'high').length;
  const mediumCount = mappings.filter((m) => m.confidence === 'medium').length;
  const lowCount = mappings.filter((m) => m.confidence === 'low').length;

  const report = `# Component Mapping Report

**Generated:** ${new Date().toISOString()}
**Source:** \`figma/specs/component-tree.json\`
**Output:** \`figma/component-mappings.json\`

## Summary

| Metric | Count |
|--------|-------|
| Total Figma nodes | ${figmaNodes.length} |
| Mapped | ${mappings.length} |
| Unmapped | ${unmapped.length} |
| High confidence | ${highCount} |
| Medium confidence | ${mediumCount} |
| Low confidence | ${lowCount} |

## Mappings by Confidence

### High confidence (${highCount})
${mappings
  .filter((m) => m.confidence === 'high')
  .map((m) => `- \`${m.figmaNodeId}\` **${m.figmaName}** → \`${m.componentPath}\`${m.testId ? ` (testId: \`${m.testId}\`)` : ''}`)
  .join('\n')}

### Medium confidence (${mediumCount})
${mappings
  .filter((m) => m.confidence === 'medium')
  .map((m) => `- \`${m.figmaNodeId}\` **${m.figmaName}** → \`${m.componentPath}\`${m.testId ? ` (testId: \`${m.testId}\`)` : ''}`)
  .join('\n') || '(none)'}

### Low confidence (${lowCount})
${mappings
  .filter((m) => m.confidence === 'low')
  .map((m) => `- \`${m.figmaNodeId}\` **${m.figmaName}** → \`${m.componentPath}\`${m.testId ? ` (testId: \`${m.testId}\`)` : ''}`)
  .join('\n') || '(none)'}

## Unmapped Figma Nodes (${unmapped.length})

${unmapped.map((u) => `- \`${u.figmaNodeId}\` **${u.figmaName}**`).join('\n') || '(none)'}

## Manual Hints

To add manual mappings, create \`figma/component-hints.json\`:

\`\`\`json
{
  "1:921": "sections/Hero.svelte",
  "1:234": "blocks/ProductCard.svelte"
}
\`\`\`
`;

  writeFileSync(reportPath, report, 'utf8');
  console.log(`Wrote ${reportPath}`);
}

main();
