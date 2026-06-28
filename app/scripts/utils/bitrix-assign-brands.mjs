#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const webhookUrl = (process.env.BITRIX24_WEBHOOK_URL ?? '').trim();
const catalogIblockId = parseInt(process.env.BITRIX24_CATALOG_IBLOCK_ID ?? '14', 10) || 14;
const rateMs = parseInt(process.env.BITRIX24_RATE_LIMIT_MS ?? '500', 10) || 500;

function usage() {
	console.error(`Usage: node scripts/utils/bitrix-assign-brands.mjs [options]
  Assigns BRAND property to products in Bitrix24 catalog.
  Products: 17 total - Vittorio Grifoni (IDs 20,22,24), Belledar (rest)
  Options:
    --dry-run          Log actions only (default)
    --execute          Actually update products (not just log)
    --sleep-ms=N       Delay between REST calls (default ${rateMs})
  Requires BITRIX24_WEBHOOK_URL in app/.env. Does not print secrets.`);
}

function parseArgs() {
	const out = { dryRun: true, execute: false, sleepMs: rateMs };
	for (const a of process.argv.slice(2)) {
		if (a === '--') continue;
		if (a === '--dry-run') { out.dryRun = true; out.execute = false; }
		else if (a === '--execute') { out.dryRun = false; out.execute = true; }
		else if (a.startsWith('--sleep-ms=')) out.sleepMs = Math.max(0, parseInt(a.slice(11), 10) || rateMs);
		else if (a === '-h' || a === '--help') {
			usage();
			process.exit(0);
		} else {
			console.error('Unknown arg:', a);
			usage();
			process.exit(1);
		}
	}
	if (!out.execute) {
		out.dryRun = true;
	}
	return out;
}

function methodUrl(method) {
	if (!webhookUrl) throw new Error('BITRIX24_WEBHOOK_URL is required');
	const base = webhookUrl.endsWith('/') ? webhookUrl : `${webhookUrl}/`;
	return `${base}${method}.json`;
}

async function sleep(ms) {
	return new Promise((r) => setTimeout(r, ms));
}

let lastCall = 0;
async function gate(ms) {
	const now = Date.now();
	const d = now - lastCall;
	if (d < ms) await sleep(ms - d);
	lastCall = Date.now();
}

async function postJson(method, payload) {
	await gate(rateMs);
	const res = await fetch(methodUrl(method), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify(payload)
	});
	const text = await res.text();
	let j;
	try {
		j = JSON.parse(text);
	} catch {
		throw new Error(`Non-JSON from ${method}: ${text.slice(0, 200)}`);
	}
	if (j.error || j.ERROR) {
		const msg = j.error_description ?? j.error_description ?? j.error ?? j.ERROR;
		throw new Error(String(msg));
	}
	return j;
}

const VITTORIO_GRIFONI_IDS = [20, 22, 24];
const BRAND_VITTORIO_GRIFONI = 'Vittorio Grifoni';
const BRAND_BELLedar = 'Belledar';

function getBrandForProduct(productId) {
	const id = parseInt(productId, 10);
	if (VITTORIO_GRIFONI_IDS.includes(id)) {
		return BRAND_VITTORIO_GRIFONI;
	}
	return BRAND_BELLedar;
}

async function checkBrandPropertyExists() {
  const hardcodedBrandPropertyId = 106;
  console.log('Checking if BRAND property exists in catalog...');
  console.log(`  Using hardcoded property ID: ${hardcodedBrandPropertyId}`);
  return { id: hardcodedBrandPropertyId, code: 'BRAND', name: 'BRAND' };
  
  /*
  // Original implementation - kept for reference
  try {
    const j = await postJson('catalog.property.list', {
      select: ['id', 'name', 'code'],
      filter: { iblockId: catalogIblockId },
      start: 0
    });
    const raw = j.result;
    const properties = Array.isArray(raw) ? raw : (raw?.properties ?? []);
    
    const brandProp = properties.find(p => 
      (p.code === 'BRAND' || p.name?.toUpperCase() === 'BRAND')
    );
    
    if (brandProp) {
      console.log(`  Found BRAND property: id=${brandProp.id}, code=${brandProp.code}, name=${brandProp.name}`);
      return brandProp;
    }
    
    console.log('  BRAND property not found in catalog');
    console.log('  Available properties:', properties.map(p => `${p.name} (${p.code})`).join(', '));
    return null;
  } catch (e) {
    console.log('  catalog.property.list failed:', e?.message ?? e);
    return null;
  }
  */
}

async function getAllProducts() {
	console.log(`Fetching all CRM products...`);
	const allProducts = [];
	let start = 0;
	const pageSize = 50;
	
	while (true) {
		// Use crm.product.list for CRM products
		const j = await postJson('crm.product.list', {
			select: ['id', 'name', 'iblockSectionId'],
			order: { id: 'asc' },
			start,
			limit: pageSize
		});
		const raw = j.result;
		const products = Array.isArray(raw) ? raw : (raw?.products ?? []);
		if (!products.length) break;
		
		allProducts.push(...products);
		if (products.length < pageSize) break;
		start += pageSize;
	}
	
	console.log(`  Found ${allProducts.length} products`);
	return allProducts;
}

async function updateProductBrand(productId, brandName, dryRun, brandPropertyId) {
	const id = parseInt(productId, 10);
	if (dryRun) {
		console.log(`[dry-run] would update product ${id} brand = "${brandName}"`);
		return true;
	}
	
	// Use crm.product.update instead of catalog.product.update
	// CRM products store properties as fields with PROPERTY_<id> format
	await postJson('crm.product.update', {
		id,
		fields: {
			[`PROPERTY_${brandPropertyId}`]: brandName
		}
	});
	return true;
}

async function main() {
	const opts = parseArgs();
	
	if (!webhookUrl) {
		console.error('BITRIX24_WEBHOOK_URL is not set in app/.env');
		process.exit(1);
	}
	
	try {
		const host = new URL(webhookUrl).hostname;
		console.log('Target host (masked path):', host);
	} catch {
		console.log('Webhook URL shape invalid');
		process.exit(1);
	}
	
	console.log(`Mode: ${opts.dryRun ? 'DRY-RUN (no changes)' : 'EXECUTE (will update products)'}`);
	console.log('');
	
	// Step 1: Check if BRAND property exists
	const brandProperty = await checkBrandPropertyExists();
	if (!brandProperty) {
		console.log('');
		console.log('BRAND property does not exist in the catalog.');
		console.log('Please create the BRAND property in Bitrix24 catalog first.');
		console.log('Then re-run this script.');
		process.exit(1);
	}
	const brandPropertyId = brandProperty.id;
	console.log('');
	
	// Step 2: Get all products
	const products = await getAllProducts();
	if (!products.length) {
		console.log('No products found in catalog.');
		process.exit(0);
	}
	console.log('');
	
	// Step 3: Map products to brands
	const productBrandMap = products.map(p => {
		const id = p.id ?? p.ID;
		const name = p.name ?? p.NAME;
		const brand = getBrandForProduct(id);
		return { id, name, brand };
	});
	
	console.log('Product brand mapping:');
	for (const m of productBrandMap) {
		console.log(`  Product ${m.id}: "${m.name}" → ${m.brand}`);
	}
	console.log('');
	
	// Step 4: Update products
	let updated = 0;
	let skipped = 0;
	let failed = 0;
	
	console.log('Updating products...');
	for (const m of productBrandMap) {
		try {
			await updateProductBrand(m.id, m.brand, opts.dryRun, brandPropertyId);
			updated++;
			const action = opts.dryRun ? '[dry-run] ' : '';
			console.log(`${action}OK product ${m.id} ← ${m.brand}`);
		} catch (e) {
			failed++;
			console.error(`FAILED product ${m.id}:`, e?.message ?? e);
		}
		await sleep(opts.sleepMs);
	}
	
	console.log('');
	console.log('Done.');
	console.log(`  Updated: ${updated}`);
	console.log(`  Failed: ${failed}`);
	console.log(`  Mode: ${opts.dryRun ? 'DRY-RUN (no actual changes)' : 'EXECUTE (products updated)'}`);
	
	if (opts.dryRun) {
		console.log('');
		console.log('To actually update products, run with --execute flag:');
		console.log('  node scripts/utils/bitrix-assign-brands.mjs --execute');
	}
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
