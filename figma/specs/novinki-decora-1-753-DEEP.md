# Novinki Decora Section — Deep Specification (Figma Node 1:753)

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 1:753 (Frame 1098)  
**Component**: Novinki Decora — 4 product cards  
**Date**: 2026-03-13

---

## 1. Node Hierarchy (from get_metadata)

```
Frame 1098 (1:753) — x:20, y:3837, 1402×656px
├── Text "Новинки декора" (1:754) — x:1, y:0, 638×58px
├── Frame 1065 (1:755) — CTA "Декор" + arrow — x:1258, y:33, 142×24px
│   ├── Text "Декор" (1:756) — x:0, y:0.5, 98×23px
│   └── Frame 1064 (1:757) — Arrow icon — x:118, y:0, 24×24px
├── Line 11 (1:760) — Divider — x:0, y:93, 1400×0px
└── Frame 1061 (1:761) — Product grid — x:1, y:129, 1401×527px
    ├── Frame 1054 (1:762) — Card 1 — x:0, y:0, 335×527px
    │   ├── Rectangle 2144 (1:763) — Image — 335×435px
    │   └── Frame 1048 (1:764) — Text block — 335×81px
    │       ├── Text "40 000 ₽" (1:765)
    │       ├── Text "Кресло фабрика Vittorio Grifoni" (1:767)
    │       └── Frame 1046 (1:768) — "Кресла арт.2061"
    │           ├── Text "Кресла" (1:769)
    │           └── Text "арт.2061" (1:770)
    ├── Frame 1055 (1:771) — Card 2 — x:355, y:0, 335×527px
    ├── Frame 1056 (1:780) — Card 3 — x:710, y:0, 335×527px
    └── Frame 1057 (1:789) — Card 4 — x:1065, y:0, 336×527px
```

---

## 2. Exact Coordinates (relative to section origin 0,0)

| Node | Element | X | Y | Width | Height |
|------|---------|---|---|-------|--------|
| 1:753 | Section frame | 0 | 0 | 1402 | 656 |
| 1:754 | Title "Новинки декора" | 1 | 0 | 638 | 58 |
| 1:755 | CTA "Декор" + icon | 1258 | 33 | 142 | 24 |
| 1:760 | Divider line | 0 | 93 | 1400 | ~0 |
| 1:761 | Product grid | 1 | 129 | 1401 | 527 |
| 1:762 | Product card 1 | 0 | 0 | 335 | 527 |
| 1:771 | Product card 2 | 355 | 0 | 335 | 527 |
| 1:780 | Product card 3 | 710 | 0 | 335 | 527 |
| 1:789 | Product card 4 | 1065 | 0 | 336 | 527 |
| — | Card image | 0 | 0 | 335 | 435 |
| — | Card text block | 0 | 446 | 335 | 81 |

**Grid spacing**: 20px gap between cards (`gap-[20px]`)

---

## 3. Typography (from get_design_context)

| Node | Text | Font | Size | Weight | Color | Line height |
|------|------|------|------|--------|-------|-------------|
| 1:754 | Новинки декора | Zen Antique Regular | 80px | — | #191e39 | none |
| 1:756 | Декор | Inter Regular | 32px | normal | #d3d3d3 | none |
| 1:765 | 40 000 ₽ | Inter Semi Bold | 16px | semibold | #191e39 | 1.1 |
| 1:767 | Product name | Inter Regular | 16px | normal | #191e39 | 1.1 |
| 1:769 | Кресла | Inter Regular | 12px | normal | #191e39 | 1.1 |
| 1:770 | арт.2061 | Inter Regular | 12px | normal | #a5a5a5 | 1.1 |

---

## 4. Spacing

| Element | Value |
|---------|-------|
| Gap between product cards | 20px |
| Gap image → text block | 11px |
| Gap price → name | 16px |
| Gap name → category | 16px |
| Gap category ↔ art.no | 10px |
| Title → CTA vertical offset | 33px |
| Divider Y | 93px |
| Grid top Y | 129px |

---

## 5. Text Nodes (All)

| Node | Text |
|------|------|
| 1:754 | Новинки декора |
| 1:756 | Декор |
| 1:765, 774, 783, 792 | 40 000 ₽ |
| 1:767, 776, 785, 794 | Кресло фабрика Vittorio Grifoni |
| 1:769, 778, 787, 796 | Кресла |
| 1:770, 779, 788, 797 | арт.2061 |

*Note: Product names and categories are placeholders — replace with dynamic data.*

---

## 6. Asset URLs (from get_design_context)

| Asset | URL |
|-------|-----|
| Product image 1 (Rectangle 2144) | https://www.figma.com/api/mcp/asset/51879fad-7228-4497-885d-2bc24fb374b5 |
| Product image 2 (Rectangle 2145) | https://www.figma.com/api/mcp/asset/6c3993b1-ec34-4bd0-b5df-e90c912be54d |
| Product image 3 (Rectangle 2146) | https://www.figma.com/api/mcp/asset/2b1b933a-960e-4d26-a2a2-33178e0441af |
| Product image 4 (Rectangle 2147) | https://www.figma.com/api/mcp/asset/55d5bbf6-e11f-44da-b6ea-1f7a09b9b3e5 |
| Arrow icon (Frame 1064) | https://www.figma.com/api/mcp/asset/0c761ac3-82e1-4127-af76-2bb5356fc490 |
| Divider line (Line 11) | https://www.figma.com/api/mcp/asset/f0e4f373-dab5-40f0-bfbc-1406dd6d46fc |

*Assets expire in 7 days — download to `app/static/images/` for production.*

---

## 7. Design Tokens Mapping

| Figma Value | Design System Token |
|-------------|---------------------|
| #191e39 | `--color-primary-dark` |
| #d3d3d3 | Mid gray (secondary text) |
| #a5a5a5 | Light gray (tertiary) |
| 80px title | `--font-size-h1-fluid` |
| 20px gap | Standard grid gap |

---

## 8. Card Structure (per product)

```
Card (335×527px)
├── Image (335×435px) — object-cover, rounded
└── Text block (0, 446) — 335×81px
    ├── Price — 16px semibold, #191e39
    ├── Name — 16px regular, #191e39
    └── Category + art — 12px, gap 10px (category #191e39, art #a5a5a5)
```
