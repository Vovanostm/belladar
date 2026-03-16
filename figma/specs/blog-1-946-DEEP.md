# Blog Section — Deep Specification (Figma Node 1:946)

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 1:946 (Frame 1110)  
**Component**: Blog — 3 blog cards  
**Date**: 2026-03-13

---

## 1. Node Hierarchy (from get_metadata)

```
Frame 1110 (1:946) — x:20, y:6802, 1400×422px
├── Frame 127 (1:947) — Blog card 1 — x:0, y:135, 453×287px
│   ├── Rectangle 15 (1:948) — Image — 453×234px
│   └── Frame 164 (1:949) — Text block — x:0, y:250, 453×37px
│       ├── Text "01.01.2025" (1:950)
│       └── Text "Название статьи" (1:951)
├── Frame 1082 (1:952) — Blog card 2 — x:473, y:135, 453×287px
├── Frame 1083 (1:957) — Blog card 3 — x:947, y:135, 453×287px
├── Frame 1066 (1:962) — Label + arrow — x:0, y:34, 367×24px
│   ├── Text "актуальные новости" (1:963)
│   └── Frame 1063 (1:964) — Arrow icon — 24×24px
├── Text "Блог" (1:967) — x:1214, y:0, 186×58px
└── Line 5 (1:968) — Divider — x:0, y:92, 1400×0px
```

---

## 2. Exact Coordinates (relative to section origin 0,0)

| Node | Element | X | Y | Width | Height |
|------|---------|---|---|-------|--------|
| 1:946 | Section frame | 0 | 0 | 1400 | 422 |
| 1:967 | Title "Блог" | 1214 | 0 | 186 | 58 |
| 1:962 | Label "актуальные новости" + icon | 0 | 34 | 367 | 24 |
| 1:968 | Divider | 0 | 92 | 1400 | ~0 |
| 1:947 | Blog card 1 | 0 | 135 | 453 | 287 |
| 1:952 | Blog card 2 | 473 | 135 | 453 | 287 |
| 1:957 | Blog card 3 | 947 | 135 | 453 | 287 |
| — | Card image | 0 | 0 | 453 | 234 |
| — | Card text block | 0 | 250 | 453 | 37 |

**Card spacing**: 20px horizontal gap (473 - 453 = 20, 947 - 473 - 453 = 21)

---

## 3. Typography (from get_design_context)

| Node | Text | Font | Size | Weight | Color | Line height |
|------|------|------|------|--------|-------|-------------|
| 1:967 | Блог | Zen Antique Regular | 80px | — | #1b203d | none |
| 1:963 | актуальные новости | Inter Regular | 32px | normal | #d3d3d3 | none |
| 1:950, 955, 960 | 01.01.2025 | Inter Regular | 12px | normal | #8a8a8a | 1.2 |
| 1:951, 956, 961 | Название статьи | Inter Regular | 16px | normal | #191e39 | 1.2 |

---

## 4. Spacing

| Element | Value |
|---------|-------|
| Gap between blog cards | 20px |
| Gap image → text block | 16px |
| Gap date → title | 4px |
| Label Y offset | 34px |
| Divider Y | 92px |
| Cards top Y | 135px |

---

## 5. Text Nodes (All)

| Node | Text |
|------|------|
| 1:967 | Блог |
| 1:963 | актуальные новости |
| 1:950, 955, 960 | 01.01.2025 |
| 1:951, 956, 961 | Название статьи |

*Note: "Название статьи" = "Article title" (placeholder).*

---

## 6. Asset URLs (from get_design_context)

| Asset | URL |
|-------|-----|
| Blog image 1 (Rectangle 15) | https://www.figma.com/api/mcp/asset/75e5d8d1-c646-417e-ad57-f8f5562f1805 |
| Blog image 2 (Rectangle 16) | https://www.figma.com/api/mcp/asset/896656af-fb35-49e7-977b-4a3538c78d2e |
| Blog image 3 (Rectangle 17) | https://www.figma.com/api/mcp/asset/a9a0a962-baa5-4dac-9dfb-f73513c889d7 |
| Arrow icon (Frame 1063) | https://www.figma.com/api/mcp/asset/f4578099-adb8-46ab-b09c-cd1f95167f74 |
| Divider (Line 5) | https://www.figma.com/api/mcp/asset/412293bb-ba93-4aa2-9a4c-0e90fbdeeb21 |

*Assets expire in 7 days — download to `app/static/images/` for production.*

---

## 7. Design Tokens Mapping

| Figma Value | Design System Token |
|-------------|---------------------|
| #1b203d | `--color-primary-dark` (≈ #191e39) |
| #191e39 | `--color-primary-dark` |
| #d3d3d3 | Mid gray (label) |
| #8a8a8a | Light gray (date) |
| 80px title | `--font-size-h1-fluid` |

---

## 8. Card Structure (per blog card)

```
Card (453×287px)
├── Image (453×234px) — object-cover, rounded
└── Text block (0, 250) — 453×37px, flex-col, gap 4px
    ├── Date — 12px, #8a8a8a
    └── Title — 16px, #191e39
```

---

## 9. Header Layout

- **Left**: "актуальные новости" + arrow icon (gap 20px)
- **Right**: "Блог" (Zen Antique 80px, right-aligned)
- **Divider**: Full width at y=92px
