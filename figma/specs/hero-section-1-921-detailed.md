# Hero Section - Detailed Analysis (Figma Node 1:921)

**Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-921  
**Node ID**: 1:921 (Frame 1044)  
**Dimensions**: 1440×805px  
**Date**: 2026-03-12

---

## Complete Node Hierarchy

```
Frame 1044 (1:921) - 1440×805px
├── Rectangle 1 (1:922) - Background image with overlay
│   └── Position: (0, 0), Size: 1440×805px
│
├── Text "Студия мебели, декора и дизайна" (1:923)
│   └── Position: (137, 580), Size: 635×40px
│
├── Frame 1079 (1:924) - CTA Buttons Container
│   ├── Position: (138, 642), Size: 347.63×18px
│   ├── Gap: 34px between buttons
│   │
│   ├── Frame 1077 (1:925) - "Перейти в каталог" button
│   │   ├── Position: (0, 0) relative to parent
│   │   ├── Size: 164.31×18px
│   │   ├── Text (1:926): "Перейти в каталог"
│   │   │   └── Position: (0, 0), Size: 141×18px
│   │   └── Frame 136 (1:927) - Arrow icon
│   │       └── Position: (151, 2.34), Size: 13.31×13.31px
│   │
│   └── Frame 1078 (1:930) - "Заказать дизайн" button
│       ├── Position: (198.31, 0) relative to parent
│       ├── Size: 149.31×18px
│       ├── Text (1:931): "Заказать дизайн"
│       │   └── Position: (0, 0), Size: 126×18px
│       └── Frame 136 (1:932) - Arrow icon
│           └── Position: (136, 2.34), Size: 13.31×13.31px
│
├── Frame "header" (1:935) - Registration Banner
│   ├── Position: (137, 514), Size: 497×44px
│   ├── Text (1:936): "Зарегистрируйтесь на сайте..."
│   │   └── Position: (21, 16) relative to parent, Size: 411×12px
│   └── Icons / Cancel (1:937)
│       └── Position: (452, 10) relative to parent, Size: 24×24px
│
└── Frame 1093 (1:940) - Header Component
    └── Position: (0, 0), Size: 1440×132px
```

---

## Node 1:923 - Subtitle "Студия мебели, декора и дизайна"

### Position Analysis
- **Absolute X**: 137px from left edge
- **Absolute Y**: 580px from top edge
- **Width**: 635px
- **Height**: 40px

### Typography Specifications
- **Font**: Inter Regular
- **Size**: 40px
- **Weight**: 400 (Regular)
- **Tracking**: -1.2px
- **Line height**: 1 (none)
- **Color**: White (#ffffff)
- **Alignment**: Right-aligned text
- **Whitespace**: nowrap (single line)

### Layout Properties
- **Display**: Block text element
- **Position**: Absolute positioning within hero container
- **Z-index**: Above background, below header

### CSS Transform (from Figma)
```css
transform: translateX(-100%);
left: calc(50% + 52px);
```

**Analysis**: This creates a right-aligned effect where:
1. Element is positioned at `left: calc(50% + 52px)` (52px right of center)
2. Then shifted left by its full width (`translateX(-100%)`)
3. Result: Text appears right-aligned, ending at the 52px-right-of-center point

**Simplified positioning**:
- The text ends at X = 720px + 52px = 772px (center + 52px)
- Text width is 635px
- So text starts at X = 772px - 635px = 137px ✅ (matches Figma X coordinate)

---

## Node 1:924 - CTA Buttons Container (Frame 1079)

### Position Analysis
- **Absolute X**: 138px from left edge
- **Absolute Y**: 642px from top edge
- **Width**: 347.63px (auto-sized by content)
- **Height**: 18px
- **Gap**: 34px between child frames

### Layout Properties
- **Display**: Flex
- **Direction**: Row (horizontal)
- **Align**: Center
- **Gap**: 34px

### Child Nodes

#### Node 1:925 - "Перейти в каталог" Button (Frame 1077)
- **Position**: (0, 0) relative to parent (1:924)
- **Absolute position**: (138, 642)
- **Size**: 164.31×18px
- **Gap**: 10px between text and icon

**Text (1:926)**:
- Position: (0, 0) relative to button frame
- Size: 141×18px
- Font: Onest Regular
- Size: 16.643px
- Tracking: -0.4993px
- Line height: 1.1
- Color: White

**Arrow Icon (1:927)**:
- Position: (151, 2.34) relative to button frame
- Size: 13.31×13.31px
- Vertical offset: 2.34px (centered vertically)

#### Node 1:930 - "Заказать дизайн" Button (Frame 1078)
- **Position**: (198.31, 0) relative to parent (1:924)
- **Absolute position**: (138 + 198.31 = 336.31, 642)
- **Size**: 149.31×18px
- **Gap**: 10px between text and icon

**Text (1:931)**:
- Position: (0, 0) relative to button frame
- Size: 126×18px
- Font: Onest Regular
- Size: 16.643px
- Tracking: -0.4993px
- Line height: 1.1
- Color: White

**Arrow Icon (1:932)**:
- Position: (136, 2.34) relative to button frame
- Size: 13.31×13.31px
- Vertical offset: 2.34px (centered vertically)

---

## Node 1:935 - Registration Banner

### Position Analysis
- **Absolute X**: 137px from left edge
- **Absolute Y**: 514px from top edge
- **Width**: 497px
- **Height**: 44px

### Visual Properties
- **Border**: 1px solid rgba(255,255,255,0.2)
- **Border radius**: 50px (pill shape)
- **Background**: Transparent
- **Padding**: 21px horizontal, 1px vertical

### Layout Properties
- **Display**: Flex
- **Direction**: Row
- **Align**: Center
- **Justify**: Center
- **Gap**: 20px

### Child Nodes

#### Text (1:936) - Banner Message
- **Position**: (21, 16) relative to parent
- **Absolute position**: (158, 530)
- **Size**: 411×12px
- **Text**: "Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!"
- **Font**: Inter Regular
- **Size**: 12px
- **Tracking**: -0.24px
- **Line height**: 1 (none)
- **Color**: White
- **Alignment**: Right-aligned

#### Cancel Icon (1:937)
- **Position**: (452, 10) relative to parent
- **Absolute position**: (589, 524)
- **Size**: 24×24px
- **Type**: Icons / Cancel component

---

## Vertical Layout Analysis

Looking at the Y-coordinates from top of hero (805px total height):

| Element | Y Position | Distance from Top | Distance from Bottom |
|---------|-----------|-------------------|---------------------|
| **Header** (1:940) | 0px | 0px | 673px |
| **Registration Banner** (1:935) | 514px | 514px | 247px |
| **Subtitle** (1:923) | 580px | 580px | 185px |
| **CTA Buttons** (1:924) | 642px | 642px | 145px |
| **Bottom edge** | 805px | 805px | 0px |

### Spacing Between Elements
- Header to Banner: 514px - 132px (header height) = **382px gap**
- Banner to Subtitle: 580px - 514px - 44px (banner height) = **22px gap**
- Subtitle to CTAs: 642px - 580px - 40px (subtitle height) = **22px gap**
- CTAs to Bottom: 805px - 642px - 18px (CTA height) = **145px gap**

---

## Horizontal Layout Analysis

All elements aligned to left at **137-138px** from left edge:

| Element | X Position | Width | Right Edge |
|---------|-----------|-------|------------|
| **Registration Banner** | 137px | 497px | 634px |
| **Subtitle** | 137px | 635px | 772px |
| **CTA Buttons** | 138px | 347.63px | 485.63px |

**Note**: Subtitle extends furthest right (772px = center + 52px)

---

## Typography System

### Subtitle (1:923)
```css
font-family: 'Inter', sans-serif;
font-size: 40px;
font-weight: 400;
letter-spacing: -1.2px;
line-height: 1;
color: #ffffff;
text-align: right;
```

### CTA Buttons (1:926, 1:931)
```css
font-family: 'Onest', sans-serif;
font-size: 16.643px;
font-weight: 400;
letter-spacing: -0.4993px;
line-height: 1.1;
color: #ffffff;
```

### Registration Banner (1:936)
```css
font-family: 'Inter', sans-serif;
font-size: 12px;
font-weight: 400;
letter-spacing: -0.24px;
line-height: 1;
color: #ffffff;
text-align: right;
```

---

## Design Tokens Mapping

### Colors
```css
--color-text-on-dark: #ffffff
--color-overlay: rgba(0,0,0,0.2)
/* Banner border: rgba(255,255,255,0.2) - no token, use inline */
```

### Typography
```css
--font-family-secondary: 'Inter', system-ui, sans-serif  /* Subtitle, banner */
--font-family-primary: 'Onest', system-ui, sans-serif    /* CTA buttons */
--text-2xl: 40px                                          /* Subtitle */
--text-sm: 12px                                           /* Banner */
--tracking-xs: -0.24px                                    /* Banner */
--tracking-3xl: -0.96px                                   /* Close to -1.2px */
```

### Spacing
```css
--hero-content-padding-x-desktop: 138px  /* Left alignment */
--space-5: 20px                          /* Banner gap */
```

---

## Implementation Corrections Needed

Based on detailed analysis, the current Hero.svelte implementation needs adjustments:

### 1. Subtitle Position
**Current**: Using flexbox with justify-between (incorrect)
**Correct**: Absolute positioning at (137px, 580px)

### 2. Subtitle Typography
**Current**: Using fluid typography and split into two lines
**Correct**: Single line, 40px fixed size, right-aligned

### 3. Registration Banner Position
**Current**: Absolute at (138px, 514px) ❌ Should be relative to hero top
**Correct**: Absolute at (137px, 514px) - but 514px is from hero top, not viewport top

### 4. CTA Buttons Position
**Current**: Using flexbox at bottom (incorrect)
**Correct**: Absolute positioning at (138px, 642px)

### 5. Vertical Spacing
**Current**: Using flexbox justify-between
**Correct**: Absolute positioning with exact Y coordinates:
- Banner: Y = 514px (382px below header)
- Subtitle: Y = 580px (66px below banner top, 22px below banner bottom)
- CTAs: Y = 642px (62px below subtitle top, 22px below subtitle bottom)

---

## Recommended Implementation Structure

```svelte
<section class="relative w-full h-[805px] overflow-hidden">
  <!-- Background -->
  <div class="absolute inset-0">
    <img src="/images/hero-background.jpg" class="w-full h-full object-cover" />
    <div class="absolute inset-0 bg-[rgba(0,0,0,0.2)]"></div>
  </div>

  <!-- Registration Banner - absolute at (137, 514) -->
  <div class="absolute left-[137px] top-[514px] ...">
    <!-- Banner content -->
  </div>

  <!-- Subtitle - absolute at (137, 580) -->
  <p class="absolute left-[137px] top-[580px] w-[635px] h-10 ...">
    Студия мебели, декора и дизайна
  </p>

  <!-- CTA Buttons - absolute at (138, 642) -->
  <div class="absolute left-[138px] top-[642px] flex gap-[34px] ...">
    <!-- Button 1: Перейти в каталог -->
    <!-- Button 2: Заказать дизайн -->
  </div>
</section>
```

---

## Key Findings

### 1. Subtitle is NOT split into multiple lines
The Figma design shows **one continuous line**: "Студия мебели, декора и дизайна"
- Not "Студия мебели, декора" + "и дизайна" on separate lines
- Single text node (1:923) with 635px width

### 2. Subtitle uses RIGHT alignment
The CSS transform `translateX(-100%)` with `left: calc(50% + 52px)` creates right-alignment:
- Text block ends at 772px (center + 52px)
- Text block starts at 137px
- Width: 635px
- This is **right-aligned text within a right-aligned container**

### 3. All elements use ABSOLUTE positioning
Not flexbox with justify-between. Each element has exact X,Y coordinates:
- Banner: (137, 514)
- Subtitle: (137, 580)
- CTAs: (138, 642)

### 4. Consistent left alignment
All elements align to ~137-138px from left edge (hero padding)

### 5. Precise vertical spacing
- Banner → Subtitle: 22px gap
- Subtitle → CTAs: 22px gap
- Consistent 22px spacing between content blocks

---

## Asset URLs (Valid 7 days)

```javascript
// Arrow icon for CTA buttons
const imgFrame136 = "https://www.figma.com/api/mcp/asset/bde6d247-d01b-4f69-9726-0b93304e8406";

// Cancel icon for registration banner
const imgIconsCancel = "https://www.figma.com/api/mcp/asset/ef569517-2d19-4682-a9cf-a0324646ae06";
```

---

## Comparison: Current vs Figma

| Aspect | Current Implementation | Figma Design | Status |
|--------|----------------------|--------------|--------|
| Subtitle text | Split into 2 lines | Single line | ❌ Incorrect |
| Subtitle position | Flexbox top | Absolute (137, 580) | ❌ Incorrect |
| Subtitle alignment | Left | Right | ❌ Incorrect |
| Subtitle typography | Fluid, footer-title | Fixed 40px, Inter | ❌ Incorrect |
| CTA position | Flexbox bottom | Absolute (138, 642) | ❌ Incorrect |
| CTA typography | Fluid | Fixed 16.643px, Onest | ❌ Incorrect |
| Banner position | Absolute (138, 514) | Absolute (137, 514) | ⚠️ Close |
| Banner border | White 20% opacity | White 20% opacity | ✅ Correct |
| Vertical spacing | justify-between | Exact coordinates | ❌ Incorrect |

---

## Corrected Implementation Required

The Hero component needs complete restructuring to match Figma exactly:

1. **Remove flexbox layout** - Use absolute positioning for all content
2. **Fix subtitle** - Single line, right-aligned, 40px Inter
3. **Fix CTA buttons** - Absolute at (138, 642), 16.643px Onest
4. **Fix banner** - Absolute at (137, 514)
5. **Use exact coordinates** - No responsive flexbox, exact pixel positions

---

**Analysis Date**: 2026-03-12  
**Analyst**: AI Agent  
**Next Steps**: Reimplement Hero.svelte with absolute positioning and exact Figma coordinates
