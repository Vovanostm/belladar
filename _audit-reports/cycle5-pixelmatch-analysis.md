# Cycle 5 — Pixelmatch Analysis Report

**Date**: 2026-03-13  
**Implementation**: http://localhost:5674  
**Viewport**: 1440×900

---

## Executive Summary

| Metric | Result |
|--------|--------|
| Figma screenshots | **Requires FIGMA_ACCESS_TOKEN** — MCP returns display-only images |
| Implementation screenshots | ✅ Present at `app/test-results/cycle3/` |
| Pixelmatch script | ✅ Ready — run with token to download and compare |
| Current comparison | **SKIP** — Figma screenshots not yet fetched |

---

## MCP vs REST API for Figma Screenshots

**Figma MCP `get_screenshot`**:
- Returns images for display in the chat/IDE
- Raw PNG bytes cannot be extracted programmatically from the MCP response
- Useful for visual inspection, not for automated pixelmatch

**Figma REST API** (used by pixelmatch script):
- `GET https://api.figma.com/v1/images/{fileKey}?ids={nodeId}&format=png`
- Requires `FIGMA_ACCESS_TOKEN` (Figma → Settings → Personal access tokens)
- Returns temporary URLs to download PNG files

---

## Results (Current Run)

| Section | Diff % | Status | Issues |
|---------|--------|--------|--------|
| hero | — | SKIP | Missing Figma screenshot |
| aboutus | — | SKIP | Missing Figma screenshot |
| catalog | — | SKIP | Missing Figma screenshot |
| newarrivals | — | SKIP | Missing Figma screenshot |
| newdecor | — | SKIP | Missing Figma screenshot |
| portfolio | — | SKIP | Missing Figma screenshot |
| contacts | — | SKIP | Missing Figma screenshot |
| blog | — | SKIP | Missing Figma screenshot |
| footer | — | SKIP | Missing Figma screenshot |

**Overall**: 0/9 sections compared — run with `FIGMA_ACCESS_TOKEN` to fetch Figma screenshots and get actual diff percentages.

---

## How to Run Actual Figma Comparison

### Step 1: Obtain Figma Token

1. Open Figma → Settings → Personal access tokens
2. Create a token with read access
3. Copy the token value

### Step 2: Download Figma Screenshots and Run Pixelmatch

```bash
cd app

# Option A: Single command (pixelmatch downloads + compares)
FIGMA_ACCESS_TOKEN=your_token_here node scripts/cycle5-pixelmatch.mjs

# Option B: Download first, then compare
FIGMA_ACCESS_TOKEN=your_token_here node scripts/download-cycle5-figma.mjs
node scripts/cycle5-pixelmatch.mjs
```

### Step 3: Review Results

- **Results JSON**: `_audit-reports/cycle5-pixelmatch-results.json`
- **Diff images**: `app/test-results/cycle5/diffs/diff-{section}.png` (red pixels = differences)

---

## Threshold Criteria

| Diff % | Status | Action |
|--------|--------|--------|
| <0.5% | PASS | Anti-aliasing only — acceptable |
| 0.5–2% | REVIEW | Minor — review diff image |
| 2–5% | MODERATE | Fix recommended |
| >5% | FAIL | Fix required |

---

## Figma Node IDs (9 Sections)

| Section | Node ID |
|---------|---------|
| Hero | 1:921 |
| AboutUs | 1:691 |
| Catalog | 35:1617 |
| NewArrivals | 1:717 |
| NewDecor | 1:753 |
| Portfolio | 1:647 |
| Contacts | 1:798 |
| Blog | 1:946 |
| Footer | 1:818 |

---

## Sections >2% (Fix Required) — Template

*After running with token, populate this section for any section with >2% diff.*

### {Section} — {Diff%}%

**Diff image**: `app/test-results/cycle5/diffs/diff-{section}.png`  
**Visual analysis**: [describe red-highlighted areas]  
**Root cause**: [spacing/color/font/effect]  
**Fix**:
```
File: {path}
Line: {N}
OLD: {code}
NEW: {code}
```

---

## Scripts

| Script | Purpose |
|--------|---------|
| `app/scripts/cycle5-pixelmatch.mjs` | Download (if token set) + compare + generate diffs |
| `app/scripts/download-cycle5-figma.mjs` | Download only — saves to `test-results/cycle5/figma/` |

---

## Success Criteria (Mission)

| Criterion | Status |
|-----------|--------|
| 9 Figma screenshots fetched and saved | ⏳ Requires `FIGMA_ACCESS_TOKEN` |
| Pixelmatch script run successfully | ✅ Yes |
| Results JSON generated | ✅ Yes (`cycle5-pixelmatch-results.json`) |
| Diff images created | ⏳ After Figma screenshots available |
| Report with concrete fixes | ⏳ After comparison with real Figma data |

---

## Next Steps

1. [ ] Set `FIGMA_ACCESS_TOKEN` (Figma → Settings → Personal access tokens)
2. [ ] Run `cd app && FIGMA_ACCESS_TOKEN=xxx node scripts/cycle5-pixelmatch.mjs`
3. [ ] Review `cycle5-pixelmatch-results.json` for diff percentages
4. [ ] For sections >2%: open `test-results/cycle5/diffs/diff-{section}.png` and document fixes
5. [ ] Update this report with actual diff percentages and fix recommendations
