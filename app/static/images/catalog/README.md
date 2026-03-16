# Catalog Product Images

Product images extracted from Figma HTML export (`index.html`) for the Catalog section (Frame 1184).

## Extraction

- **Source**: `index.html` — `[data-layer="Frame 1184"]`
- **Script**: `app/scripts/extract-catalog-images-from-html.mjs`
- **Run**: `node app/scripts/extract-catalog-images-from-html.mjs` (from project root)

## Files

| File         | Category   | HTML data-layer   |
|--------------|------------|-------------------|
| product-1.png | Тумбы      | ledder_001 1      |
| product-2.png | Кресла    | ledder_001 2      |
| product-3.png | Столы     | ledder_001 3      |
| product-4.png | Кровати   | thedesk_001 1     |
| product-5.png | Диваны   | thedesk_001 2     |
| product-6.png | Для ванной | image 2          |
| product-7.png | Шкафы    | image 3           |
| product-8.png | Прочее   | Rectangle 481     |
| product-9.png | Стулья   | Rectangle 482     |

## Mapping

See `mapping.json` for category → filename mapping used by `Catalog.svelte`.
