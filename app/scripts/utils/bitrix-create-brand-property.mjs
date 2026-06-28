#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

const webhookUrl = (process.env.BITRIX24_WEBHOOK_URL ?? '').trim();
const catalogIblockId = parseInt(process.env.BITRIX24_CATALOG_IBLOCK_ID ?? '14', 10) || 14;
const rateMs = parseInt(process.env.BITRIX24_RATE_LIMIT_MS ?? '500', 10) || 500;

const BRAND_VALUES = ['Belledar', 'Vittorio Grifoni'];
const PROPERTY_NAME = 'BRAND';
const PROPERTY_CODE = 'BRAND';
const PROPERTY_TYPE = 'S'; // String type

function usage() {
	console.error(`Usage: node scripts/utils/bitrix-create-brand-property.mjs [options]
  Creates BRAND property in Bitrix24 catalog with enum values.
  Brands: ${BRAND_VALUES.join(', ')}
  Options:
    --dry-run          Log actions only (default)
    --execute          Actually create property (not just log)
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
		const msg = j.error_description ?? j.error_message ?? j.error ?? j.ERROR;
		throw new Error(String(msg));
	}
	return j;
}

async function checkPropertyExists() {
	console.log(`Checking if ${PROPERTY_NAME} property exists in catalog iblock ${catalogIblockId}...`);
	try {
		// Try catalog.property.list first (Bitrix24 Commerce)
		const j = await postJson('catalog.property.list', {
			select: ['id', 'name', 'code', 'propertyType'],
			filter: { iblockId: catalogIblockId },
			start: 0
		});
		const raw = j.result;
		const properties = Array.isArray(raw) ? raw : (raw?.properties ?? []);
		
		const brandProp = properties.find(p => 
			(p.code === PROPERTY_CODE || p.name?.toUpperCase() === PROPERTY_NAME.toUpperCase())
		);
		
		if (brandProp) {
			console.log(`  Found property: id=${brandProp.id}, code=${brandProp.code}, name=${brandProp.name}, type=${brandProp.propertyType}`);
			return { exists: true, id: brandProp.id, property: brandProp };
		}
		
		console.log(`  ${PROPERTY_NAME} property not found in catalog`);
		console.log('  Available properties:', properties.map(p => `${p.name} (${p.code})`).join(', '));
		return { exists: false, id: null, property: null };
	} catch (e) {
		console.log('  catalog.property.list failed:', e?.message ?? e);
		return { exists: false, id: null, property: null, error: e.message };
	}
}

async function tryCreatePropertyViaCatalogAdd(existingId) {
	// Try catalog.property.add (Bitrix24 Product Catalog module)
	console.log(`  Attempting catalog.property.add...`);
	try {
		const result = await postJson('catalog.property.add', {
			fields: {
				iblockId: catalogIblockId,
				name: PROPERTY_NAME,
				code: PROPERTY_CODE,
				propertyType: PROPERTY_TYPE,
				active: 'Y',
				sort: 500,
				listValues: BRAND_VALUES.map((value, idx) => ({
					VALUE: value,
					DEF: idx === 0 ? 'Y' : 'N', // First value is default
					SORT: idx * 100
				}))
			}
		});
		console.log(`  SUCCESS: catalog.property.add created property`);
		return { success: true, id: result.result, method: 'catalog.property.add' };
	} catch (e) {
		console.log(`  catalog.property.add failed: ${e?.message ?? e}`);
		return { success: false, error: e.message, method: 'catalog.property.add' };
	}
}

async function tryCreatePropertyViaCrmProductAdd() {
	// Try crm.product.property.add (CRM Product properties)
	console.log(`  Attempting crm.product.property.add...`);
	try {
		const result = await postJson('crm.product.property.add', {
			fields: {
				NAME: PROPERTY_NAME,
				CODE: PROPERTY_CODE,
				TYPE: PROPERTY_TYPE,
				ACTIVE: 'Y',
				SORT: 500,
				LIST_VARIANTS: BRAND_VALUES.map((value, idx) => ({
					VALUE: value,
					DEF: idx === 0 ? 'Y' : 'N',
					SORT: idx * 100
				}))
			}
		});
		console.log(`  SUCCESS: crm.product.property.add created property`);
		return { success: true, id: result.result, method: 'crm.product.property.add' };
	} catch (e) {
		console.log(`  crm.product.property.add failed: ${e?.message ?? e}`);
		return { success: false, error: e.message, method: 'crm.product.property.add' };
	}
}

async function tryCreatePropertyViaIblockAdd() {
	// Try iblock.property.add (Classic Iblock module)
	console.log(`  Attempting iblock.property.add...`);
	try {
		const result = await postJson('iblock.property.add', {
			IBLOCK_ID: catalogIblockId,
			NAME: PROPERTY_NAME,
			CODE: PROPERTY_CODE,
			PROPERTY_TYPE: PROPERTY_TYPE,
			ACTIVE: 'Y',
			SORT: 500,
			LIST_VALUES: BRAND_VALUES.map((value, idx) => ({
				VALUE: value,
				DEF: idx === 0 ? 'Y' : 'N',
				SORT: idx * 100
			}))
		});
		console.log(`  SUCCESS: iblock.property.add created property`);
		return { success: true, id: result.result, method: 'iblock.property.add' };
	} catch (e) {
		console.log(`  iblock.property.add failed: ${e?.message ?? e}`);
		return { success: false, error: e.message, method: 'iblock.property.add' };
	}
}

async function tryAddEnumValuesToProperty(propertyId) {
	// Try to add enum values to existing property
	console.log(`  Adding enum values to property ${propertyId}...`);
	
	// Try catalog.property.enum.add
	try {
		for (const [idx, value] of BRAND_VALUES.entries()) {
			const result = await postJson('catalog.property.enum.add', {
				propertyId: propertyId,
				fields: {
					VALUE: value,
					DEF: idx === 0 ? 'Y' : 'N',
					SORT: idx * 100
				}
			});
			console.log(`    Added enum value: ${value}`);
		}
		return { success: true, method: 'catalog.property.enum.add' };
	} catch (e) {
		console.log(`  catalog.property.enum.add failed: ${e?.message ?? e}`);
	}
	
	// Try iblock.property.enum.add
	try {
		for (const [idx, value] of BRAND_VALUES.entries()) {
			const result = await postJson('iblock.property.enum.add', {
				PROPERTY_ID: propertyId,
				VALUES: {
					VALUE: value,
					DEF: idx === 0 ? 'Y' : 'N',
					SORT: idx * 100
				}
			});
			console.log(`    Added enum value: ${value}`);
		}
		return { success: true, method: 'iblock.property.enum.add' };
	} catch (e) {
		console.log(`  iblock.property.enum.add failed: ${e?.message ?? e}`);
		return { success: false, error: e.message };
	}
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
	
	console.log(`Mode: ${opts.dryRun ? 'DRY-RUN (no changes)' : 'EXECUTE (will create property)'}`);
	console.log(`Catalog iblock ID: ${catalogIblockId}`);
	console.log(`Property name: ${PROPERTY_NAME}`);
	console.log(`Property code: ${PROPERTY_CODE}`);
	console.log(`Brand values: ${BRAND_VALUES.join(', ')}`);
	console.log('');
	
	// Step 1: Check if property already exists
	const existing = await checkPropertyExists();
	
	if (existing.exists) {
		console.log('');
		console.log(`Property "${PROPERTY_NAME}" already exists with id=${existing.id}`);
		console.log('Attempting to add enum values...');
		
		if (!opts.dryRun) {
			const enumResult = await tryAddEnumValuesToProperty(existing.id);
			if (enumResult.success) {
				console.log('');
				console.log(`SUCCESS: Added enum values via ${enumResult.method}`);
			} else {
				console.log('');
				console.log(`WARNING: Could not add enum values: ${enumResult.error}`);
				console.log('Property exists but may need manual enum value configuration.');
			}
		} else {
			console.log('[dry-run] Would add enum values to existing property');
		}
		
		console.log('');
		console.log('Done.');
		process.exit(0);
	}
	
	console.log('');
	
	// Step 2: Try to create property using different methods
	if (opts.dryRun) {
		console.log('[dry-run] Would try these methods:');
		console.log('  1. catalog.property.add (Bitrix24 Commerce)');
		console.log('  2. crm.product.property.add (CRM Products)');
		console.log('  3. iblock.property.add (Classic Iblock)');
		console.log('');
		console.log('To execute, run with --execute flag:');
		console.log('  node scripts/utils/bitrix-create-brand-property.mjs --execute');
		process.exit(0);
	}
	
	// Try method 1: catalog.property.add
	console.log('Attempting to create property...');
	let result = await tryCreatePropertyViaCatalogAdd();
	if (result.success) {
		console.log('');
		console.log(`SUCCESS: Property created via ${result.method}, id=${result.id}`);
		process.exit(0);
	}
	
	// Try method 2: crm.product.property.add
	result = await tryCreatePropertyViaCrmProductAdd();
	if (result.success) {
		console.log('');
		console.log(`SUCCESS: Property created via ${result.method}, id=${result.id}`);
		process.exit(0);
	}
	
	// Try method 3: iblock.property.add
	result = await tryCreatePropertyViaIblockAdd();
	if (result.success) {
		console.log('');
		console.log(`SUCCESS: Property created via ${result.method}, id=${result.id}`);
		process.exit(0);
	}
	
	// All methods failed
	console.log('');
	console.log('FAILED: All property creation methods failed.');
	console.log('');
	console.log('Troubleshooting:');
	console.log('1. Verify BITRIX24_WEBHOOK_URL has proper permissions:');
	console.log('   - "Commerce" → "Product catalog" rights');
	console.log('   - "CRM" → "Product" rights');
	console.log('   - "Iblock" → "Iblock elements" and "Iblock properties" rights');
	console.log('');
	console.log('2. Check that catalog iblock ID is correct:', catalogIblockId);
	console.log('   (You can find it in Bitrix24: Commerce > Catalog > Settings)');
	console.log('');
	console.log('3. Manual creation in Bitrix24:');
	console.log('   - Go to: Commerce > Catalog > Properties');
	console.log('   - Add new property with:');
	console.log(`     * Name: ${PROPERTY_NAME}`);
	console.log(`     * Code: ${PROPERTY_CODE}`);
	console.log(`     * Type: List/Enumeration`);
	console.log(`     * Values: ${BRAND_VALUES.join(', ')}`);
	
	process.exit(1);
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
