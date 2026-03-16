# Hero Section - EXACT DEEP SPECIFICATION

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 1:921 (Frame 1044)  
**Date**: March 13, 2026  
**Method**: Sequential thinking + Figma MCP deep analysis

---

## CRITICAL FINDINGS

### ⚠️ Font Loading Issue

**PROBLEM**: The project defines fonts in CSS variables but **DOES NOT LOAD THEM**.

```css
/* Defined in design-system.css */
--font-family-primary: 'Onest', system-ui, sans-serif;
--font-family-secondary: 'Inter', system-ui, sans-serif;
```

**STATUS**: 
- ❌ No font files in `app/static/fonts/`
- ❌ No `@font-face` declarations
- ❌ No Google Fonts import
- ⚠️ Browser falls back to `system-ui, sans-serif`

**IMPACT**: Typography will NOT match Figma because actual Inter and Onest fonts are not loaded.

---

## EXACT COORDINATES FROM FIGMA METADATA

### Container (Node 1:921)
```
id: 1:921
name: Frame 1044
x: 0
y: 0
width: 1440
height: 805
```

### Background (Node 1:922)
```
id: 1:922
name: Rectangle 1
x: 0
y: 0
width: 1440
height: 805
type: rounded-rectangle
```

### Subtitle (Node 1:923)
```
id: 1:923
name: "Студия мебели, декора и дизайна"
x: 137
y: 580
width: 635
height: 40
type: text
```

### CTA Container (Node 1:924)
```
id: 1:924
name: Frame 1079
x: 138
y: 642
width: 347.6293640136719
height: 18
```

#### Button 1 Container (Node 1:925)
```
id: 1:925
name: Frame 1077
x: 0 (relative to 1:924)
y: 0
width: 164.31468200683594
height: 18
```

##### Button 1 Text (Node 1:926)
```
id: 1:926
name: "Перейти в каталог"
x: 0 (relative to 1:925)
y: 0
width: 141
height: 18
type: text
```

##### Button 1 Icon (Node 1:927)
```
id: 1:927
name: Frame 136
x: 151 (relative to 1:925)
y: 2.3426575660705566
width: 13.314684867858887
height: 13.314684867858887
```

#### Button 2 Container (Node 1:930)
```
id: 1:930
name: Frame 1078
x: 198.314453125 (relative to 1:924)
y: 0
width: 149.31468200683594
height: 18
```

##### Button 2 Text (Node 1:931)
```
id: 1:931
name: "Заказать дизайн"
x: 0 (relative to 1:930)
y: 0
width: 126
height: 18
type: text
```

##### Button 2 Icon (Node 1:932)
```
id: 1:932
name: Frame 136
x: 136 (relative to 1:930)
y: 2.3426575660705566
width: 13.314684867858887
height: 13.314684867858887
```

### Registration Banner (Node 1:935)
```
id: 1:935
name: header
x: 137
y: 514
width: 497
height: 44
```

#### Banner Text (Node 1:936)
```
id: 1:936
name: "Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!"
x: 21 (relative to 1:935)
y: 16
width: 411
height: 12
type: text
```

#### Cancel Icon (Node 1:937)
```
id: 1:937
name: Icons / Cancel
x: 452 (relative to 1:935)
y: 10
width: 24
height: 24
```

### Header Overlay (Node 1:940)
```
id: 1:940
name: Frame 1093
x: 0
y: 0
width: 1440
height: 132
type: instance
```

---

## EXACT TYPOGRAPHY FROM FIGMA

### Subtitle (Node 1:923)

**From get_design_context**:
```tsx
font-['Inter:Regular',sans-serif]
font-normal
leading-none
not-italic
text-[40px]
text-right
text-white
tracking-[-1.2px]
whitespace-nowrap
```

**Exact Values**:
- Font family: **Inter**
- Font weight: **Regular (400)**
- Font style: **Normal (not italic)**
- Font size: **40px**
- Line height: **1 (none)**
- Letter spacing: **-1.2px**
- Text align: **Right**
- Color: **White (#ffffff)**
- White space: **nowrap**

### CTA Button Text (Node 1:926, 1:931)

**From get_design_context**:
```tsx
font-['Onest:Regular',sans-serif]
font-normal
leading-[1.1]
text-[16.643px]
text-white
tracking-[-0.4993px]
whitespace-nowrap
```

**Exact Values**:
- Font family: **Onest**
- Font weight: **Regular (400)**
- Font style: **Normal**
- Font size: **16.643px**
- Line height: **1.1**
- Letter spacing: **-0.4993px**
- Text align: **Left**
- Color: **White (#ffffff)**
- White space: **nowrap**

### Banner Text (Node 1:936)

**From get_design_context**:
```tsx
font-['Inter:Regular',sans-serif]
font-normal
leading-none
not-italic
text-[12px]
text-right
text-white
tracking-[-0.24px]
whitespace-nowrap
```

**Exact Values**:
- Font family: **Inter**
- Font weight: **Regular (400)**
- Font style: **Normal (not italic)**
- Font size: **12px**
- Line height: **1 (none)**
- Letter spacing: **-0.24px**
- Text align: **Right**
- Color: **White (#ffffff)**
- White space: **nowrap**

---

## SPACING CALCULATIONS

### Vertical Spacing (Y-axis)

| Element | Y Position | Height | Bottom Edge | Gap to Next |
|---------|-----------|--------|-------------|-------------|
| Hero top | 0 | — | — | — |
| Header (1:940) | 0 | 132 | 132 | — |
| Banner (1:935) | 514 | 44 | 558 | 382px from header |
| Subtitle (1:923) | 580 | 40 | 620 | 22px from banner |
| CTA (1:924) | 642 | 18 | 660 | 22px from subtitle |
| Hero bottom | 805 | — | — | 145px from CTA |

**Pattern**: 22px consistent gap between content elements (banner → subtitle → CTA)

### Horizontal Spacing (X-axis)

| Element | X Position | Width | Right Edge | Notes |
|---------|-----------|-------|------------|-------|
| Banner (1:935) | 137 | 497 | 634 | Left-aligned content |
| Subtitle (1:923) | 137 | 635 | 772 | Right-aligned text |
| CTA (1:924) | 138 | 347.629 | 485.629 | 1px offset from banner |

**Pattern**: All content starts at ~137-138px (hero content padding)

### CTA Buttons Internal Spacing

**Button 1 (Frame 1077)**:
- Text width: 141px
- Icon X position: 151px
- Gap: 151 - 141 = **10px**
- Icon width: 13.315px
- Total button width: 141 + 10 + 13.315 = **164.315px** ✓

**Button 2 (Frame 1078)**:
- Text width: 126px
- Icon X position: 136px
- Gap: 136 - 126 = **10px**
- Icon width: 13.315px
- Total button width: 126 + 10 + 13.315 = **149.315px** ✓

**Gap between buttons**:
- Button 2 X: 198.314px
- Button 1 width: 164.315px
- Gap: 198.314 - 164.315 = **34px** ✓

### Icon Vertical Centering

**Icon Y position**: 2.3426575660705566px

**Calculation**:
- Line height: 18px
- Icon height: 13.315px
- Vertical offset: (18 - 13.315) / 2 = 2.3425px ≈ **2.343px** ✓

---

## FONT LOADING SOLUTION

### Option 1: Google Fonts (Recommended)

Add to `app/src/app.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Onest:wght@400;500;600&display=swap');
```

### Option 2: Self-Hosted Fonts

1. Download Inter and Onest font files
2. Place in `app/static/fonts/`
3. Add `@font-face` declarations:

```css
@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter-Regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Onest';
  src: url('/fonts/Onest-Regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

### Option 3: Fontsource (npm package)

```bash
pnpm add @fontsource/inter @fontsource/onest
```

Then import in `app/src/app.css`:

```css
@import '@fontsource/inter/400.css';
@import '@fontsource/onest/400.css';
```

---

## COMPARISON: CURRENT vs REQUIRED

### Current Implementation Issues

| Issue | Current | Required | Fix |
|-------|---------|----------|-----|
| **Fonts** | System fallback | Inter, Onest | Load fonts via Google Fonts or Fontsource |
| **Subtitle font-size** | 40px ✓ | 40px | ✓ Correct |
| **Subtitle tracking** | -1.2px ✓ | -1.2px | ✓ Correct |
| **CTA font-size** | 16.643px ✓ | 16.643px | ✓ Correct |
| **CTA tracking** | -0.4993px ✓ | -0.4993px | ✓ Correct |
| **CTA line-height** | 1.1 ✓ | 1.1 | ✓ Correct |
| **Banner font-size** | 12px ✓ | 12px | ✓ Correct |
| **Banner tracking** | -0.24px ✓ | -0.24px | ✓ Correct |
| **Positions** | Exact ✓ | Exact | ✓ Correct |
| **Spacing** | 22px, 34px ✓ | 22px, 34px | ✓ Correct |

**Conclusion**: The ONLY issue is missing font files. All measurements, positions, and spacing are correct.

---

## VISUAL COMPARISON CHECKLIST

### Typography
- [ ] Inter font loaded and rendering
- [ ] Onest font loaded and rendering
- [ ] Subtitle: 40px Inter Regular, -1.2px tracking
- [ ] CTA buttons: 16.643px Onest Regular, -0.4993px tracking
- [ ] Banner: 12px Inter Regular, -0.24px tracking

### Positioning
- [x] Subtitle at (137, 580)
- [x] CTA container at (138, 642)
- [x] Banner at (137, 514)
- [x] 22px gaps between elements
- [x] 34px gap between CTA buttons
- [x] 10px gap within buttons

### Visual Fidelity
- [ ] Fonts match Figma screenshot
- [ ] Letter spacing visually identical
- [ ] Line heights correct
- [ ] Text alignment (right for subtitle/banner)

---

## IMPLEMENTATION STEPS

### 1. Load Fonts

Choose one method and implement:

**A. Google Fonts** (fastest):
```css
/* Add to app/src/app.css BEFORE @import "tailwindcss" */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400&family=Onest:wght@400&display=swap');
```

**B. Fontsource** (offline-first):
```bash
cd app
pnpm add @fontsource/inter @fontsource/onest
```

```css
/* Add to app/src/app.css */
@import '@fontsource/inter/400.css';
@import '@fontsource/onest/400.css';
```

### 2. Verify Font Loading

Open browser DevTools → Network tab → Filter "font" → Reload page → Verify Inter and Onest load.

### 3. Visual Comparison

1. Open http://localhost:5674
2. Open Figma screenshot side-by-side
3. Compare typography rendering
4. Verify letter spacing and line heights match

### 4. Update Specs

Document which font loading method was chosen and verify all typography matches.

---

## EXACT CSS VALUES FOR REFERENCE

### Subtitle (1:923)
```css
position: absolute;
left: 137px;
top: 580px;
width: 635px;
height: 40px;
font-family: 'Inter', system-ui, sans-serif;
font-weight: 400;
font-size: 40px;
line-height: 1;
letter-spacing: -1.2px;
color: #ffffff;
text-align: right;
white-space: nowrap;
```

### CTA Button Text (1:926, 1:931)
```css
font-family: 'Onest', system-ui, sans-serif;
font-weight: 400;
font-size: 16.643px;
line-height: 1.1;
letter-spacing: -0.4993px;
color: #ffffff;
white-space: nowrap;
```

### Banner Text (1:936)
```css
font-family: 'Inter', system-ui, sans-serif;
font-weight: 400;
font-size: 12px;
line-height: 1;
letter-spacing: -0.24px;
color: #ffffff;
text-align: right;
white-space: nowrap;
```

---

## CONCLUSION

**Root Cause**: Missing font files. The project defines Inter and Onest in CSS variables but never loads them, causing browser fallback to system fonts.

**Solution**: Load Inter and Onest fonts via Google Fonts, Fontsource, or self-hosted @font-face.

**Status**: All measurements, positions, and CSS properties are EXACT and correct. Only font loading needs to be fixed.

**Next Step**: Implement font loading and verify visual match with Figma screenshot.
