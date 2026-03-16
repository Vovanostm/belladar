import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { compareImages } from '../../visual/utils/compare.js';

const FIGMA_BASELINE = join(process.cwd(), '..', 'figma', 'screenshots', 'components', '1-717.png');

test.describe('Novinki - Component-Level Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 500));
  });

  test('matches Figma node 1:717', async ({ page }) => {
    const locator = page.locator('[data-testid="novinki"]').first();
    await locator.scrollIntoViewIfNeeded();
    await locator.waitFor({ state: 'visible', timeout: 10_000 });

    const buffer = await locator.screenshot({ type: 'png' });
    if (!buffer) throw new Error(`Failed to capture screenshot for [data-testid="novinki"]`);

    if (!existsSync(FIGMA_BASELINE)) {
      test.skip(true, `Figma baseline not found: ${FIGMA_BASELINE}. Run: FIGMA_ACCESS_TOKEN=xxx pnpm run figma:component-screenshots`);
      return;
    }

    const expectedBuffer = readFileSync(FIGMA_BASELINE);
    const result = compareImages(Buffer.from(buffer), expectedBuffer, {
      threshold: 0.5,
      pixelThreshold: 0.2,
      diffOutputDir: join(process.cwd(), 'test-results', 'component-diffs', 'Novinki'),
      diffImageName: 'Novinki-1-717-diff.png',
    });

    expect(result.passed, `Component diff ${result.diffPercentage.toFixed(4)}% exceeds 0.5%`).toBe(true);
  });
});
