#!/usr/bin/env node
/**
 * Downloads ALL Figma assets from MCP asset URLs.
 * Asset URLs extracted via Figma MCP get_design_context.
 *
 * Usage: node app/scripts/download-figma-all-assets.mjs
 * Or:    cd app && node scripts/download-figma-all-assets.mjs
 *
 * Output: app/static/images/ (flat) and section subdirs
 */

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const IMAGES = join(ROOT, 'app', 'static', 'images');

// Asset ID (UUID from Figma) -> output path (flat in images/ for component compatibility)
// Extracted via Figma MCP get_design_context
const ASSETS = [
  // Hero
  ['0051be40-f18e-46e5-ba05-b1b09f7e3c8c', 'hero-background.jpg'],
  // Logo (3 parts)
  ['a7793554-e5ee-47a5-b88b-0ba6e9ed636c', 'logo-group.png'],
  ['1cde5f1b-69c8-4967-a06f-6c8970d8b7e0', 'logo-group-1.png'],
  ['5fb0c4b3-a53d-4afb-8b62-e3920bedfe47', 'logo-group-2.png'],
  // Portfolio
  ['bd8357d0-a8fd-4462-86d0-cc65e354ff68', 'portfolio-1.jpg'],
  ['d0fa8a50-bcf9-417d-9b08-6c3451dec839', 'portfolio-2.jpg'],
  ['50bfbbc3-2810-4e4c-90b7-7e7e015cb83e', 'portfolio-3.jpg'],
  // About Us
  ['e10f2020-4845-488a-9d48-afc45b199cba', 'about-image-1.jpg'],
  ['21f12b24-098a-49eb-892b-1ce37f89b51e', 'about-image-2.jpg'],
  ['5db9b09a-e30c-4209-ac69-1ae15d0e2b03', 'about-pattern.png'],
  // Contact
  ['4b06a99d-53b6-425e-8fcb-cf2a5ee7892e', 'contact-map.jpg'],
  // Blog (use same for 15, 16, 17 - design has 3 cards)
  ['6fb10e93-3934-4c5d-bb06-a0e0859f2ee8', 'blog-rectangle-15.jpg'],
  ['6fb10e93-3934-4c5d-bb06-a0e0859f2ee8', 'blog-rectangle-16.jpg'],
  ['6fb10e93-3934-4c5d-bb06-a0e0859f2ee8', 'blog-rectangle-17.jpg'],
  ['6fb10e93-3934-4c5d-bb06-a0e0859f2ee8', 'blog-rectangle-18.jpg'],
  // Products - Catalog & Decor
  ['b4fdd2d2-4db8-451d-8aeb-56cca3d75903', 'product-chair-vittorio.jpg'],
  ['861e3670-f4bb-4072-959a-23690f85b9ae', 'product-candle-deer.jpg'],
  ['0656d7db-9027-4d8e-8695-8b80d1cdcfd3', 'product-diffuser.jpg'],
  ['d620a425-09af-4ad1-ba51-9fb70d792ace', 'product-image-2.jpg'],
  ['7734138f-fe8f-459a-98ad-e3ca9c78595c', 'product-image-3.jpg'],
  ['2d9cfaa2-4f10-4877-a487-1effc10d602f', 'product-rectangle-481.jpg'],
  ['dbae2b53-008a-4782-8ebc-cb605de8d62c', 'product-rectangle-482.jpg'],
  ['481d0f8a-7b84-4e9a-946d-7bb6b0ff64f5', 'decor-plate.jpg'],
  ['be3cd914-566e-49cd-9f8d-e88c814a08c7', 'decor-ladder-1.jpg'],
  ['cf9d48f8-05bf-4d2a-9d9e-551a2a2bcf3e', 'decor-ladder-2.jpg'],
  ['9bb70c71-2f3b-42d9-9e9a-fca8d227b4fe', 'decor-ladder-3.jpg'],
  ['70c6e167-5a08-4a78-9c2c-6c286e51106a', 'decor-desk.jpg'],
  ['d258df81-e531-4ff7-9194-d9c7a1724cfc', 'decor-desk-2.jpg'],
];

const BASE = 'https://www.figma.com/api/mcp/asset';

async function downloadAsset(assetId, destPath) {
  const url = `${BASE}/${assetId}`;
  const fullPath = join(IMAGES, destPath);

  if (!existsSync(IMAGES)) mkdirSync(IMAGES, { recursive: true });

  try {
    const res = await fetch(url);
    if (!res.ok) {
      return { ok: false, status: res.status, path: destPath };
    }
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(fullPath, buf);
    return { ok: true, bytes: buf.length, path: destPath };
  } catch (err) {
    return { ok: false, error: err.message, path: destPath };
  }
}

async function main() {
  console.log('=== Figma Asset Download ===');
  console.log('Target:', IMAGES);
  console.log('Assets:', ASSETS.length);
  console.log('');

  let ok = 0;
  let fail = 0;

  for (const [assetId, destPath] of ASSETS) {
    process.stdout.write(`  ${destPath}... `);
    const r = await downloadAsset(assetId, destPath);
    if (r.ok) {
      console.log(`OK (${(r.bytes / 1024).toFixed(1)} KB)`);
      ok++;
    } else {
      console.log(`FAIL (${r.status || r.error})`);
      fail++;
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  console.log('');
  console.log(`Downloaded: ${ok}/${ASSETS.length}`);
  if (fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
