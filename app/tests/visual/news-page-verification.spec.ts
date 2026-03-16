import { test, expect } from '@playwright/test';

test.describe('News Page - Figma Pixel-Perfect Verification', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/news/trends-2025');
		await page.waitForLoadState('networkidle');
	});

	test('Hero Image - Dimensions', async ({ page }) => {
		const hero = page.locator('[data-testid="news-hero"]');
		await expect(hero).toBeVisible();

		const box = await hero.boundingBox();
		expect(box?.width).toBe(1440);
		expect(box?.height).toBe(400);

		console.log('✓ Hero dimensions: 1440×400px');
	});

	test('Hero Image - Position', async ({ page }) => {
		const hero = page.locator('[data-testid="news-hero"]');
		const box = await hero.boundingBox();

		expect(box?.y).toBeGreaterThanOrEqual(132);
		expect(box?.y).toBeLessThanOrEqual(136);

		console.log(`✓ Hero position: top=${box?.y}px (expected ~132px below header)`);
	});

	test('Article Content - Container Width', async ({ page }) => {
		const content = page.locator('[data-testid="news-content"]');
		await expect(content).toBeVisible();

		const box = await content.boundingBox();
		expect(box?.width).toBe(1166);

		console.log('✓ Content width: 1166px');
	});

	test('Article Content - Left Offset', async ({ page }) => {
		const content = page.locator('[data-testid="news-content"]');
		const box = await content.boundingBox();

		expect(box?.x).toBeGreaterThanOrEqual(134);
		expect(box?.x).toBeLessThanOrEqual(138);

		console.log(`✓ Content left offset: ${box?.x}px (expected 136px)`);
	});

	test('Article Title - Typography', async ({ page }) => {
		const title = page.locator('[data-layer="title"]');
		await expect(title).toBeVisible();

		const fontSize = await title.evaluate((el) => 
			window.getComputedStyle(el).fontSize
		);
		const fontFamily = await title.evaluate((el) => 
			window.getComputedStyle(el).fontFamily
		);
		const lineHeight = await title.evaluate((el) => 
			window.getComputedStyle(el).lineHeight
		);
		const color = await title.evaluate((el) => 
			window.getComputedStyle(el).color
		);

		expect(fontSize).toBe('36px');
		expect(fontFamily).toMatch(/Zen.?Antique/i);
		expect(lineHeight).toBe('40px');
		expect(color).toBe('rgb(28, 28, 28)');

		console.log('✓ Title typography: 36px Zen Antique, 40px line-height, #1c1c1c');
	});

	test('Article Date - Typography', async ({ page }) => {
		const date = page.locator('[data-layer="date"]');
		await expect(date).toBeVisible();

		const fontSize = await date.evaluate((el) => 
			window.getComputedStyle(el).fontSize
		);
		const fontFamily = await date.evaluate((el) => 
			window.getComputedStyle(el).fontFamily
		);

		expect(fontSize).toBe('14px');
		expect(fontFamily).toContain('Inter');

		console.log('✓ Date typography: 14px Inter');
	});

	test('Article Body - Typography', async ({ page }) => {
		const body = page.locator('[data-layer="body"]');
		await expect(body).toBeVisible();

		const fontSize = await body.evaluate((el) => 
			window.getComputedStyle(el).fontSize
		);
		const lineHeight = await body.evaluate((el) => 
			window.getComputedStyle(el).lineHeight
		);
		const whiteSpace = await body.evaluate((el) => 
			window.getComputedStyle(el).whiteSpace
		);

		expect(fontSize).toBe('14px');
		expect(lineHeight).toBe('20px');
		expect(whiteSpace).toBe('pre-line');

		console.log('✓ Body typography: 14px Inter, 20px line-height, pre-line');
	});

	test('Back Button - Styling', async ({ page }) => {
		const button = page.locator('[data-testid="back-button"]');
		await expect(button).toBeVisible();

		const bgColor = await button.evaluate((el) => 
			window.getComputedStyle(el).backgroundColor
		);
		const fontSize = await button.evaluate((el) => 
			window.getComputedStyle(el).fontSize
		);
		const padding = await button.evaluate((el) => 
			window.getComputedStyle(el).padding
		);

		expect(bgColor).toBe('rgb(217, 129, 43)');
		expect(fontSize).toBe('16px');
		expect(padding).toBe('16px 20px');

		console.log('✓ Button styling: #d9812b background, 16px font, 16px 20px padding');
	});

	test('Back Button - Position', async ({ page }) => {
		const content = page.locator('[data-testid="news-content"]');
		const button = page.locator('[data-layer="back-button-container"]');
		
		const contentBox = await content.boundingBox();
		const buttonBox = await button.boundingBox();

		if (contentBox && buttonBox) {
			const gap = buttonBox.y - (contentBox.y + contentBox.height);
			expect(gap).toBeGreaterThanOrEqual(220);
			expect(gap).toBeLessThanOrEqual(226);

			console.log(`✓ Button position: ${gap}px below content (expected 223px)`);
		}
	});

	test('Popular Products - Section Title', async ({ page }) => {
		const section = page.locator('[data-testid="popular-products"]');
		await expect(section).toBeVisible();

		const title = section.locator('h2');
		const fontSize = await title.evaluate((el) => 
			window.getComputedStyle(el).fontSize
		);
		const fontFamily = await title.evaluate((el) => 
			window.getComputedStyle(el).fontFamily
		);

		expect(fontSize).toBe('48px');
		expect(fontFamily).toMatch(/Zen.?Antique/i);
		await expect(title).toHaveText('Популярные товары');

		console.log('✓ Products title: 48px Zen Antique, "Популярные товары"');
	});

	test('Popular Products - Grid Layout', async ({ page }) => {
		const grid = page.locator('[data-layer="products-grid"]');
		await expect(grid).toBeVisible();

		const products = grid.locator('> div');
		const count = await products.count();

		expect(count).toBe(4);

		const firstProduct = products.nth(0);
		const width = await firstProduct.evaluate((el) => 
			window.getComputedStyle(el).width
		);

		expect(width).toBe('335px');

		console.log('✓ Products grid: 4 cards, 335px width each');
	});

	test('Complete Page Flow', async ({ page }) => {
		await expect(page.locator('header')).toBeVisible();
		
		const hero = page.locator('[data-testid="news-hero"]');
		await expect(hero).toBeVisible();
		
		const content = page.locator('[data-testid="news-content"]');
		await expect(content).toBeVisible();
		
		const button = page.locator('[data-testid="back-button"]');
		await expect(button).toBeVisible();
		
		const products = page.locator('[data-testid="popular-products"]');
		await expect(products).toBeVisible();
		
		await expect(page.locator('footer')).toBeVisible();

		console.log('✓ Complete page flow: Header → Hero → Content → Button → Products → Footer');
	});

	test('Navigation - All Article Slugs', async ({ page }) => {
		const slugs = [
			'trends-2025',
			'choosing-furniture',
			'minimalist-decor',
			'color-psychology',
			'lighting-design',
			'small-space-tricks',
			'eco-materials',
			'bedroom-design'
		];

		for (const slug of slugs) {
			await page.goto(`/news/${slug}`);
			await page.waitForLoadState('networkidle');
			
			await expect(page.locator('[data-testid="news-hero"]')).toBeVisible();
			await expect(page.locator('[data-testid="news-content"]')).toBeVisible();
			
			console.log(`✓ Article loaded: ${slug}`);
		}
	});

	test('Navigation - 404 Handling', async ({ page }) => {
		const response = await page.goto('/news/invalid-slug-does-not-exist');
		
		expect(response?.status()).toBe(404);
		
		console.log('✓ 404 handling works for invalid slugs');
	});

	test('SEO - Meta Tags', async ({ page }) => {
		await page.goto('/news/trends-2025');
		
		const title = await page.title();
		expect(title).toContain('Тренды интерьерного дизайна 2025');
		expect(title).toContain('Белледар');
		
		const description = await page.locator('meta[name="description"]').getAttribute('content');
		expect(description).toBeTruthy();
		
		console.log(`✓ SEO meta tags: title="${title.substring(0, 40)}..."`);
	});

	test('Visual Comparison - Screenshot', async ({ page }) => {
		await page.goto('/news/trends-2025');
		await page.waitForLoadState('networkidle');
		
		await page.setViewportSize({ width: 1440, height: 2400 });
		
		const screenshot = await page.screenshot({ fullPage: true });
		expect(screenshot).toBeTruthy();
		
		console.log('✓ Full page screenshot captured for manual comparison');
	});
});
