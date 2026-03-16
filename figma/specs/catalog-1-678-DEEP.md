# Catalog Section — Deep Specification (Figma Node 1:678)

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 1:678 (Каталог — section title only)  
**Note**: Node 1:678 is the section heading text. The full Catalog section with 10 category tiles grid may be in a parent frame — locate the parent containing the grid for complete implementation.  
**Date**: 2026-03-13

---

## 1. Node Hierarchy (from get_metadata)

```
text id="1:678" name="Каталог" x="19" y="1866" width="308" height="58"
```

**Single node**: This is the "Каталог" (Catalog) section title text only. The 10 category tiles grid is in a different node structure (possibly 1:678–1:920 range refers to sibling/parent nodes).

---

## 2. Exact Coordinates (relative to page)

| Node | Element | X | Y | Width | Height |
|------|---------|---|---|-------|--------|
| 1:678 | Section title "Каталог" | 19 | 1866 | 308 | 58 |

---

## 3. Typography (from get_design_context)

### "Каталог" (1:678)
- **Font**: Zen Antique Regular (`font-['Zen_Antique:Regular',sans-serif]`)
- **Size**: 80px
- **Color**: #191e39 (primary-dark)
- **Line height**: none (leading-none)
- **Style**: not-italic, whitespace-nowrap
- **Position**: relative, size-full

---

## 4. Design Tokens Mapping

| Figma Value | Design System Token |
|-------------|---------------------|
| #191e39 | `--color-primary-dark` |
| 80px | `--font-size-h1-fluid` (clamp 40–80px) |
| Zen Antique | `font-display` / Zen Antique |

---

## 5. Text Nodes (All)

| Node | Text | Language |
|------|------|----------|
| 1:678 | Каталог | Russian |

---

## 6. Implementation Notes

- Use `<h2>` or section heading with Zen Antique display font
- Apply fluid typography: `clamp(40px, 3.76vw + 25.9px, 80px)`
- Color: `text-primary-dark` or `#191e39`
- **Action required**: Locate parent frame containing 10 category tiles for full Catalog section implementation

---

## 7. Asset URLs (from get_design_context)

None — text-only node.
