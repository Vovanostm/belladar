# Hero CTA Buttons Container - Figma Node 1:924

**Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-924  
**Parent**: Hero Section (1:921)  
**Components**: `app/src/lib/components/Hero.svelte`  
**Status**: ✅ Implemented (March 12, 2026)

---

## Complete Node Hierarchy

```
1:924 Frame 1079 (CTA buttons container)
├── 1:925 Frame 1077 (Button 1: "Перейти в каталог")
│   ├── 1:926 Text "Перейти в каталог"
│   └── 1:927 Frame 136 (Arrow icon)
└── 1:930 Frame 1078 (Button 2: "Заказать дизайн")
    ├── 1:931 Text "Заказать дизайн"
    └── 1:932 Frame 136 (Arrow icon)
```

---

## Exact Coordinates and Dimensions

### Container (1:924 - Frame 1079)

| Property | Value | Notes |
|----------|-------|-------|
| **X** | 138px | From left edge of Hero |
| **Y** | 642px | From top of Hero |
| **Width** | 347.63px | Total width of both buttons + gap |
| **Height** | 18px | Line height of text |

### Button 1 (1:925 - Frame 1077)

| Property | Value | Notes |
|----------|-------|-------|
| **X** | 0 | Relative to container |
| **Y** | 0 | Relative to container |
| **Width** | 164.31px | Text + gap + icon |
| **Height** | 18px | Matches container |

#### Button 1 Text (1:926)

| Property | Value | Notes |
|----------|-------|-------|
| **X** | 0 | Left edge of button |
| **Y** | 0 | Top edge |
| **Width** | 141px | "Перейти в каталог" |
| **Height** | 18px | Line height |

#### Button 1 Arrow Icon (1:927 - Frame 136)

| Property | Value | Notes |
|----------|-------|-------|
| **X** | 151px | 141px text + 10px gap |
| **Y** | 2.34px | Vertically centered (18 - 13.31) / 2 |
| **Width** | 13.31px | Icon size |
| **Height** | 13.31px | Icon size |

### Button 2 (1:930 - Frame 1078)

| Property | Value | Notes |
|----------|-------|-------|
| **X** | 198.31px | 164.31 + 34px gap |
| **Y** | 0 | Relative to container |
| **Width** | 149.31px | Text + gap + icon |
| **Height** | 18px | Matches container |

#### Button 2 Text (1:931)

| Property | Value | Notes |
|----------|-------|-------|
| **X** | 0 | Left edge of button |
| **Y** | 0 | Top edge |
| **Width** | 126px | "Заказать дизайн" |
| **Height** | 18px | Line height |

#### Button 2 Arrow Icon (1:932 - Frame 136)

| Property | Value | Notes |
|----------|-------|-------|
| **X** | 136px | 126px text + 10px gap |
| **Y** | 2.34px | Vertically centered |
| **Width** | 13.31px | Icon size |
| **Height** | 13.31px | Icon size |

---

## Gap and Spacing Analysis

| Spacing | Value | Location |
|---------|-------|----------|
| **Gap between buttons** | 34px | Between Frame 1077 and Frame 1078 |
| **Gap within button** | 10px | Between text and arrow icon |
| **Icon vertical offset** | 2.34px | Centers 13.31px icon in 18px line |

**Verification**:
- Button 1 width: 141 + 10 + 13.31 = 164.31px ✓
- Button 2 width: 126 + 10 + 13.31 = 149.31px ✓
- Container width: 164.31 + 34 + 149.31 = 347.63px ✓

---

## Typography Specifications

### Button Text (both 1:926 and 1:931)

| Property | Value | CSS Equivalent |
|----------|-------|----------------|
| **Font** | Onest Regular | `font-family: 'Onest', sans-serif` |
| **Size** | 16.643px | `font-size: 16.643px` |
| **Weight** | 400 (Regular) | `font-weight: 400` |
| **Line height** | 1.1 | `line-height: 1.1` |
| **Letter spacing** | -0.4993px | `letter-spacing: -0.4993px` |
| **Color** | White | `color: #ffffff` |
| **Whitespace** | nowrap | `white-space: nowrap` |

---

## Arrow Icon (Frame 136) Specifications

### Dimensions

| Property | Value |
|----------|-------|
| **Width** | 13.315px |
| **Height** | 13.315px |
| **ViewBox** | 0 0 14.979 14.979 |

### SVG Structure (from Figma export)

```svg
<svg preserveAspectRatio="none" width="100%" height="100%" viewBox="0 0 14.979 14.979" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M0.832168 0.832168L14.1469 14.1469" stroke="currentColor" stroke-width="1.66434" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14.1469 0.832168V14.1469H0.832168" stroke="currentColor" stroke-width="1.66434" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

**Design**: Arrow-up-right diagonal (↗) — two strokes forming right angle.

---

## Asset URLs

| Asset | Figma MCP URL | Local Path | Expiry |
|-------|---------------|------------|--------|
| **Arrow icon (Frame 136)** | `https://www.figma.com/api/mcp/asset/c0f49391-2c9e-40ef-a778-ef03d1253cee` | `/images/icons/arrow-frame136.svg` | 7 days (Figma URLs) |

**Note**: The asset has been downloaded to `app/static/images/icons/arrow-frame136.svg`. The project uses `ArrowUpRightDiagonal.svelte` component which matches this design.

---

## Svelte Implementation Code

### Current Implementation (Hero.svelte)

```svelte
<!-- CTA Buttons - Figma: (138, 642), gap 34px -->
<div class="absolute left-[138px] top-[642px] flex gap-[34px] items-center">
  <a
    href="/catalog"
    class="flex items-center gap-2.5 text-white transition-opacity hover:opacity-80 font-sans"
    style="font-size: 16.643px; letter-spacing: -0.4993px; line-height: 1.1;"
  >
    <span>Перейти в каталог</span>
    <ArrowUpRightDiagonal class="shrink-0 w-[13.315px] h-[13.315px]" />
  </a>
  <a
    href="#contact"
    class="flex items-center gap-2.5 text-white transition-opacity hover:opacity-80 font-sans"
    style="font-size: 16.643px; letter-spacing: -0.4993px; line-height: 1.1;"
  >
    <span>Заказать дизайн</span>
    <ArrowUpRightDiagonal class="shrink-0 w-[13.315px] h-[13.315px]" />
  </a>
</div>
```

### Alternative: Using Downloaded SVG Asset

```svelte
<div class="absolute left-[138px] top-[642px] flex gap-[34px] items-center">
  <a
    href="/catalog"
    class="flex items-center gap-2.5 text-white transition-opacity hover:opacity-80 font-sans"
    style="font-size: 16.643px; letter-spacing: -0.4993px; line-height: 1.1;"
  >
    <span>Перейти в каталог</span>
    <img src="/images/icons/arrow-frame136.svg" alt="" class="shrink-0 w-[13.315px] h-[13.315px]" />
  </a>
  <a
    href="#contact"
    class="flex items-center gap-2.5 text-white transition-opacity hover:opacity-80 font-sans"
    style="font-size: 16.643px; letter-spacing: -0.4993px; line-height: 1.1;"
  >
    <span>Заказать дизайн</span>
    <img src="/images/icons/arrow-frame136.svg" alt="" class="shrink-0 w-[13.315px] h-[13.315px]" />
  </a>
</div>
```

**Recommendation**: Use `ArrowUpRightDiagonal.svelte` component (current) — it supports `currentColor` for hover states and matches the Figma design.

---

## Design Context Reference (React + Tailwind)

From `get_design_context` for node 1:924:

```tsx
<div className="content-stretch flex gap-[34px] items-center relative size-full">
  <div className="content-stretch flex gap-[10px] items-center relative shrink-0">
    <p className="font-['Onest:Regular',sans-serif] font-normal leading-[1.1] text-[16.643px] text-white tracking-[-0.4993px] whitespace-nowrap">
      Перейти в каталог
    </p>
    <div className="relative shrink-0 size-[13.315px]">
      <img alt="" className="block max-w-none size-full" src={imgFrame136} />
    </div>
  </div>
  <div className="content-stretch flex gap-[10px] items-center relative shrink-0">
    <p className="font-['Onest:Regular',sans-serif] font-normal leading-[1.1] text-[16.643px] text-white tracking-[-0.4993px] whitespace-nowrap">
      Заказать дизайн
    </p>
    <div className="relative shrink-0 size-[13.315px]">
      <img alt="" className="block max-w-none size-full" src={imgFrame136} />
    </div>
  </div>
</div>
```

---

## Validation Checklist

- [x] Container at (138px, 642px)
- [x] Gap between buttons: 34px
- [x] Gap within button (text to icon): 10px (`gap-2.5` = 10px)
- [x] Typography: Onest Regular 16.643px, tracking -0.4993px, line-height 1.1
- [x] Arrow icon: 13.315×13.315px
- [x] Arrow asset downloaded to `/images/icons/arrow-frame136.svg`
- [x] White text color
- [x] Hover: opacity 0.8

---

**Specification Date**: 2026-03-12  
**Figma Node**: 1:924 (Frame 1079 - CTA buttons container)  
**Child Nodes**: 1:925, 1:926, 1:927, 1:930, 1:931, 1:932
