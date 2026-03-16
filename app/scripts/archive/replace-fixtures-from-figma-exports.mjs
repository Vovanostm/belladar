#!/usr/bin/env node
/**
 * Replaces visual test fixtures with Figma exports from figma-exports/.
 * Run after: FIGMA_ACCESS_TOKEN=xxx pnpm run figma:download
 *
 * Mapping (figma-exports/* → fixtures/figma/{desktop|mobile}/*):
 * - homepage-desktop.png → desktop/homepage-full.png
 * - homepage-mobile.png → mobile/homepage-full.png
 * - mobile-menu.png → mobile/mobile-menu.png
 * - brands-desktop.png → desktop/brands-page.png
 * - brands-mobile.png → mobile/brands-page.png
 * - brand-detail-desktop.png → desktop/brand-detail-page.png
 * - brand-detail-mobile.png → mobile/brand-detail-page.png
 * - catalog-desktop.png → desktop/catalog-page.png
 * - catalog-mobile.png → mobile/catalog-page.png
 * - product-detail-desktop.png → desktop/product-detail-page.png
 * - product-detail-mobile.png → mobile/product-detail-page.png
 *
 * catalog-category-page: copies from catalog-page (same Figma node per plan).
 */

import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const FIGMA_EXPORTS = join(ROOT, 'figma-exports');
const FIXTURES = join(ROOT, 'app', 'tests', 'visual', 'fixtures', 'figma');

const MAPPING = [
	{ src: 'homepage-desktop.png', dest: 'desktop/homepage-full.png' },
	{ src: 'homepage-mobile.png', dest: 'mobile/homepage-full.png' },
	{ src: 'mobile-menu.png', dest: 'mobile/mobile-menu.png' },
	{ src: 'brands-desktop.png', dest: 'desktop/brands-page.png' },
	{ src: 'brands-mobile.png', dest: 'mobile/brands-page.png' },
	{ src: 'brand-detail-desktop.png', dest: 'desktop/brand-detail-page.png' },
	{ src: 'brand-detail-mobile.png', dest: 'mobile/brand-detail-page.png' },
	{ src: 'catalog-desktop.png', dest: 'desktop/catalog-page.png' },
	{ src: 'catalog-mobile.png', dest: 'mobile/catalog-page.png' },
	{ src: 'product-detail-desktop.png', dest: 'desktop/product-detail-page.png' },
	{ src: 'product-detail-mobile.png', dest: 'mobile/product-detail-page.png' },
];

function main() {
	let replaced = 0;
	for (const { src, dest } of MAPPING) {
		const srcPath = join(FIGMA_EXPORTS, src);
		const destPath = join(FIXTURES, dest);
		if (!existsSync(srcPath)) {
			console.warn(`Skip ${dest}: ${src} not found`);
			continue;
		}
		mkdirSync(dirname(destPath), { recursive: true });
		copyFileSync(srcPath, destPath);
		console.log(`Replaced ${dest}`);
		replaced++;
	}

	// catalog-category-page: copy from catalog-page only when Figma exports exist
	// (Figma may have only one catalog frame; use same for both per plan)
	const catDesktop = join(FIXTURES, 'desktop/catalog-page.png');
	const catCategoryDesktop = join(FIXTURES, 'desktop/catalog-category-page.png');
	if (existsSync(catDesktop) && existsSync(join(FIGMA_EXPORTS, 'catalog-desktop.png'))) {
		mkdirSync(dirname(catCategoryDesktop), { recursive: true });
		copyFileSync(catDesktop, catCategoryDesktop);
		console.log('Replaced desktop/catalog-category-page.png (from catalog-page)');
		replaced++;
	}

	console.log(`\nDone: ${replaced} fixtures replaced from ${FIGMA_EXPORTS}`);
}

main();
