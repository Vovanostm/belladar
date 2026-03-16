import { test, expect } from '@playwright/test';

/**
 * Новинки Section Visual Regression Test
 * 
 * Validates pixel-perfect implementation against Figma spec.
 * Baseline established: 2026-03-15
 * 
 * Figma Frame 1099 - Spec:
 * - Title: Zen Antique 80px/80px #191E39
 * - Brand: Inter 32px/32px #D3D3D3
 * - Divider: 1px #D3D3D3
 * - Layout: 3 cards × 452px, gap 20px, total 1396px in 1400px container
 */

test.describe('Новинки Section', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('http://localhost:5674');
		await page.waitForLoadState('networkidle');
	});

	test('matches Figma design at desktop (1440px)', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });

		const section = page.locator('[data-testid="novinki"]');
		await section.waitFor({ state: 'visible' });
		await section.scrollIntoViewIfNeeded();

		// Wait for images to load
		await page.waitForTimeout(1000);

		await expect(section).toHaveScreenshot('novinki-desktop.png', {
			maxDiffPixels: 100, // Allow minor rendering differences
			threshold: 0.05
		});
	});

	test('has correct typography', async ({ page }) => {
		const section = page.locator('[data-testid="novinki"]');
		await section.scrollIntoViewIfNeeded();

		// Title styles
		const title = section.locator('h2');
		await expect(title).toHaveCSS('font-size', '80px');
		await expect(title).toHaveCSS('line-height', '80px');
		await expect(title).toHaveCSS('color', 'rgb(25, 30, 57)'); // #191E39

		// Brand link styles
		const brand = section.locator('a[href="/brands/vittorio-grifoni"]');
		await expect(brand).toHaveCSS('font-size', '32px');
		await expect(brand).toHaveCSS('line-height', '32px');
		await expect(brand).toHaveCSS('color', 'rgb(211, 211, 211)'); // #D3D3D3

		// Verify Inter font (font-secondary)
		const brandFont = await brand.evaluate(el => window.getComputedStyle(el).fontFamily);
		expect(brandFont).toContain('Inter');
	});

	test('has correct layout', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });

		const section = page.locator('[data-testid="novinki"]');
		await section.scrollIntoViewIfNeeded();

		// Section dimensions
		const sectionBox = await section.boundingBox();
		expect(sectionBox?.width).toBe(1400);

		// All 3 cards in one row
		const cards = section.locator('a.group');
		const cardCount = await cards.count();
		expect(cardCount).toBe(3);

		// Get Y positions of all cards
		const card0 = await cards.nth(0).boundingBox();
		const card1 = await cards.nth(1).boundingBox();
		const card2 = await cards.nth(2).boundingBox();

		expect(card0?.y).toBeDefined();
		expect(card1?.y).toBeDefined();
		expect(card2?.y).toBeDefined();

		// All cards should be in same row (same Y position within 5px tolerance)
		expect(Math.abs(card0!.y - card1!.y)).toBeLessThan(5);
		expect(Math.abs(card1!.y - card2!.y)).toBeLessThan(5);

		// Card widths should be 452px
		expect(card0?.width).toBe(452);
		expect(card1?.width).toBe(452);
		expect(card2?.width).toBe(452);
	});

	test('has correct divider', async ({ page }) => {
		const section = page.locator('[data-testid="novinki"]');
		await section.scrollIntoViewIfNeeded();

		const divider = section.locator('.w-full.h-px').first();
		
		await expect(divider).toHaveCSS('height', '1px');
		await expect(divider).toHaveCSS('background-color', 'rgb(211, 211, 211)'); // #D3D3D3
	});

	test('renders product cards correctly', async ({ page }) => {
		const section = page.locator('[data-testid="novinki"]');
		await section.scrollIntoViewIfNeeded();

		const cards = section.locator('a.group');

		// Verify all 3 products render
		await expect(cards).toHaveCount(3);

		// Each card has image, price, name, category
		for (let i = 0; i < 3; i++) {
			const card = cards.nth(i);
			await expect(card.locator('img')).toBeVisible();
			await expect(card.locator('p').first()).toContainText('₽'); // Price
		}
	});

	test('is responsive on mobile (375px)', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 667 });

		const section = page.locator('[data-testid="novinki"]');
		await section.scrollIntoViewIfNeeded();

		// Cards should stack on mobile
		const cards = section.locator('a.group');
		const card0 = await cards.nth(0).boundingBox();
		const card1 = await cards.nth(1).boundingBox();

		expect(card0?.y).toBeDefined();
		expect(card1?.y).toBeDefined();

		// Cards should be in different rows (Y positions differ significantly)
		expect(Math.abs(card0!.y - card1!.y)).toBeGreaterThan(100);

		await expect(section).toHaveScreenshot('novinki-mobile.png', {
			maxDiffPixels: 100,
			threshold: 0.05
		});
	});
});
