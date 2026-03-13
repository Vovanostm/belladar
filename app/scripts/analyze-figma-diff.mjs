import { PNG } from 'pngjs';
import fs from 'fs';
import path from 'path';

const diffPath = 'test-results/figma-comparison/homepage-desktop-diff.png';
const currentPath = 'test-results/figma-comparison/homepage-desktop-current.png';
const figmaPath = '../figma/specs/main.png';

console.log('📊 Analyzing Figma vs Current Implementation Differences\n');

// Load images
const diffImg = PNG.sync.read(fs.readFileSync(diffPath));
const currentImg = PNG.sync.read(fs.readFileSync(currentPath));
const figmaImg = PNG.sync.read(fs.readFileSync(figmaPath));

console.log('Image Dimensions:');
console.log(`Current: ${currentImg.width}x${currentImg.height}`);
console.log(`Figma:   ${figmaImg.width}x${figmaImg.height}`);
console.log(`Diff:    ${diffImg.width}x${diffImg.height}\n`);

// Analyze diff patterns
const width = diffImg.width;
const height = diffImg.height;

// Count different pixels per horizontal band (every 100px)
console.log('Horizontal Analysis (every 100px):');
const bandHeight = 100;
const numBands = Math.ceil(height / bandHeight);

for (let band = 0; band < numBands; band++) {
  const startY = band * bandHeight;
  const endY = Math.min((band + 1) * bandHeight, height);
  
  let bandDiffPixels = 0;
  let bandTotalPixels = (endY - startY) * width;
  
  for (let y = startY; y < endY; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      if (diffImg.data[idx] > 0 || diffImg.data[idx + 1] > 0 || diffImg.data[idx + 2] > 0) {
        bandDiffPixels++;
      }
    }
  }
  
  const bandDiffPercentage = (bandDiffPixels / bandTotalPixels) * 100;
  
  if (bandDiffPercentage > 1) {
    console.log(`  Y ${startY}-${endY}: ${bandDiffPercentage.toFixed(2)}% different`);
  }
}

// Sample specific regions to identify issues
console.log('\n🔍 Detailed Region Analysis:');

const regions = [
  { name: 'Header (Logo area)', x: 0, y: 0, w: 300, h: 88 },
  { name: 'Header (Navigation)', x: 300, y: 0, w: 800, h: 88 },
  { name: 'Hero (Title)', x: 0, y: 200, w: 1440, h: 400 },
  { name: 'About Us (Title)', x: 0, y: 900, w: 1440, h: 100 },
  { name: 'Catalog (Grid)', x: 0, y: 1400, w: 1440, h: 600 },
  { name: 'Footer (Top)', x: 0, y: 7000, w: 1440, h: 200 },
];

regions.forEach(region => {
  if (region.y + region.h > height) return;
  
  let regionDiffPixels = 0;
  let regionTotalPixels = region.w * region.h;
  
  for (let y = region.y; y < region.y + region.h; y++) {
    for (let x = region.x; x < region.x + region.w; x++) {
      const idx = (y * width + x) * 4;
      if (diffImg.data[idx] > 0 || diffImg.data[idx + 1] > 0 || diffImg.data[idx + 2] > 0) {
        regionDiffPixels++;
      }
    }
  }
  
  const regionDiffPercentage = (regionDiffPixels / regionTotalPixels) * 100;
  console.log(`  ${region.name}: ${regionDiffPercentage.toFixed(2)}%`);
});

// Sample pixels to see actual color differences
console.log('\n🎨 Sample Pixel Comparison (first 10 different pixels):');
let samplesFound = 0;
let maxSamples = 10;

outerLoop: for (let y = 0; y < height && samplesFound < maxSamples; y += 10) {
  for (let x = 0; x < width && samplesFound < maxSamples; x += 10) {
    const idx = (y * width + x) * 4;
    
    if (diffImg.data[idx] > 0 || diffImg.data[idx + 1] > 0 || diffImg.data[idx + 2] > 0) {
      const currentR = currentImg.data[idx];
      const currentG = currentImg.data[idx + 1];
      const currentB = currentImg.data[idx + 2];
      
      const figmaR = figmaImg.data[idx];
      const figmaG = figmaImg.data[idx + 1];
      const figmaB = figmaImg.data[idx + 2];
      
      console.log(`  Pixel (${x}, ${y}):`);
      console.log(`    Current: rgb(${currentR}, ${currentG}, ${currentB})`);
      console.log(`    Figma:   rgb(${figmaR}, ${figmaG}, ${figmaB})`);
      
      samplesFound++;
    }
  }
}

console.log('\n✅ Analysis complete. Review the diff image for visual inspection.');
