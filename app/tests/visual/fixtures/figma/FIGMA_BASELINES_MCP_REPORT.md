# Figma Baselines — MCP get_screenshot Capture Report

**Date**: 2026-03-14  
**Method**: Figma MCP `get_screenshot` (plugin-figma-figma)  
**File Key**: DJBC63r2JueF1NbN1TxFzK

---

## Capture Status

| Section | Node ID | Status | Dimensions | Target Path |
|---------|---------|--------|------------|-------------|
| Hero | 1:921 | ✅ Captured | 1440×805px | `desktop/hero.png` |
| Catalog | 35:1617 | ✅ Captured | ~1440×818px | `desktop/catalog.png` |
| About | 1:691 | ✅ Captured | 1402×833px | `desktop/about.png` |

---

## MCP Limitation

The Figma MCP `get_screenshot` tool returns images for display in the agent context. **The raw image bytes are not exposed in a format that allows programmatic save to disk** from the agent. The MCP protocol returns image content for display, not for file I/O.

---

## Options to Obtain Baselines

### Option A: REST API (requires token)

```bash
FIGMA_TOKEN=xxx pnpm run figma:fresh-baselines
```

Saves to `app/tests/visual/fixtures/figma/desktop/{hero,catalog,about}.png`.

### Option B: Manual save from MCP display

When the agent displays the screenshots in chat, right-click each image → Save image as → save to the fixture paths above.

### Option C: Figma Desktop MCP

If using `user-figma-desktop` MCP with Figma Desktop app open, select each node and call `get_screenshot` — then manually save the displayed images.

---

## Expected Dimensions (from Figma spec)

- **Hero**: 1440×805px (includes Header)
- **Catalog**: ~1440×818px (light theme, white bg, dark text)
- **About**: 1402×833px (white bg, absolute positioning)

These are the official Figma exports — no resizing or padding. Source of truth for visual validation.
