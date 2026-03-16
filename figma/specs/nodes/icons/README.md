# Icon Specs

Design context and specs for 11 icons extracted from Figma file `DJBC63r2JueF1NbN1TxFzK`.

## Specs (11/11)

| Node ID | Name | Dimensions | Spec File |
|---------|------|------------|-----------|
| 1:807 | Phone | 16×16 | 1-807-spec.json |
| 1:937 | Cancel | 24×24 | 1-937-spec.json |
| 1:1516 | ArrowDropDown | 24×24 | 1-1516-spec.json |
| 1:1519 | Sort | 24×24 | 1-1519-spec.json |
| 1:1723 | FilterAlt | 24×24 | 1-1723-spec.json |
| 1:1936 | KeyboardArrowDown | 24×24 | 1-1936-spec.json |
| 1:1996 | Remove | 24×24 | 1-1996-spec.json |
| 1:1998 | Add | 24×24 | 1-1998-spec.json |
| 1:2001 | ShoppingCart | 24×24 | 1-2001-spec.json |
| 1:2003 | FavoriteBorder | 24×24 | 1-2003-spec.json |
| 1:5705 | PersonOutline | 24×24 | 1-5705-spec.json |

## Screenshots

To download screenshots (requires Figma token):

```bash
FIGMA_ACCESS_TOKEN=xxx node app/scripts/extract-figma-icons.mjs
```

Screenshots will be saved to `figma/specs/screenshots/atoms/icons/{IconName}.png`.

## Spec Format

Each spec includes:
- `nodeId`, `name`, `componentName`
- `dimensions`, `viewBox`
- `svgPath` — SVG path data for implementation
- `fill` — `currentColor` for themeable icons
- `assetUrl` — Figma MCP asset URL (7-day expiry)
