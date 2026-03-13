# Contacts Section Implementation Report

**Date**: March 13, 2026  
**Figma Node**: 1:798 (Frame 1109)  
**Spec**: `figma/specs/contacts-1-798-DEEP.md`  
**Component**: `app/src/lib/components/sections/ContactsSection.svelte`

---

## Summary

ContactsSection.svelte was updated to align with the Figma spec. The component already existed with correct structure; changes focused on layout, typography, and testability.

---

## Implementation Status

| Requirement | Status | Notes |
|-------------|--------|-------|
| 2-column layout (contact info \| map) | ✅ | ResponsiveGrid preset="content" (1-col mobile, 2-col lg) |
| data-testid="contacts" | ✅ | Added to Section wrapper |
| Contact info: address, hours, phones, CTA | ✅ | All present, content from +page.svelte |
| Map image | ✅ | `/images/contact-map.jpg` exists (559 KB) |
| Svelte 5 Runes | ✅ | Uses `$props()` |
| TypeScript strict | ✅ | `pnpm run check` passes |
| Responsive | ✅ | 1-col mobile, 2-col desktop |

---

## Changes Applied

### 1. data-testid
- Added `data-testid="contacts"` to Section for E2E/visual tests.

### 2. Phones Layout
- Switched from vertical to horizontal layout.
- `flex-direction: row`, `flex-wrap: wrap`, `gap: var(--space-5)` (20px).
- Matches Figma: two numbers side by side with 20px gap.

### 3. Typography (Figma)
- **BELLEDAR**: `font-size: var(--text-xl)` (32px), `letter-spacing: var(--tracking-4xl)` (-1.28px).
- **Phone links**: `letter-spacing: var(--tracking-2xl-alt)` (-0.32px), `line-height: var(--leading-none)`, `padding: var(--space-2-5)` (10px).
- **Phone icon–text gap**: 5px.

### 4. CTA Color
- CTA uses `text-[var(--color-primary-dark)]` (#191e39) per spec.
- Hover: `hover:text-accent`.

---

## Content (from +page.svelte)

- **Address**: Москва, Винницкая, дом 8, корпус 3
- **Hours**: С 11:00 до 20:00
- **Phones**: 8 (985) 923 90 39, 8 (495) 923 90 39
- **CTA**: Оставить заявку на дизайн → #contact

---

## Assets

| Asset | Path | Status |
|-------|------|--------|
| Map image | `/images/contact-map.jpg` | ✅ 559 KB |

---

## Validation

```bash
cd app && pnpm run check
# Exit code: 0 (no errors)
```

---

## Validation Checklist (from spec)

- [x] Title: Zen Antique, 80px, #191e39 (via SectionHeader)
- [x] BELLEDAR: Inter 32px, #d3d3d3, tracking -1.28px
- [x] Address: Inter Semi Bold 16px, #191e39
- [x] Hours: Inter Semi Bold 16px, #191e39
- [x] Phone 1: 8 (985) 923 90 39 with 16×16 icon
- [x] Phone 2: 8 (495) 923 90 39 with 16×16 icon
- [x] CTA: Onest 16.643px with 13.315×13.315 arrow (via LinkWithArrow)
- [x] Contact block: 572×331px, gap 40px
- [x] Map: 573×333px
- [x] Column gap: 20px (ResponsiveGrid content preset: lg:gap-20)
