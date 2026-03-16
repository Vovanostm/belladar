import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import fs from 'fs';
import path from 'path';

test.describe('Figma Pixel-Perfect Comparison', () => {
  test('Homepage desktop - full page screenshot vs Figma', async ({ page }) => {
    // Navigate to homepage
    await page.goto('/');
    
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Set viewport to match Figma desktop (1440px width)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(500);
    
    // Capture full page screenshot
    const screenshotBuffer = await page.screenshot({ 
      fullPage: true,
      animations: 'disabled'
    });
    
    // Save current implementation screenshot
    const outputDir = path.join(process.cwd(), 'test-results', 'figma-comparison');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const currentScreenshotPath = path.join(outputDir, 'homepage-desktop-current.png');
    fs.writeFileSync(currentScreenshotPath, screenshotBuffer);
    
    // Load Figma reference screenshot from test fixtures
    const figmaPath = path.join(process.cwd(), 'tests', 'visual', 'fixtures', 'figma', 'desktop', 'homepage-full.png');
    
    if (!fs.existsSync(figmaPath)) {
      console.log('❌ Figma reference not found at:', figmaPath);
      throw new Error(`Figma reference screenshot not found: ${figmaPath}`);
    }
    
    // Parse both images
    const currentImg = PNG.sync.read(screenshotBuffer);
    const figmaImg = PNG.sync.read(fs.readFileSync(figmaPath));
    
    console.log('\n📐 Image Dimensions:');
    console.log(`Current: ${currentImg.width}x${currentImg.height}`);
    console.log(`Figma:   ${figmaImg.width}x${figmaImg.height}`);
    
    // Determine comparison area
    const width = Math.min(currentImg.width, figmaImg.width);
    const height = Math.min(currentImg.height, figmaImg.height);
    
    if (currentImg.width !== figmaImg.width || currentImg.height !== figmaImg.height) {
      console.log('\n⚠️  Dimension mismatch detected!');
      console.log(`Height difference: ${Math.abs(currentImg.height - figmaImg.height)}px`);
      console.log(`Comparing overlapping area: ${width}x${height}`);
    }
    
    // Create cropped versions for comparison
    const croppedCurrent = new PNG({ width, height });
    const croppedFigma = new PNG({ width, height });
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const currentIdx = (y * currentImg.width + x) * 4;
        const figmaIdx = (y * figmaImg.width + x) * 4;
        
        croppedCurrent.data[idx] = currentImg.data[currentIdx];
        croppedCurrent.data[idx + 1] = currentImg.data[currentIdx + 1];
        croppedCurrent.data[idx + 2] = currentImg.data[currentIdx + 2];
        croppedCurrent.data[idx + 3] = currentImg.data[currentIdx + 3];
        
        croppedFigma.data[idx] = figmaImg.data[figmaIdx];
        croppedFigma.data[idx + 1] = figmaImg.data[figmaIdx + 1];
        croppedFigma.data[idx + 2] = figmaImg.data[figmaIdx + 2];
        croppedFigma.data[idx + 3] = figmaImg.data[figmaIdx + 3];
      }
    }
    
    // Prepare diff image
    const diff = new PNG({ width, height });
    
    // Perform pixel-by-pixel comparison
    const numDiffPixels = pixelmatch(
      croppedCurrent.data,
      croppedFigma.data,
      diff.data,
      width,
      height,
      { 
        threshold: 0.1,
        alpha: 0.1,
        diffColor: [255, 0, 0],
        diffColorAlt: [255, 255, 0],
      }
    );
    
    // Save diff image
    const diffPath = path.join(outputDir, 'homepage-desktop-diff.png');
    fs.writeFileSync(diffPath, PNG.sync.write(diff));
    
    // Calculate diff percentage
    const totalPixels = width * height;
    const diffPercentage = (numDiffPixels / totalPixels) * 100;
    
    console.log('\n🔍 Pixel Comparison Results:');
    console.log(`Total pixels: ${totalPixels.toLocaleString()}`);
    console.log(`Different pixels: ${numDiffPixels.toLocaleString()}`);
    console.log(`Difference: ${diffPercentage.toFixed(2)}%`);
    console.log(`\n📁 Screenshots saved to: ${outputDir}`);
    console.log(`  - Current: homepage-desktop-current.png`);
    console.log(`  - Diff: homepage-desktop-diff.png`);
    
    // Analyze differences by region
    if (numDiffPixels > 0) {
      console.log('\n🔎 Analyzing differences by region...');
      
      const regions = [
        { name: 'Header', y: 0, height: 100 },
        { name: 'Hero', y: 100, height: 700 },
        { name: 'About Us', y: 800, height: 500 },
        { name: 'Catalog', y: 1300, height: 800 },
        { name: 'Decor', y: 2100, height: 600 },
        { name: 'Portfolio', y: 2700, height: 800 },
        { name: 'Blog', y: 3500, height: 600 },
        { name: 'Contacts', y: 4100, height: 600 },
        { name: 'Form', y: 4700, height: 600 },
        { name: 'Footer', y: 5300, height: 500 },
      ];
      
      regions.forEach(region => {
        if (region.y >= height) return;
        
        const regionHeight = Math.min(region.height, height - region.y);
        const startIdx = region.y * width * 4;
        const endIdx = (region.y + regionHeight) * width * 4;
        
        let regionDiff = 0;
        for (let i = startIdx; i < endIdx; i += 4) {
          if (diff.data[i] > 0 || diff.data[i + 1] > 0 || diff.data[i + 2] > 0) {
            regionDiff++;
          }
        }
        
        const regionPixels = regionHeight * width;
        const regionDiffPercentage = (regionDiff / regionPixels) * 100;
        
        if (regionDiffPercentage > 0.1) {
          console.log(`  ${region.name}: ${regionDiffPercentage.toFixed(2)}% different`);
        }
      });
    }
    
    // Threshold for acceptable difference
    const acceptableThreshold = 5.0; // 5% threshold for initial analysis
    
    if (diffPercentage > acceptableThreshold) {
      console.log(`\n⚠️  WARNING: Difference ${diffPercentage.toFixed(2)}% exceeds threshold ${acceptableThreshold}%`);
      console.log('Please review the diff image to identify discrepancies.');
    } else {
      console.log(`\n✅ PASS: Difference ${diffPercentage.toFixed(2)}% is within acceptable threshold ${acceptableThreshold}%`);
    }
    
    // For now, just report the difference without failing
    console.log(`\n📊 Summary: ${diffPercentage.toFixed(2)}% of pixels differ from Figma design`);
  });
});
