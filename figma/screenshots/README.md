# Figma Screenshots

Screenshots for the 11 Figma nodes should be placed here.

## Obtaining Screenshots

### Option 1: Figma API (automated)

```bash
# Set your FigMA_ACCESS_TOKEN (from Figma → Settings → Personal access tokens)
export FIGMA_ACCESS_TOKEN="your-token"

# Run the export script
./figma/scripts/export-screenshots.sh
```

### Option 2: Manual export from Figma

1. Open https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled
2. Select each node (use node-id from URL: ?node-id=1-646)
3. Right-click → Export → PNG
4. Save to this folder with names: `homepage-desktop.png`, `homepage-mobile.png`, etc.

### Expected files

| File | Node ID |
|------|---------|
| homepage-desktop.png | 1-646 |
| homepage-mobile.png | 1-4124 |
| mobile-menu.png | 1-5658 |
| brands-desktop.png | 1-1153 |
| brands-mobile.png | 1-4396 |
| brand-detail-desktop.png | 1-1371 |
| brand-detail-mobile.png | 1-4566 |
| catalog-desktop.png | 1-1616 |
| catalog-mobile.png | 1-4770 |
| product-detail-desktop.png | 1-1839 |
| product-detail-mobile.png | 1-4941 |
