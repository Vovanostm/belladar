import { test, expect } from '@playwright/test';

test.describe('News Page - Figma Design Validation', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/iframe.html?id=pages-news-fullpage--default&viewMode=story', {
			waitUntil: 'networkidle'
		});
		await page.evaluate(() => document.fonts.ready);
		await page.waitForSelector('#storybook-root', { state: 'attached', timeout: 15000 });
		await new Promise((r) => setTimeout(r, 500));
	});

	test('Hero Image - Dimensions (Figma: 1440×400)', async ({ page }) => {
		const hero = page.locator('[data-testid="news-hero"]');
		await expect(hero).toBeVisible();
		const box = await hero.boundingBox();
		expect(box?.width).toBe(1440);
		expect(box?.height).toBe(400);
		console.log('✓ Hero: 1440×400px matches Figma');
	});

	test('Article Date - Position and Typography (Figma: 136px left, 14px Inter)', async ({
		page
	}) => {
		const date = page.locator('[data-layer="date"]');
		await expect(date).toBeVisible();

		const box = await date.boundingBox();
		expect(box?.x).toBe(136);

		const fontSize = await date.evaluate((el) => window.getComputedStyle(el).fontSize);
		const fontFamily = await date.evaluate((el) => window.getComputedStyle(el).fontFamily);
		const lineHeight = await date.evaluate((el) => window.getComputedStyle(el).lineHeight);

		expect(fontSize).toBe('14px');
		expect(fontFamily).toMatch(/Inter/i);
		expect(lineHeight).toBe('16px');

		console.log('✓ Date: 14px Inter, line-height 16px, left 136px matches Figma');
	});

	test('Article Title - Position, Width and Typography (Figma: 1166×auto, 136px left, 36px Zen Antique)', async ({
		page
	}) => {
		const title = page.locator('[data-layer="title"]');
		await expect(title).toBeVisible();

		const box = await title.boundingBox();
		expect(box?.width).toBe(1166);
		expect(box?.x).toBe(136);

		const fontSize = await title.evaluate((el) => window.getComputedStyle(el).fontSize);
		const fontFamily = await title.evaluate((el) => window.getComputedStyle(el).fontFamily);
		const lineHeight = await title.evaluate((el) => window.getComputedStyle(el).lineHeight);

		expect(fontSize).toBe('36px');
		expect(fontFamily).toMatch(/Zen.?Antique/i);
		expect(lineHeight).toBe('40px');

		console.log(
			'✓ Title: 1166px wide, 36px Zen Antique, line-height 40px, left 136px matches Figma'
		);
	});

	test('Article Content - Width, Position and Typography (Figma: 1166px, 136px left, 14px Inter, line-height 20px)', async ({
		page
	}) => {
		const content = page.locator('[data-layer="body"]');
		await expect(content).toBeVisible();

		const box = await content.boundingBox();
		expect(box?.width).toBe(1166);
		expect(box?.x).toBe(136);

		const fontSize = await content.evaluate((el) => window.getComputedStyle(el).fontSize);
		const fontFamily = await content.evaluate((el) => window.getComputedStyle(el).fontFamily);
		const lineHeight = await content.evaluate((el) => window.getComputedStyle(el).lineHeight);

		expect(fontSize).toBe('14px');
		expect(fontFamily).toMatch(/Inter/i);
		expect(lineHeight).toBe('20px');

		console.log('✓ Content: 1166px wide, 14px Inter, line-height 20px, left 136px matches Figma');
	});

	test('Back Button - Position and Styling (Figma: 136px left, orange #d9812b)', async ({
		page
	}) => {
		const button = page.locator('[data-testid="back-button"]');
		await expect(button).toBeVisible();

		const container = page.locator('[data-layer="back-button-container"]');
		const containerBox = await container.boundingBox();
		expect(containerBox?.x).toBe(136);

		const bgColor = await button.evaluate((el) => window.getComputedStyle(el).backgroundColor);
		expect(bgColor).toMatch(/rgb\(217,\s*129,\s*43\)/);

		const fontSize = await button.evaluate((el) => window.getComputedStyle(el).fontSize);
		const fontFamily = await button.evaluate((el) => window.getComputedStyle(el).fontFamily);

		expect(fontSize).toBe('16px');
		expect(fontFamily).toMatch(/Onest/i);

		console.log('✓ Back Button: left 136px, 16px Onest, orange bg matches Figma');
	});

	test('Popular Products Section - Position (Figma: 20px left, 48px title)', async ({ page }) => {
		const section = page.locator('[data-testid="popular-products"]');
		await expect(section).toBeVisible();

		const box = await section.boundingBox();
		expect(box?.x).toBe(20);

		const title = page.locator('[data-layer="section-title"]');
		const titleFontSize = await title.evaluate((el) => window.getComputedStyle(el).fontSize);
		const titleFontFamily = await title.evaluate((el) => window.getComputedStyle(el).fontFamily);
		const titleLineHeight = await title.evaluate((el) => window.getComputedStyle(el).lineHeight);

		expect(titleFontSize).toBe('48px');
		expect(titleFontFamily).toMatch(/Zen.?Antique/i);
		expect(titleLineHeight).toBe('50px');

		console.log('✓ Popular Products: left 20px, 48px Zen Antique title matches Figma');
	});

	test('Popular Products Grid - Layout (Figma: 4 cards in row, gap 20px)', async ({ page }) => {
		const products = page.locator('[data-layer="products-grid"] > div');
		const count = await products.count();
		expect(count).toBe(4);

		const firstProduct = products.nth(0);
		const firstBox = await firstProduct.boundingBox();
		expect(firstBox?.width).toBe(335);

		const secondProduct = products.nth(1);
		const secondBox = await secondProduct.boundingBox();
		const gap = (secondBox?.x || 0) - ((firstBox?.x || 0) + (firstBox?.width || 0));
		expect(Math.abs(gap - 20)).toBeLessThan(5);

		console.log('✓ Products Grid: 4 cards × 335px, gap 20px matches Figma');
	});

	test('Full Page Layout - Vertical Flow (check key vertical positions)', async ({ page }) => {
		const hero = page.locator('[data-testid="news-hero"]');
		const title = page.locator('[data-layer="title"]');
		const backButton = page.locator('[data-layer="back-button-container"]');
		const products = page.locator('[data-testid="popular-products"]');

		const heroBox = await hero.boundingBox();
		const titleBox = await title.boundingBox();
		const backButtonBox = await backButton.boundingBox();
		const productsBox = await products.boundingBox();

		console.log('\n📏 Vertical Flow:');
		console.log(`   Hero at y=${heroBox?.y}`);
		console.log(
			`   Title at y=${titleBox?.y} (${(titleBox?.y || 0) - (heroBox?.y || 0)}px below hero)`
		);
		console.log(
			`   Back Button at y=${backButtonBox?.y} (${(backButtonBox?.y || 0) - (titleBox?.y || 0)}px below title)`
		);
		console.log(
			`   Products at y=${productsBox?.y} (${(productsBox?.y || 0) - (backButtonBox?.y || 0)}px below button)\n`
		);

		const heroToTitle = (titleBox?.y || 0) - ((heroBox?.y || 0) + (heroBox?.height || 0));
		expect(heroToTitle).toBeGreaterThan(50);
		expect(heroToTitle).toBeLessThan(200);

		console.log('✓ Vertical spacing follows logical flow');
	});
});
