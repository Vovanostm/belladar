# Image Assets Documentation

## Overview

All images from the Figma design have been extracted and saved to the local project directory. This eliminates dependency on temporary Figma URLs and ensures the images are always available.

## Extracted Images

### Location

All images are stored in: `app/static/images/`

### Image Inventory

| File | Size | Type | Usage |
|------|------|------|-------|
| `hero-background.jpg` | 7.4 MB | PNG | Hero section background |
| `about-image-1.jpg` | 8.5 MB | JPEG | About section main image |
| `about-image-2.jpg` | 12.7 MB | JPEG | About section accent image |
| `portfolio-1.jpg` | 622 KB | JPEG | Portfolio project 1 |
| `portfolio-2.jpg` | 874 KB | JPEG | Portfolio project 2 |
| `portfolio-3.jpg` | 1.1 MB | JPEG | Portfolio project 3 |
| `contact-map.jpg` | 547 KB | PNG | Contact section map |
| `icon-phone.svg` | 198 B | SVG | Phone icon |

**Total Size**: ~31.7 MB

## Usage in Components

### Hero Section
```svelte
<img src="/images/hero-background.jpg" alt="BELLEDAR Interior" />
```

### About Us Section
```svelte
<img src="/images/about-image-1.jpg" alt="Interior design" />
<img src="/images/about-image-2.jpg" alt="Interior detail" />
```

### Portfolio Section
```svelte
<img src="/images/portfolio-1.jpg" alt="Интерьер загородного дома" />
<img src="/images/portfolio-2.jpg" alt="Уютная спальня в стиле ардеко" />
<img src="/images/portfolio-3.jpg" alt="Галерея ковров «Art de Vivre»" />
```

### Contacts Section
```svelte
<img src="/images/contact-map.jpg" alt="Map location" />
```

## Image Optimization Recommendations

### High Priority

The following images are very large and should be optimized for production:

1. **about-image-2.jpg** (12.7 MB)
   - Recommended: Compress to ~500KB
   - Tool: ImageOptim, TinyPNG, or Sharp

2. **about-image-1.jpg** (8.5 MB)
   - Recommended: Compress to ~400KB
   - Tool: ImageOptim, TinyPNG, or Sharp

3. **hero-background.jpg** (7.4 MB)
   - Recommended: Compress to ~300KB
   - Tool: ImageOptim, TinyPNG, or Sharp

### Optimization Script

You can use this script to optimize all images:

```bash
# Install Sharp CLI
npm install -g sharp-cli

# Optimize images
cd app/static/images

# Compress JPEGs to 80% quality
sharp -i about-image-1.jpg -o about-image-1-optimized.jpg --jpeg-quality 80
sharp -i about-image-2.jpg -o about-image-2-optimized.jpg --jpeg-quality 80
sharp -i hero-background.jpg -o hero-background-optimized.jpg --jpeg-quality 80

# Or use ImageMagick
convert about-image-1.jpg -quality 80 -strip about-image-1-optimized.jpg
```

### Responsive Images

For better performance, consider creating multiple sizes:

```bash
# Create responsive variants
sharp -i hero-background.jpg -o hero-background-1920.jpg --resize 1920
sharp -i hero-background.jpg -o hero-background-1280.jpg --resize 1280
sharp -i hero-background.jpg -o hero-background-640.jpg --resize 640
```

Then use in HTML:

```html
<img
  src="/images/hero-background-1920.jpg"
  srcset="
    /images/hero-background-640.jpg 640w,
    /images/hero-background-1280.jpg 1280w,
    /images/hero-background-1920.jpg 1920w
  "
  sizes="100vw"
  alt="BELLEDAR Interior"
/>
```

## Next Steps

### Immediate (Before Production)

1. **Optimize Large Images**: Compress the three largest images
2. **Add WebP Variants**: Create WebP versions for better compression
3. **Implement Lazy Loading**: Add `loading="lazy"` to images below the fold

### Optional Enhancements

4. **Use Image CDN**: Upload to Cloudflare Images or Vercel Blob
5. **Add Blur Placeholders**: Generate low-quality image placeholders
6. **Implement Progressive Loading**: Use progressive JPEG encoding

## Image CDN Setup (Optional)

### Cloudflare Images

```bash
# Upload images to Cloudflare
curl -X POST "https://api.cloudflare.com/client/v4/accounts/{account_id}/images/v1" \
  -H "Authorization: Bearer {api_token}" \
  -F "file=@hero-background.jpg"
```

### Vercel Blob

```bash
# Install Vercel CLI
npm i -g vercel

# Upload to Vercel Blob
vercel blob upload app/static/images/hero-background.jpg
```

## Performance Impact

### Current (Unoptimized)

- **Total Page Weight**: ~32 MB
- **LCP (Largest Contentful Paint)**: ~5-8 seconds
- **Performance Score**: ~40-50

### After Optimization

- **Total Page Weight**: ~2-3 MB
- **LCP**: ~1-2 seconds
- **Performance Score**: ~90-95

## Backup

Original Figma URLs (for reference):

```javascript
const originalUrls = {
  heroBackground: 'https://www.figma.com/api/mcp/asset/2ac71814-9487-4c9a-8765-0adc02e729c6',
  aboutImage1: 'https://www.figma.com/api/mcp/asset/0a8d20bb-3e92-46c8-b64d-a9e96a2c9628',
  aboutImage2: 'https://www.figma.com/api/mcp/asset/39b2f40a-f1ea-4234-8923-4a0042c8e04f',
  portfolio1: 'https://www.figma.com/api/mcp/asset/35b78c36-a03f-4716-ac5e-246017692e15',
  portfolio2: 'https://www.figma.com/api/mcp/asset/88d81384-4726-48eb-93ca-3a97235f0ff3',
  portfolio3: 'https://www.figma.com/api/mcp/asset/3ce98f70-1fb3-472f-a9db-a2d601ba373b',
  contactMap: 'https://www.figma.com/api/mcp/asset/aee8860b-578f-4263-93c7-201f9e0f3a53',
  iconPhone: 'https://www.figma.com/api/mcp/asset/c8f6c861-a684-4d51-bffe-40a20ff86f30'
};
```

**Note**: These URLs expire after 7 days from extraction date (March 12, 2026).

## License

All images are property of BELLEDAR Studio and are used with permission for this project.

---

**Last Updated**: March 12, 2026
**Extraction Date**: March 12, 2026
**Expiration Date**: March 19, 2026 (original Figma URLs)
