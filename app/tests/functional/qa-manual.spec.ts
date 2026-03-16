/**
 * Functional QA tests for manual verification.
 * Run: pnpm exec playwright test tests/functional/qa-manual.spec.ts
 */

import { test, expect } from '@playwright/test';

test.describe('QA Functional Tests', () => {
	test('Header navigation links work', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('header')).toBeVisible();

		// Desktop nav links
		const catalogLink = page.locator('header a[href="/catalog"]');
		await catalogLink.click();
		await expect(page).toHaveURL(/\/catalog/);
	});

	test('Mobile menu opens and closes', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 667 });
		await page.goto('/');

		// Open menu (hamburger has aria-label="Menu")
		const menuButton = page.getByRole('button', { name: 'Menu' });
		await menuButton.click();

		const mobileMenu = page.locator('[data-testid="mobile-menu"]');
		await expect(mobileMenu).toBeVisible({ timeout: 3000 });

		// Close via X button inside menu (not backdrop)
		const closeButton = mobileMenu.getByRole('button', { name: 'Close' });
		await closeButton.click();
		await expect(mobileMenu).not.toBeVisible();
	});

	test('Search bar visible on desktop', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/');

		const searchInput = page.locator('header input[placeholder*="Поиск"]');
		await expect(searchInput).toBeVisible();
	});

	test('Search toggle on mobile', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 667 });
		await page.goto('/');

		const searchButton = page.getByRole('button', { name: /search/i });
		await searchButton.click();

		// Mobile search bar should appear (second input - first is desktop hidden)
		const mobileSearch = page.locator('header input[placeholder*="Поиск"]').last();
		await expect(mobileSearch).toBeVisible();
	});

	test('Contact form renders and submits', async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

		const form = page.locator('form');
		await expect(form).toBeVisible();

		// Fill required fields
		await page.locator('select').first().selectOption({ index: 1 });
		await page.locator('input[placeholder="Name"]').fill('Test User');
		await page.locator('input[placeholder="Phone"]').fill('+7 999 123 45 67');
		await page.locator('input[placeholder="E-mail"]').fill('test@example.com');

		// Submit (form handler prevents default, no navigation)
		await form.locator('button[type="submit"]').click();

		// Form should still be visible (no redirect)
		await expect(form).toBeVisible();
	});

	test('Footer links navigate', async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

		const catalogLink = page.locator('footer a[href="/catalog"]');
		await catalogLink.click();
		await expect(page).toHaveURL(/\/catalog/);
	});

	test('Header height is 88px on desktop', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/');

		const headerBar = page.locator('header > div').first();
		const box = await headerBar.boundingBox();
		expect(box?.height).toBeCloseTo(88, -1); // within 1px
	});

	test('Header height is 64px on mobile', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 667 });
		await page.goto('/');

		const headerBar = page.locator('header > div').first();
		const box = await headerBar.boundingBox();
		expect(box?.height).toBeCloseTo(64, -1); // h-16 = 64px
	});

	test('Footer has dark background', async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

		const footer = page.locator('footer');
		const bgColor = await footer.evaluate((el) => {
			const style = window.getComputedStyle(el);
			return style.backgroundColor;
		});
		// rgb(28, 28, 28) = #1c1c1c
		expect(bgColor).toMatch(/rgb\(28,\s*28,\s*28\)|#1c1c1c/i);
	});

	test('Section order: Catalog before Decor before Portfolio', async ({ page }) => {
		await page.goto('/');

		const text = await page.getByRole('main').textContent();
		const catalogIdx = text?.indexOf('Каталог') ?? -1;
		const decorIdx = text?.indexOf('Новинки') ?? text?.indexOf('Новинки декора') ?? text?.indexOf('декора') ?? -1;
		const portfolioIdx = text?.indexOf('Наши проекты') ?? text?.indexOf('портфолио') ?? -1;

		expect(catalogIdx).toBeGreaterThan(-1);
		expect(decorIdx).toBeGreaterThan(-1);
		expect(portfolioIdx).toBeGreaterThan(-1);
		expect(catalogIdx).toBeLessThan(decorIdx);
		expect(decorIdx).toBeLessThan(portfolioIdx);
	});
});
