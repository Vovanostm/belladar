import { PNG } from 'pngjs';
import fs from 'fs';

const inputPath = '../figma/specs/main.png';
const outputPath = '../figma/specs/main-cropped.png';

console.log('📐 Cropping Figma screenshot to remove UI...\n');

// Load image
const img = PNG.sync.read(fs.readFileSync(inputPath));

console.log(`Original dimensions: ${img.width}x${img.height}`);

// Analyze the image to find content boundaries
// Figma UI is typically dark (rgb < 100), content is light (rgb > 200)

// Find left boundary (where dark UI ends)
let leftBoundary = 0;
for (let x = 0; x < img.width; x++) {
  let darkPixels = 0;
  let totalPixels = 0;
  
  // Sample vertical line
  for (let y = 0; y < Math.min(1000, img.height); y += 10) {
    const idx = (y * img.width + x) * 4;
    const r = img.data[idx];
    const g = img.data[idx + 1];
    const b = img.data[idx + 2];
    
    totalPixels++;
    if (r < 100 && g < 100 && b < 100) {
      darkPixels++;
    }
  }
  
  // If less than 50% dark pixels, we've found the content
  if (darkPixels / totalPixels < 0.5) {
    leftBoundary = x;
    break;
  }
}

// Find right boundary
let rightBoundary = img.width;
for (let x = img.width - 1; x >= 0; x--) {
  let darkPixels = 0;
  let totalPixels = 0;
  
  for (let y = 0; y < Math.min(1000, img.height); y += 10) {
    const idx = (y * img.width + x) * 4;
    const r = img.data[idx];
    const g = img.data[idx + 1];
    const b = img.data[idx + 2];
    
    totalPixels++;
    if (r < 100 && g < 100 && b < 100) {
      darkPixels++;
    }
  }
  
  if (darkPixels / totalPixels < 0.5) {
    rightBoundary = x + 1;
    break;
  }
}

// Find top boundary
let topBoundary = 0;
for (let y = 0; y < img.height; y++) {
  let darkPixels = 0;
  let totalPixels = 0;
  
  for (let x = leftBoundary; x < rightBoundary; x += 10) {
    const idx = (y * img.width + x) * 4;
    const r = img.data[idx];
    const g = img.data[idx + 1];
    const b = img.data[idx + 2];
    
    totalPixels++;
    if (r < 100 && g < 100 && b < 100) {
      darkPixels++;
    }
  }
  
  if (darkPixels / totalPixels < 0.5) {
    topBoundary = y;
    break;
  }
}

// Find bottom boundary
let bottomBoundary = img.height;
for (let y = img.height - 1; y >= 0; y--) {
  let darkPixels = 0;
  let totalPixels = 0;
  
  for (let x = leftBoundary; x < rightBoundary; x += 10) {
    const idx = (y * img.width + x) * 4;
    const r = img.data[idx];
    const g = img.data[idx + 1];
    const b = img.data[idx + 2];
    
    totalPixels++;
    if (r < 100 && g < 100 && b < 100) {
      darkPixels++;
    }
  }
  
  if (darkPixels / totalPixels < 0.5) {
    bottomBoundary = y + 1;
    break;
  }
}

console.log(`\nDetected boundaries:`);
console.log(`  Left: ${leftBoundary}px`);
console.log(`  Right: ${rightBoundary}px`);
console.log(`  Top: ${topBoundary}px`);
console.log(`  Bottom: ${bottomBoundary}px`);

const cropWidth = rightBoundary - leftBoundary;
const cropHeight = bottomBoundary - topBoundary;

console.log(`\nCropped dimensions: ${cropWidth}x${cropHeight}`);

// Create cropped image
const cropped = new PNG({ width: cropWidth, height: cropHeight });

for (let y = 0; y < cropHeight; y++) {
  for (let x = 0; x < cropWidth; x++) {
    const srcIdx = ((y + topBoundary) * img.width + (x + leftBoundary)) * 4;
    const dstIdx = (y * cropWidth + x) * 4;
    
    cropped.data[dstIdx] = img.data[srcIdx];
    cropped.data[dstIdx + 1] = img.data[srcIdx + 1];
    cropped.data[dstIdx + 2] = img.data[srcIdx + 2];
    cropped.data[dstIdx + 3] = img.data[srcIdx + 3];
  }
}

// Save cropped image
fs.writeFileSync(outputPath, PNG.sync.write(cropped));

console.log(`\n✅ Cropped image saved to: ${outputPath}`);
console.log(`\nNow re-run the comparison test with the cropped image.`);
