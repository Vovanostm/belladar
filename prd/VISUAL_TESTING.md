# Visual Testing Strategy

This document describes the visual regression testing approach for the Belledar project, including Playwright pixel comparison, Storybook integration, correction workflows, and required dependencies.

---

## 1. Visual Regression Testing Strategy

### Overview

Visual tests compare implementation screenshots against reference images using **pixelmatch** for pixel-by-pixel diff calculation. References can be Figma exports or previously approved implementation screenshots.

### Playwright + Pixelmatch

- **Library**: `pixelmatch` for diff calculation, `pngjs` for PNG parsing
- **Flow**: Capture screenshot → load reference → compare → assert diff percentage
- **Diff output**: Failed comparisons save diff images to `test-results/visual-diffs/{viewport}/{section}/diff.png`

### Figma Screenshots as Baselines

Figma screenshots serve as the source of truth for pixel-perfect validation:

| Location | Purpose |
|----------|---------|
| `app/tests/visual/fixtures/figma/desktop/` | Desktop (1440px) reference images |
| `app/tests/visual/fixtures/figma/mobile/` | Mobile (375px) reference images |

**Naming**: `{section}.png` (e.g., `header.png`, `hero.png`, `catalog.png`)

**Obtaining Figma baselines**:
1. Use Figma MCP `get_screenshot` for specific nodes
2. Run `pnpm run figma:download` to fetch fixtures via script
3. Manually copy exports to `fixtures/figma/{viewport}/`

### Threshold Configuration

| Context | Threshold | Purpose |
|---------|------------|---------|
| Section-level (pixel-perfect) | **0.05%** | Strict validation for production-ready sections |
| Full-page analysis | **2%** | Initial analysis, deviation reporting |
| Figma comparison (reporting) | **5%** | Informational; does not fail tests |

Configure in `app/tests/visual/utils/visual-test.ts`:

```typescript
const result = compareImages(actualBuffer, expectedBuffer, {
  threshold: 0.05,  // 0.05% max diff for pixel-perfect
  diffOutputDir,
  diffImageName: 'diff.png',
});
```

### Test Organization Structure

```
app/tests/
├── visual/
│   ├── fixtures/
│   │   └── figma/
│   │       ├── desktop/          # 1440×900 references
│   │       │   ├── header.png
│   │       │   ├── hero.png
│   │       │   └── ...
│   │       └── mobile/           # 375×667 references
│   │           ├── header.png
│   │           └── ...
│   ├── utils/
│   │   ├── compare.ts           # pixelmatch wrapper
│   │   └── visual-test.ts       # captureSection, assertVisualMatch
│   ├── sections/                # Homepage section tests
│   │   ├── header.spec.ts
│   │   ├── hero.spec.ts
│   │   ├── catalog.spec.ts
│   │   └── ...
│   ├── pages/                   # Full-page tests
│   │   ├── catalog.spec.ts
│   │   └── product-detail.spec.ts
│   ├── components/              # Component-level tests
│   │   └── mobile-menu.spec.ts
│   └── figma-comparison.spec.ts # Full-page vs Figma (reporting)
├── storybook/
│   └── sections.spec.ts         # Storybook story screenshots
└── functional/
    └── qa-manual.spec.ts
```

---

## 2. Storybook Integration

### Component-Level Isolation

Storybook provides isolated rendering of components without full page context. Visual tests run against Storybook at `http://localhost:6006`.

**Config**: `app/playwright-storybook.config.ts`

### Visual Test Stories

Tag stories intended for visual regression with `tags: ['visual-test']`:

```svelte
<!-- Header.stories.svelte -->
<script lang="ts">
  import type { Meta, StoryObj } from '@storybook/svelte';
  import Header from './Header.svelte';

  const meta: Meta<typeof Header> = {
    component: Header,
    tags: ['visual-test'],
  };
  export default meta;

  type Story = StoryObj<typeof Header>;

  export const Default: Story = {};
  export const Mobile: Story = {
    parameters: { viewport: { defaultViewport: 'mobile1' } },
  };
</script>
```

### Viewport Configuration

| Project | Width | Height | Device |
|---------|-------|--------|--------|
| desktop | 1440 | 900 | Desktop Chrome |
| mobile | 375 | 667 | iPhone 15 |

Defined in `playwright-storybook.config.ts`:

```typescript
projects: [
  {
    name: 'desktop',
    use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
  },
  {
    name: 'mobile',
    use: { ...devices['iPhone 15'], viewport: { width: 375, height: 667 } },
  },
],
```

### Linking to Figma Nodes

Document Figma node IDs in story metadata for traceability:

```svelte
const meta: Meta<typeof Header> = {
  component: Header,
  tags: ['visual-test'],
  parameters: {
    figma: {
      nodeId: '1:247',
      fileKey: 'DJBC63r2JueF1NbN1TxFzK',
    },
  },
};
```

**Figma URL**: `https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247`

---

## 3. Correction Loop Protocol

### Deviation Report Format

When visual tests fail, generate a structured report in `_audit-reports/` or `figma/specs/`:

```json
{
  "timestamp": "2026-03-13T10:30:00Z",
  "overall_pass": false,
  "sections": [
    {
      "section": "header",
      "viewport": "desktop",
      "diffPercent": 1.82,
      "status": "FAIL",
      "diffImagePath": "test-results/visual-diffs/desktop/header/diff.png",
      "actualImagePath": "test-results/artifacts/...",
      "baselinePath": "tests/visual/fixtures/figma/desktop/header.png",
      "deviations": [
        {
          "region": "top-left (0-400px × 0-100px)",
          "issue": "Logo size mismatch",
          "specValue": "216×61.71px",
          "suspectedActual": "216×62px",
          "nodeId": "1:921",
          "severity": "P1",
          "fix": "Check logo dimensions in Header.svelte"
        }
      ]
    }
  ],
  "summary": {
    "totalSections": 9,
    "passing": 7,
    "failing": 2,
    "avgDiffPercent": 0.95
  }
}
```

### Deep Inspection Workflow

For each failing section (diff > threshold):

1. **Examine diff image** — Red/yellow regions indicate mismatched pixels
2. **Map regions to Figma** — Use `figma/specs/{component}-{nodeId}.md` and node coordinates
3. **Compare spec vs implementation** — Check CSS in component files
4. **Identify exact property** — Font-size, color, spacing, etc.
5. **Document fix** — Add to deviation report with file path and line reference

### Fix Iteration Cycles

1. **Report** — Generate deviation report with actionable fixes
2. **Fix** — Apply changes to components (component-builder or developer)
3. **Re-run** — `pnpm run test:visual`
4. **Re-validate** — Check diff images; repeat until all pass
5. **Max cycles** — 3 fix cycles per component before escalation

### Quality Thresholds

| Severity | Diff % | Action |
|----------|--------|--------|
| PASS | < 0.05% | Accept; no action |
| P2 Polish | 0.05%–1% | Optional fix; document |
| P1 Structural | 1%–2% | Fix before merge |
| P0 Critical | > 2% | Block merge; must fix |

---

## 4. Test Execution Workflow

### Setup

```bash
cd app
pnpm install
```

Ensure dev server and Storybook can start (used by Playwright `webServer`).

### Baseline Generation

**Option A — From implementation** (capture current state as baseline):

```bash
UPDATE_SNAPSHOTS=1 pnpm run test:visual
```

**Option B — From Figma** (copy Figma exports):

```bash
pnpm run figma:download
# or manually copy to tests/visual/fixtures/figma/{desktop,mobile}/
```

### Running Visual Tests

```bash
# Section + page + component visual tests (dev server)
pnpm run test:visual

# Storybook visual tests
pnpm run test:storybook

# Update Storybook snapshots
pnpm run test:storybook:update

# Full-page Figma comparison (reporting only)
pnpm run test tests/visual/figma-comparison.spec.ts
```

### Analyzing Diff Images

1. **Location**: `app/test-results/visual-diffs/{viewport}/{section}/diff.png`
2. **Colors**: Red = differing pixels; compare with `actual` screenshot
3. **Regions**: Use diff to identify which area of the component differs
4. **Cross-reference**: Check `figma/specs/` for expected values

### Applying Fixes

1. Open component file referenced in deviation report
2. Update CSS/Tailwind to match Figma spec
3. Run `pnpm run test:visual` to verify
4. If passing, run `pnpm run check` before commit

---

## 5. Required Dependencies

### Playwright

```json
{
  "devDependencies": {
    "@playwright/test": "^1.58.2",
    "playwright": "^1.58.2"
  }
}
```

### Storybook

```json
{
  "devDependencies": {
    "@storybook/addon-docs": "^10.2.17",
    "@storybook/sveltekit": "^10.2.17",
    "storybook": "^10.2.17"
  }
}
```

### Image Comparison

```json
{
  "devDependencies": {
    "pixelmatch": "^7.1.0",
    "pngjs": "^7.0.0"
  }
}
```

### Install

```bash
pnpm add -D @playwright/test playwright pixelmatch pngjs
pnpm add -D @storybook/sveltekit storybook
```

---

## Code Examples

### Section Visual Test

```typescript
// app/tests/visual/sections/header.spec.ts
import { test, expect } from '@playwright/test';
import { captureSection, assertVisualMatch, type Viewport } from '../utils/visual-test.js';

const SECTION = 'header';

test.describe(`Header section`, () => {
  test('matches reference', async ({ page }, testInfo) => {
    const viewport = testInfo.project.name as Viewport;
    const actualBuffer = await captureSection(page, SECTION, viewport);
    const result = assertVisualMatch(actualBuffer, SECTION, viewport, {
      updateSnapshots: process.env.UPDATE_SNAPSHOTS === '1',
    });
    expect(result.passed, `Diff ${result.diffPercentage.toFixed(4)}% exceeds 0.05%`).toBe(true);
  });
});
```

### Custom Pixelmatch Comparison

```typescript
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const img1 = PNG.sync.read(actualBuffer);
const img2 = PNG.sync.read(expectedBuffer);
const diff = new PNG({ width: img1.width, height: img1.height });

const numDiffPixels = pixelmatch(
  img1.data,
  img2.data,
  diff.data,
  img1.width,
  img1.height,
  { threshold: 0.1 }
);

const diffPercentage = (numDiffPixels / (img1.width * img1.height)) * 100;
expect(diffPercentage).toBeLessThan(2.0);
```

### Section Selectors

Ensure components have `data-testid` for targeting:

```typescript
// app/tests/visual/utils/visual-test.ts
export const SECTION_SELECTORS: Record<string, string> = {
  header: '[data-testid="header"]',
  hero: '[data-testid="hero"]',
  catalog: '[data-testid="catalog"]',
  // ...
};
```

---

## Command Reference

| Command | Purpose |
|---------|---------|
| `pnpm run test:visual` | Run section/page/component visual tests |
| `pnpm run test:visual:update` | Update baselines (with `UPDATE_SNAPSHOTS=1`) |
| `pnpm run test:storybook` | Run Storybook visual tests |
| `pnpm run test:storybook:update` | Update Storybook snapshots |
| `pnpm run test:report` | Open Playwright HTML report |
| `pnpm run figma:download` | Download Figma fixtures to `fixtures/figma/` |

---

## References

- [AGENTS.md](../AGENTS.md) — Pixel-perfect validation workflow
- [figma/specs/](../figma/specs/) — Figma node specifications
- [.cursor/agents/visual-validator.md](../.cursor/agents/visual-validator.md) — Visual QA agent instructions
