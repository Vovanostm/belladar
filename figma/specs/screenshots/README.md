# Figma Screenshots

Screenshots are captured via Figma MCP `get_screenshot` and `get_design_context` tools.

## Captured via MCP

- **1:247** (full section) – via `get_screenshot`
- **1:921** (Hero) – via `get_design_context` (includes inline screenshot)

## To capture manually

Run `get_screenshot` for each section node:

```bash
# Via Figma MCP (plugin-figma-figma)
nodeId=1:921 fileKey=DJBC63r2JueF1NbN1TxFzK  # Hero
nodeId=1:940 fileKey=DJBC63r2JueF1NbN1TxFzK  # Header
nodeId=1:691 fileKey=DJBC63r2JueF1NbN1TxFzK  # About
nodeId=35:1617 fileKey=DJBC63r2JueF1NbN1TxFzK  # Catalog
nodeId=1:647 fileKey=DJBC63r2JueF1NbN1TxFzK  # Portfolio
nodeId=1:717 fileKey=DJBC63r2JueF1NbN1TxFzK  # Novinki
nodeId=1:753 fileKey=DJBC63r2JueF1NbN1TxFzK  # Novinki Decor
nodeId=1:798 fileKey=DJBC63r2JueF1NbN1TxFzK  # Contacts
nodeId=1:818 fileKey=DJBC63r2JueF1NbN1TxFzK  # Footer
nodeId=1:946 fileKey=DJBC63r2JueF1NbN1TxFzK  # Blog
```

Save screenshots to `{page}/{section}/{node-id}.png` (e.g. `home/hero/1-921.png`).
