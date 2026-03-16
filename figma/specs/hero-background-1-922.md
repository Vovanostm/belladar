# Hero Background (Rectangle 1) — Figma Node 1:922

**Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-922  
**Node Name**: Rectangle 1 (background)  
**Parent**: Hero section (node 1:921)  
**Status**: ✅ Implemented in `app/src/lib/components/Hero.svelte`

---

## Exact Dimensions

| Property | Value | Notes |
|----------|-------|-------|
| **Width** | 1440px | Full viewport width (desktop) |
| **Height** | 805px | Fixed hero section height |
| **X** | 0 | Left edge of parent |
| **Y** | 0 | Top edge of parent |
| **Node Type** | rounded-rectangle | Figma shape with fill |

---

## Background Image Properties

| Property | Value | Implementation |
|----------|-------|----------------|
| **object-fit** | `cover` | Image fills container, maintains aspect ratio, may crop |
| **object-position** | `center` (default) | Centered when cropping |
| **Position** | `absolute` | Fills parent container |
| **Sizing** | `inset-0` / `size-full` | 100% width and height |
| **Max-width** | `none` | No constraint (allows overflow for cover) |

**Figma asset URL** (expires in 7 days):  
`https://www.figma.com/api/mcp/asset/5ca24f4a-4822-4fa6-94d4-782849d5d4ef`

**Local asset path**: `/images/hero-background.jpg` (SvelteKit `static/`)

---

## Overlay Specifications

| Property | Value | Purpose |
|----------|-------|---------|
| **Color** | `rgba(0, 0, 0, 0.2)` | Black at 20% opacity |
| **Position** | `absolute` with `inset-0` | Covers entire background |
| **Layer order** | Above image, below content | `z-index` managed by stacking |
| **Pointer events** | `none` (on wrapper) | Allows clicks to pass through to content |

**No gradients or additional effects** — flat overlay only.

---

## Layer Structure (from Figma)

```
Rectangle 1 (1:922)
├── Wrapper: relative, size-full
│   └── Inner: absolute inset-0, pointer-events-none
│       ├── <img> — background image (object-cover, size-full)
│       └── <div> — overlay (bg-[rgba(0,0,0,0.2)], inset-0)
```

---

## CSS Implementation

### Tailwind (current implementation)

```svelte
<div class="absolute inset-0">
  <img
    src="/images/hero-background.jpg"
    alt="BELLEDAR Interior"
    class="h-full w-full object-cover"
  />
  <div class="absolute inset-0 bg-[rgba(0,0,0,0.2)]"></div>
</div>
```

### Plain CSS equivalent

```css
.hero-background {
  position: absolute;
  inset: 0; /* top: 0; right: 0; bottom: 0; left: 0; */
  width: 100%;
  height: 100%;
}

.hero-background__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.hero-background__overlay {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.2);
}
```

### Svelte component snippet

```svelte
<!-- Background image with overlay (Figma node 1:922) -->
<div class="absolute inset-0">
  <img
    src="/images/hero-background.jpg"
    alt="BELLEDAR Interior"
    class="h-full w-full object-cover"
  />
  <div class="absolute inset-0 bg-[rgba(0,0,0,0.2)]"></div>
</div>
```

---

## Design Tokens

```css
/* Overlay (add to design-system.css if reused) */
--color-hero-overlay: rgba(0, 0, 0, 0.2);
```

---

## Responsive Behavior

| Viewport | Dimensions | Notes |
|----------|-------------|-------|
| **Desktop (≥1024px)** | 1440×805px | Full Figma spec |
| **Mobile (<1024px)** | 100% × 805px (or fluid) | Same overlay; image scales with `object-fit: cover` |

The Hero component uses `h-[805px]` for fixed height. For fluid height, consider `min-h-[400px] lg:h-[805px]` or `clamp(400px, 70vh, 805px)`.

---

## Validation Checklist

- [x] Dimensions: 1440×805px
- [x] object-fit: cover
- [x] object-position: center (default)
- [x] Overlay: rgba(0,0,0,0.2)
- [x] No gradients
- [x] Image fills container
- [x] Overlay above image

---

## Related Specs

- [hero-with-header-1-921.md](./hero-with-header-1-921.md) — Parent Hero section with content
- [hero-section-1-921-detailed.md](./hero-section-1-921-detailed.md) — Detailed hero layout

---

**Specification Date**: 2026-03-12  
**Source**: Figma MCP `get_design_context`, `get_metadata`, `get_screenshot`  
**Figma Node**: 1:922 (Rectangle 1 - background)
