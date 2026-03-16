#!/usr/bin/env node
/**
 * Download fresh Figma baseline for About section
 * Uses Figma MCP to get current design screenshot
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FIGMA_FILE_KEY = 'DJBC63r2JueF1NbN1TxFzK';
const ABOUT_NODE_ID = '1:691'; // About section node ID
const OUTPUT_PATH = path.join(__dirname, '../tests/visual/fixtures/figma/desktop/about.png');

console.log('🎨 Downloading fresh Figma baseline for About section...\n');
console.log(`File: ${FIGMA_FILE_KEY}`);
console.log(`Node: ${ABOUT_NODE_ID}`);
console.log(`Output: ${OUTPUT_PATH}\n`);

console.log('⚠️  This script requires Figma Desktop MCP to be configured\n');
console.log('Manual alternative:');
console.log('1. Open Figma: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1:691');
console.log('2. Select "about us" frame (1:691)');
console.log('3. Export as PNG (1x scale)');
console.log(`4. Save to: ${OUTPUT_PATH}\n`);

// Note: This would require Figma Desktop MCP integration
// For now, provide manual instructions
process.exit(0);
