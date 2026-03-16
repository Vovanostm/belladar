# Catalog Section — Exact Specification (Figma Node 35:1617)

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 35:1617 (Frame 1184 - Complete Catalog with Images)  
**Date**: 2026-03-13  
**Dimensions**: 1451×818px  

---

## 1. Node Hierarchy (from get_metadata)

```
Frame 1184 (35:1617) — x:-11, y:1866, 1451×818px
├── Text "Каталог" (1:678) — x:30, y:0, 308×58px
├── Text "категории" (1:679) — x:1271, y:34, 160×23px
├── Line 5 (1:690) — Divider — x:31, y:93, 1400×0px
├── 10 Tile Backgrounds (1:902–1:911) — 264×265px each
├── Product Images (1:912–1:920) — Various sizes, mix-blend-multiply/darken
├── Category Labels Row 1 (1:680, 682, 684, 686, 688) — y:432
├── Category Labels Row 2 (1:681, 683, 685, 687) — y:795
├── Secondary "категории" (1:689) — x:89, y:326
└── CTA Frame (1:941) — "Каталог" + arrow — x:1245, y:640
```

---

## 2. Exact Coordinates

### Section Title and Labels
| Node | Element | X | Y | Width | Height |
|------|---------|---|---|-------|--------|
| 1:678 | "Каталог" title | 30 | 0 | 308 | 58 |
| 1:679 | "категории" (right) | 1271 | 34 | 160 | 23 |
| 1:689 | "категории" (left) | 89 | 326 | 148 | 23 |
| 1:690 | Divider line | 31 | 93 | 1400 | 0 |

### Tile Backgrounds (264×265px each)
**Row 1 (y: 155):**
| Node | X | Color |
|------|---|-------|
| 1:902 | 31 | #ececec |
| 1:904 | 315 | #ececec |
| 1:906 | 599 | #ececec |
| 1:908 | 883 | #ececec |
| 1:910 | 1167 | #ececec |

**Row 2 (y: 518):**
| Node | X | Color |
|------|---|-------|
| 1:903 | 31 | #ececec |
| 1:905 | 315 | #ececec |
| 1:907 | 599 | #ececec |
| 1:909 | 883 | #ececec |
| 1:911 | 1167 | #ff7e2a (orange CTA) |

### Product Images
| Node | Image | X | Y | Width | Height | Blend Mode |
|------|-------|---|---|-------|--------|------------|
| 1:912 | Ladder 1 | 620 | 213 | 226 | 150 | multiply |
| 1:913 | Ladder 2 | 50 | 213 | 226 | 150 | multiply |
| 1:914 | Ladder 3 | 902 | 577 | 226 | 150 | multiply |
| 1:915 | Desk 1 | 0 | 542 | 326 | 218 | multiply |
| 1:916 | Desk 2 | 846 | 179 | 326 | 218 | multiply |
| 1:917 | Sofa 1 | 303 | 160 | 288 | 268 | normal |
| 1:918 | Sofa 2 | 588 | 518 | 288 | 268 | normal |
| 1:919 | Chair 1 | 1179 | 164 | 240 | 249 | darken, rounded-[9px] |
| 1:920 | Chair 2 | 276 | 521 | 332 | 249 | darken, rounded-[9px] |

### Category Labels
**Row 1 (y: 432):**
- Тумбы: x:31
- Столы: x:315
- Диваны: x:599
- Шкафы: x:883
- Стулья: x:1167

**Row 2 (y: 795):**
- Кресла: x:31
- Кровати: x:315
- Для ванной: x:599
- Прочее: x:883

### CTA Button (on orange tile)
| Node | Element | X | Y | Width | Height |
|------|---------|---|---|-------|--------|
| 1:941 | CTA container | 1245 | 640 | 111 | 22 |
| 1:942 | "Каталог" text | 0 | 0 | 75 | 22 |
| 1:943 | Arrow icon | 95 | 3 | 16 | 16 |

---

## 3. Typography

### Section Title (1:678) — "Каталог"
- Font: Zen Antique Regular
- Size: 80px
- Color: #191e39 (primary-dark)
- Line height: none
- Style: not-italic, whitespace-nowrap

### Label (1:679, 1:689) — "категории"
- Font: Inter Regular (1:679), Onest Regular (1:689)
- Size: 32px
- Color: #d3d3d3 (mid-gray)
- Line height: none
- Tracking: -1.28px (1:689 only)

### Category Names (1:680–1:688)
- Font: Inter Regular
- Size: 32px
- Color: #d3d3d3 (mid-gray)
- Line height: none
- Style: font-normal, not-italic, whitespace-nowrap

### CTA Text (1:942) — "Каталог"
- Font: Inter Regular
- Size: 20px
- Color: white
- Line height: 1.1
- Tracking: -0.6px

---

## 4. Colors

| Element | Color | Token |
|---------|-------|-------|
| Section title | #191e39 | `--color-primary-dark` |
| Labels | #d3d3d3 | `--color-mid-gray` |
| Tile backgrounds | #ececec | — |
| CTA tile | #ff7e2a | — |
| CTA text | white | — |
| Divider | — | `border-divider` |

---

## 5. Assets

| Asset | Node | URL |
|-------|------|-----|
| Ladder | 1:912, 1:913, 1:914 | http://localhost:3845/assets/acbe748...png |
| Desk | 1:915, 1:916 | http://localhost:3845/assets/5a6c8ecd...png |
| Sofa | 1:917, 1:918 | http://localhost:3845/assets/3a378c29...png |
| Chair | 1:919, 1:920 | http://localhost:3845/assets/d4dcdc96...png |
| Divider | 1:690 | http://localhost:3845/assets/2d4fcb15...svg |
| Arrow | 1:943 | http://localhost:3845/assets/4e3ac122...svg |

Downloaded to:
- `/images/catalog-ladder.png`
- `/images/catalog-desk.png`
- `/images/catalog-sofa.png`
- `/images/catalog-chair.png`

---

## 6. Layout Pattern

**Absolute positioning** throughout:
- Section container: relative, 1451×818px
- All children: absolute positioned at exact Figma coordinates
- Tile grid: 5 columns × 2 rows
- Column spacing: 284px (31 → 315 → 599 → 883 → 1167)
- Row spacing: 363px (155 → 518)

**Image composition**:
- Background tiles: solid colors (#ececec or #ff7e2a)
- Product images: layered on top with mix-blend modes
- Category labels: positioned below tiles

---

## 7. Implementation Notes

- Use absolute positioning for pixel-perfect layout
- Apply `mix-blend-multiply` for ladder/desk images (darkens background)
- Apply `mix-blend-darken` for chair images with `rounded-[9px]`
- Keep sofa images with normal blend mode
- Orange CTA tile (#ff7e2a) at bottom right with white text
- Arrow icon uses ArrowUpRightDiagonal component with white color

---

## 8. Validation Checklist

- [ ] Section dimensions: 1451×818px
- [ ] All 10 tiles: 264×265px at exact positions
- [ ] Product images positioned correctly with blend modes
- [ ] Typography: Zen Antique 80px (title), Inter 32px (labels)
- [ ] Colors: #191e39 (title), #d3d3d3 (labels), #ececec (tiles), #ff7e2a (CTA)
- [ ] Orange CTA tile with white "Каталог" text and arrow
- [ ] All images loaded from `/images/catalog-*.png`
