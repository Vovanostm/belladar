#!/usr/bin/env node
/**
 * Asset Pipeline — Extract, optimize, and catalog images/fonts for production SSR
 * Input: index.html (Figma HTML export), structure.json, existing app/static/images/
 * Output: _rebuild-analysis/asset-manifest.json, optimized images in app/static/images/
 *
 * Usage: node app/scripts/asset-pipeline.mjs [path/to/index.html]
 *        node app/scripts/asset-pipeline.mjs --dry-run  (catalog only, no optimization)
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, renameSync, unlinkSync } from 'fs';
import { join, dirname, extname, basename } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(__dirname, '..');
const PROJECT_ROOT = join(APP_DIR, '..');
const HTML_PATH = process.argv[2] || join(PROJECT_ROOT, 'index.html');
const IMAGES_DIR = join(APP_DIR, 'static', 'images');
const OUTPUT_DIR = join(PROJECT_ROOT, '_rebuild-analysis');
const DRY_RUN = process.argv.includes('--dry-run');

// LCP / above-fold images (priority: true)
const PRIORITY_IMAGES = [
  'hero-background',
  'logo',
  'logo-group',
  'logo-group-1',
  'logo-group-2',
];

// Section mapping for semantic naming
const SECTION_BY_FILENAME = {
  hero: 'Hero',
  about: 'AboutUs',
  portfolio: 'Portfolio',
  catalog: 'Catalog',
  decor: 'Decor',
  blog: 'Blog',
  contact: 'Contacts',
  product: 'Catalog',
  'logo-group': 'Header',
  logo: 'Header',
  icon: 'Icons',
};

function ensureDir(path) {
  try {
    mkdirSync(path, { recursive: true });
  } catch {}
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getSectionFromPath(filePath) {
  const name = basename(filePath, extname(filePath)).toLowerCase();
  for (const [key, section] of Object.entries(SECTION_BY_FILENAME)) {
    if (name.includes(key)) return section;
  }
  return 'General';
}

function isPriorityImage(name) {
  const base = basename(name, extname(name)).toLowerCase();
  return PRIORITY_IMAGES.some((p) => base.includes(p.toLowerCase()));
}

function getAllImageFiles(dir, files = []) {
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.') && entry.name !== 'icons') {
        getAllImageFiles(fullPath, files);
      }
    } else if (/\.(jpg|jpeg|png|webp|avif)$/i.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

async function optimizeImage(inputPath, outputPath, quality = 82) {
  const ext = extname(inputPath).toLowerCase();
  const stat = statSync(inputPath);

  ensureDir(dirname(outputPath));

  const pipeline = sharp(inputPath);
  const meta = await pipeline.metadata();
  const width = meta.width || 1440;
  const height = meta.height || 900;

  // Resize if very large (max 1440px for SSR, aggressive for < 5MB target)
  const maxDim = 1440;
  let resize = {};
  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      resize = { width: maxDim };
    } else {
      resize = { height: maxDim };
    }
  }

  let result;
  if (ext === '.png') {
    result = await pipeline
      .resize(resize.width || resize.height ? resize : undefined)
      .png({ quality: Math.min(90, quality + 5), compressionLevel: 9 })
      .toFile(outputPath);
  } else {
    result = await pipeline
      .resize(resize.width || resize.height ? resize : undefined)
      .jpeg({ quality, mozjpeg: true })
      .toFile(outputPath);
  }

  return {
    optimized: true,
    originalSize: stat.size,
    optimizedSize: result.size,
  };
}

function parseHtmlForAssets(html) {
  const images = [];
  const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
  const bgRegex = /background(?:-image)?:\s*url\(["']?([^"')]+)["']?\)/gi;
  const dataUriRegex = /data:image\/(\w+);base64,([A-Za-z0-9+/=]+)/g;

  let m;
  while ((m = imgRegex.exec(html)) !== null) {
    images.push({ src: m[1], type: 'img' });
  }
  while ((m = bgRegex.exec(html)) !== null) {
    images.push({ src: m[1], type: 'background' });
  }
  while ((m = dataUriRegex.exec(html)) !== null) {
    images.push({ src: m[0], type: 'data', format: m[1], data: m[2] });
  }

  return images;
}

function extractFontsFromCss(cssText) {
  const fonts = new Set();
  const fontFamilyRegex = /font-family:\s*['"]?([^'";,)]+)['"]?/g;
  const fontFaceRegex = /@font-face\s*\{[^}]*font-family:\s*['"]?([^'";]+)['"]?/g;

  let m;
  while ((m = fontFamilyRegex.exec(cssText)) !== null) {
    fonts.add(m[1].trim().replace(/['"]/g, ''));
  }
  while ((m = fontFaceRegex.exec(cssText)) !== null) {
    fonts.add(m[1].trim().replace(/['"]/g, ''));
  }

  return [...fonts];
}

async function main() {
  ensureDir(OUTPUT_DIR);

  let htmlAssets = [];
  let htmlFonts = [];

  try {
    const html = readFileSync(HTML_PATH, 'utf-8');
    htmlAssets = parseHtmlForAssets(html);
    const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/);
    if (styleMatch) {
      htmlFonts = extractFontsFromCss(styleMatch[1]);
    }
  } catch (err) {
    console.warn('Could not read HTML file:', HTML_PATH, err.message);
  }

  // Load structure for section context
  try {
    readFileSync(join(OUTPUT_DIR, 'structure.json'), 'utf-8');
  } catch {}

  // Catalog existing images
  const existingImages = getAllImageFiles(IMAGES_DIR);
  const imageManifest = [];
  let totalOriginal = 0;
  let totalOptimized = 0;

  console.log(`Processing ${existingImages.length} existing images...`);
  if (DRY_RUN) console.log('(Dry run — no files will be modified)\n');

  for (const imgPath of existingImages) {
    const relPath = imgPath.replace(IMAGES_DIR + '/', '');
    const name = basename(imgPath, extname(imgPath));
    const ext = extname(imgPath).toLowerCase();
    const section = getSectionFromPath(imgPath);
    const priority = isPriorityImage(imgPath);
    const lazyLoad = !priority;

    const stat = statSync(imgPath);
    totalOriginal += stat.size;

    // Optimize if > 500KB
    let optimizedSize = stat.size;
    let didOptimize = false;

    if (stat.size > 500 * 1024 && /\.(jpg|jpeg|png)$/i.test(ext) && !DRY_RUN) {
      const outExt = ext === '.png' ? '.png' : '.jpg';
      const tempPath = join(dirname(imgPath), name + '.opt' + outExt);
      try {
        const result = await optimizeImage(imgPath, tempPath, 75);
        if (result.optimized) {
          renameSync(tempPath, imgPath);
          optimizedSize = result.optimizedSize;
          didOptimize = true;
          totalOptimized += result.optimizedSize;
        } else {
          totalOptimized += stat.size;
        }
      } catch (err) {
        try {
          statSync(tempPath) && unlinkSync(tempPath);
        } catch {}
        console.warn('Optimization failed for', relPath, err.message);
        totalOptimized += stat.size;
      }
    } else {
      totalOptimized += stat.size;
    }

    imageManifest.push({
      originalSrc: relPath,
      savedPath: `app/static/images/${relPath}`,
      optimizedPath: didOptimize ? `app/static/images/${relPath}` : null,
      originalSize: formatBytes(stat.size),
      optimizedSize: formatBytes(optimizedSize),
      lazyLoad,
      priority,
      usages: [section],
    });
  }

  // Font strategy from design-system
  const designSystemFonts = [
    { family: 'Onest', weights: [400, 500, 600], preload: true, source: 'fontsource', package: '@fontsource/onest' },
    { family: 'Inter', weights: [400, 500, 600], preload: true, source: 'fontsource', package: '@fontsource/inter' },
    { family: 'Zen Antique', weights: [400], preload: false, source: 'fontsource', package: '@fontsource/zen-antique' },
    { family: 'Pais Alt', weights: [400], preload: false, source: 'fontsource', package: '@fontsource/pais-alt' },
    { family: 'Great Vibes', weights: [400], preload: false, source: 'fontsource', package: '@fontsource/great-vibes' },
  ];

  const fontsFromHtml = htmlFonts.filter((f) => !['Arial', 'sans-serif', 'system-ui', 'SF Mono', 'Menlo', 'Courier New'].includes(f));

  const fontManifest = designSystemFonts.map((f) => ({
    ...f,
    usedInHtml: fontsFromHtml.some((h) => h.includes(f.family)),
  }));

  const manifest = {
    images: imageManifest,
    fonts: fontManifest,
    htmlExtraction: {
      imagesFound: htmlAssets.length,
      fontsFound: fontsFromHtml,
      note: htmlAssets.length === 0 ? 'No images in HTML — cataloged existing app/static/images/' : undefined,
    },
    totalImageSize: formatBytes(totalOptimized),
    totalOriginalSize: formatBytes(totalOriginal),
    optimizationSavings: totalOriginal > 0 ? `${Math.round((1 - totalOptimized / totalOriginal) * 100)}%` : '0%',
    targetMet: totalOptimized < 5 * 1024 * 1024,
    generatedAt: new Date().toISOString(),
  };

  writeFileSync(join(OUTPUT_DIR, 'asset-manifest.json'), JSON.stringify(manifest, null, 2));

  console.log('\n--- Asset Pipeline Complete ---');
  console.log('Images extracted/cataloged:', imageManifest.length);
  console.log('Total original size:', formatBytes(totalOriginal));
  console.log('Total optimized size:', formatBytes(totalOptimized));
  console.log('Savings:', manifest.optimizationSavings);
  console.log('Target < 5MB:', manifest.targetMet ? '✓' : '✗');
  console.log('Fonts identified:', fontManifest.length);
  console.log('Manifest written to:', join(OUTPUT_DIR, 'asset-manifest.json'));

  return manifest;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
