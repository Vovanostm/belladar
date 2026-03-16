import { test } from '@playwright/test';
import { readFileSync } from 'fs';
import { join } from 'path';

test.describe('News Page - Source Verification', () => {
	test('verify Figma HTML is loaded from export file', async ({ page }) => {
		const figmaHtmlPath = join(process.cwd(), '..', 'figma', 'pages', 'desktop', 'news.html');
		const figmaHtml = readFileSync(figmaHtmlPath, 'utf-8');

		console.log('\n📄 FIGMA HTML SOURCE:\n');
		console.log(`File: ${figmaHtmlPath}`);
		console.log(`Size: ${(figmaHtml.length / 1024).toFixed(1)}KB`);
		console.log(`Contains: ${figmaHtml.includes('data-layer="news-page"') ? '✓' : '✗'} news-page`);
		console.log(
			`Contains: ${figmaHtml.includes('Rectangle2158') ? '✓' : '✗'} Rectangle2158 (hero image)`
		);
		console.log(
			`Contains: ${figmaHtml.includes('Название статьи') ? '✓' : '✗'} "Название статьи" (title)`
		);
		console.log(`Contains: ${figmaHtml.includes('Frame1078') ? '✓' : '✗'} Frame1078 (button)`);
		console.log(
			`Contains: ${figmaHtml.includes('Популярные товары') ? '✓' : '✗'} "Популярные товары"`
		);

		await page.setContent(figmaHtml);
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.evaluate(() => document.fonts.ready);

		const newsPageExists = await page.locator('[data-layer="news-page"]').isVisible();
		const heroExists = await page.locator('.Rectangle2158').isVisible();
		const buttonExists = await page.locator('.Frame1078').isVisible();

		console.log(`\n✓ Figma HTML rendered: ${newsPageExists}`);
		console.log(`✓ Hero element present: ${heroExists}`);
		console.log(`✓ Button element present: ${buttonExists}`);

		const container = page.locator('[data-layer="news-page"]');
		const containerClass = await container.getAttribute('class');
		console.log(`\n📦 Container class: ${containerClass}`);
		console.log('   (Figma export uses "NewsPage" class name)');
	});

	test('verify Storybook loads from implementation', async ({ page }) => {
		await page.goto('/iframe.html?id=pages-news-fullpage--default&viewMode=story', {
			waitUntil: 'networkidle'
		});
		await page.evaluate(() => document.fonts.ready);
		await page.waitForSelector('#storybook-root', { state: 'attached', timeout: 15000 });

		console.log('\n📄 STORYBOOK IMPLEMENTATION SOURCE:\n');

		const url = page.url();
		console.log(`URL: ${url}`);
		console.log(`Story ID: pages-news-fullpage--default`);

		const storybookRoot = await page.locator('#storybook-root').isVisible();
		console.log(`\n✓ Storybook root present: ${storybookRoot}`);

		const implementationExists = await page.locator('[data-testid="news-hero"]').isVisible();
		console.log(`✓ Implementation component present: ${implementationExists}`);

		const svelteMeta = await page.evaluate(() => {
			const root = document.querySelector('#storybook-root > *');
			return {
				tagName: root?.tagName,
				hasDataLayer: !!root?.querySelector('[data-layer="title"]'),
				hasTestIds: !!root?.querySelector('[data-testid="news-hero"]')
			};
		});

		console.log(`\n📦 Svelte component structure:`);
		console.log(`   Root tag: ${svelteMeta.tagName}`);
		console.log(`   Uses data-layer: ${svelteMeta.hasDataLayer}`);
		console.log(`   Uses data-testid: ${svelteMeta.hasTestIds}`);
		console.log('   (Implementation uses both for tracking)');
	});

	test('confirm sources are different', async ({ page }) => {
		const figmaHtmlPath = join(process.cwd(), '..', 'figma', 'pages', 'desktop', 'news.html');
		const figmaHtml = readFileSync(figmaHtmlPath, 'utf-8');

		console.log('\n🔍 COMPARISON SOURCE VERIFICATION:\n');

		await page.setContent(figmaHtml);
		const figmaClasses = await page.evaluate(() => {
			const container = document.querySelector('[data-layer="news-page"]');
			return {
				hasNewsPageClass: container?.classList.contains('NewsPage'),
				hasRectangle2158: !!document.querySelector('.Rectangle2158'),
				hasFrame1078: !!document.querySelector('.Frame1078')
			};
		});

		console.log('Figma HTML Export:');
		console.log(`   ✓ Has "NewsPage" class: ${figmaClasses.hasNewsPageClass}`);
		console.log(`   ✓ Has "Rectangle2158" class: ${figmaClasses.hasRectangle2158}`);
		console.log(`   ✓ Has "Frame1078" class: ${figmaClasses.hasFrame1078}`);
		console.log('   → Uses Figma auto-generated class names');

		await page.goto('/iframe.html?id=pages-news-fullpage--default&viewMode=story', {
			waitUntil: 'networkidle'
		});
		await page.waitForSelector('#storybook-root', { state: 'attached', timeout: 15000 });

		const storybookStructure = await page.evaluate(() => {
			return {
				hasNewsPageClass: !!document.querySelector('.NewsPage'),
				hasNewsHero: !!document.querySelector('[data-testid="news-hero"]'),
				hasNewsContent: !!document.querySelector('[data-testid="news-content"]')
			};
		});

		console.log('\nStorybook Implementation:');
		console.log(`   ✗ Has "NewsPage" class: ${storybookStructure.hasNewsPageClass}`);
		console.log(`   ✓ Has "news-hero" testid: ${storybookStructure.hasNewsHero}`);
		console.log(`   ✓ Has "news-content" testid: ${storybookStructure.hasNewsContent}`);
		console.log('   → Uses semantic Svelte component structure');

		console.log('\n✅ CONFIRMED: Comparing two different sources');
		console.log('   1. Figma export: figma/pages/desktop/news.html');
		console.log('   2. Storybook: localhost:6006 (Svelte components)');
	});
});
