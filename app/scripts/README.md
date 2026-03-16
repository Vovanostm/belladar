# Scripts Organization

## Structure

```
scripts/
├── pixel-perfect/           # Pixel-perfect validation & correction
│   ├── verify-all-components.mjs
│   ├── component-correction-loop.mjs
│   ├── orchestrate-component-validation.mjs
│   ├── storybook-visual-test.mjs
│   ├── download-figma-sections.mjs
│   └── resize-figma-baselines-to-implementation-height.mjs
├── figma/                   # Figma data extraction & mapping
│   ├── extract-all-figma-components.mjs
│   ├── download-figma-fixtures.mjs
│   ├── download-figma-via-mcp.mjs
│   ├── generate-component-screenshots.mjs
│   ├── generate-component-tests.mjs
│   └── map-components.mjs
├── utils/                   # General utilities
│   ├── asset-pipeline.mjs
│   ├── bitrix-test-connection.mjs
│   ├── cache-clear.mjs
│   ├── download-figma-images.sh
│   ├── download-figma-via-curl.sh
│   └── optimize-images.sh
└── archive/                 # Deprecated scripts (kept for reference)
    ├── download-figma-fresh-baselines.mjs
    ├── generate-figma-baselines.mjs
    ├── replace-fixtures-from-figma-exports.mjs
    └── update-figma-baseline.mjs
```

## Pixel-Perfect Scripts

### `verify-all-components.mjs`
Component verification against Figma baselines via Storybook.

```bash
pnpm run verify:components
```

### `component-correction-loop.mjs`
Automated iterative correction for visual test failures (max 5 cycles).

```bash
pnpm run correction-loop
```

### `orchestrate-component-validation.mjs`
Full orchestration: analysis → screenshots → mapping → tests → correction.

```bash
FIGMA_ACCESS_TOKEN=xxx pnpm run orchestrate:components
```

### `storybook-visual-test.mjs`
Professional Storybook-based visual testing with AI analysis.

```bash
node scripts/pixel-perfect/storybook-visual-test.mjs
```

### `download-figma-sections.mjs`
Download section screenshots via Figma MCP (preferred method).

```bash
pnpm run figma:sync-sections
pnpm run figma:sync-sections --sections=hero,about
```

### `resize-figma-baselines-to-implementation-height.mjs`
Fix baseline height mismatches by extending with background padding.

```bash
pnpm run figma:resize-baselines
pnpm run figma:resize-baselines --dry-run
```

## Figma Scripts

### `extract-all-figma-components.mjs`
Extract all components from Figma file → `figma/specs/nodes/*.json`

```bash
FIGMA_ACCESS_TOKEN=xxx pnpm run figma:extract-all
```

### `download-figma-fixtures.mjs`
Download full page screenshots via REST API.

```bash
FIGMA_ACCESS_TOKEN=xxx pnpm run figma:download
```

### `generate-component-screenshots.mjs`
Generate Figma screenshots for all components.

```bash
FIGMA_ACCESS_TOKEN=xxx pnpm run figma:component-screenshots
```

### `generate-component-tests.mjs`
Generate Playwright test files for components.

```bash
pnpm run figma:generate-component-tests
```

### `map-components.mjs`
Map Figma nodes to Svelte component files.

```bash
pnpm run figma:map-components
```

## Utils

### `asset-pipeline.mjs`
Extract and optimize assets from Figma HTML exports.

```bash
pnpm run asset-pipeline
pnpm run asset-pipeline --dry-run
```

### `bitrix-test-connection.mjs`
Test Bitrix24 API connection.

```bash
pnpm run bitrix:test
```

### `cache-clear.mjs`
Clear Redis cache.

```bash
pnpm run cache:clear
```

## Archived Scripts

Scripts in `archive/` are kept for reference but superseded by newer implementations:

- `download-figma-fresh-baselines.mjs` → Use `download-figma-sections.mjs` instead
- `generate-figma-baselines.mjs` → Use `download-figma-fixtures.mjs` instead
- `replace-fixtures-from-figma-exports.mjs` → Intermediate step in old workflow
- `update-figma-baseline.mjs` → Manual instruction stub
