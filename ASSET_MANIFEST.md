# Asset Manifest

Static assets in `app/static/images/` organized by section.

## Structure

- `hero/` — Hero section backgrounds
- `about/` — About page images
- `portfolio/` — Portfolio section (project-1.png, project-2.png, project-3.png)
- `products/` — Product catalog images
- `blog/` — Blog/news images
- `icons/` — UI icons (SVG, PNG)
- `contacts/` — Contact section, map
- `catalog/` — Catalog overlays, product placeholders
- `novinki/` — Novinki section products

## Missing Assets

News detail pages (`/news/[slug]`) reference hero images not yet in static:

- `portfolio-rectangle-1.jpg`
- `portfolio-rectangle-2.jpg`
- `portfolio-rectangle-3.jpg`

Defined in `app/src/lib/server/bitrix24/mock/fixtures/blog-posts.ts`. Add placeholders or real assets to resolve 404s.

## Production

- Re-download from Figma: `node scripts/download-figma-all-assets.mjs`
- Compress to ~2–3MB before production deployment
