#!/usr/bin/env node
/**
 * Professional Storybook-based Visual Testing System
 * 
 * Architecture:
 * 1. Capture isolated component from Storybook (no external dependencies)
 * 2. Compare against Figma baseline with AI-powered analysis
 * 3. Generate actionable fix recommendations
 * 
 * Benefits:
 * - Clean component isolation (no Hero/Header interference)
 * - Deterministic rendering (same every time)
 * - AI-friendly comparison (structured, focused diffs)
 */

import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STORYBOOK_URL = 'http://localhost:6006';
const FIXTURES_DIR = path.join(__dirname, '../tests/visual/fixtures');
const OUTPUT_DIR = path.join(__dirname, '../test-results/storybook-visual');

/**
 * Configuration for each component test
 */
const COMPONENT_TESTS = {
	aboutUs: {
		storyPath: 'organisms-aboutus--visual-test',
		figmaBaseline: path.join(FIXTURES_DIR, 'figma/desktop/about.png'),
		viewport: { width: 1440, height: 900 },
		threshold: 0.02, // 2% tolerance for anti-aliasing
		waitForFonts: true
	}
};

/**
 * Capture component from Storybook
 */
async function captureStorybook(storyPath, viewport) {
	const browser = await chromium.launch();
	const context = await browser.newContext({
		viewport,
		deviceScaleFactor: 1
	});
	const page = await context.newPage();

	try {
		const url = `${STORYBOOK_URL}/iframe.html?id=${storyPath}&viewMode=story`;
		console.log(`📸 Capturing: ${url}`);
		
		await page.goto(url, { waitUntil: 'networkidle' });
		
		// Wait for fonts
		await page.evaluate(() => document.fonts.ready);
		await page.waitForTimeout(1000);

		// Find the component root - look for CanvasSection wrapper or direct section
		let component = await page.locator('[data-testid="about-us"]').first();
		const componentCount = await component.count();
		
		if (componentCount === 0) {
			// Fallback: capture the storybook root
			console.log('   ⚠️  data-testid not found, using #storybook-root');
			component = await page.locator('#storybook-root').first();
		}
		
		await component.waitFor({ state: 'visible', timeout: 10000 });

		// Capture screenshot
		const screenshot = await component.screenshot({ type: 'png' });
		
		return screenshot;
	} finally {
		await browser.close();
	}
}

/**
 * Compare images with pixelmatch
 */
function compareImages(img1Buffer, img2Buffer, threshold) {
	const img1 = PNG.sync.read(img1Buffer);
	const img2 = PNG.sync.read(img2Buffer);

	// Handle dimension mismatches - crop if needed
	if (img1.width !== img2.width || img1.height !== img2.height) {
		console.log(`   ⚠️  Dimension mismatch: baseline ${img1.width}×${img1.height} vs actual ${img2.width}×${img2.height}`);
		
		// Detect if baseline has padding (baseline larger than actual)
		if (img1.width >= img2.width && img1.height >= img2.height) {
			console.log(`   🔍 Detecting content bounds in baseline (removing padding)...`);
			
			// Auto-detect content area (non-white pixels)
			const rgbPaddingThreshold = 250; // RGB > 250 = white padding
			
			let left = 0, right = img1.width, top = 0, bottom = img1.height;
			
			// Find left boundary
			outer: for (let x = 0; x < img1.width; x++) {
				for (let y = 0; y < img1.height; y += 5) {
					const idx = (y * img1.width + x) * 4;
					if (img1.data[idx] < rgbPaddingThreshold || img1.data[idx+1] < rgbPaddingThreshold || img1.data[idx+2] < rgbPaddingThreshold) {
						left = x;
						break outer;
					}
				}
			}
			
			// Find right boundary
			outer2: for (let x = img1.width - 1; x >= 0; x--) {
				for (let y = 0; y < img1.height; y += 5) {
					const idx = (y * img1.width + x) * 4;
					if (img1.data[idx] < rgbPaddingThreshold || img1.data[idx+1] < rgbPaddingThreshold || img1.data[idx+2] < rgbPaddingThreshold) {
						right = x + 1;
						break outer2;
					}
				}
			}
			
			// Find top boundary
			outer3: for (let y = 0; y < img1.height; y++) {
				for (let x = left; x < right; x += 5) {
					const idx = (y * img1.width + x) * 4;
					if (img1.data[idx] < rgbPaddingThreshold || img1.data[idx+1] < rgbPaddingThreshold || img1.data[idx+2] < rgbPaddingThreshold) {
						top = y;
						break outer3;
					}
				}
			}
			
			// Find bottom boundary
			outer4: for (let y = img1.height - 1; y >= 0; y--) {
				for (let x = left; x < right; x += 5) {
					const idx = (y * img1.width + x) * 4;
					if (img1.data[idx] < rgbPaddingThreshold || img1.data[idx+1] < rgbPaddingThreshold || img1.data[idx+2] < rgbPaddingThreshold) {
						bottom = y + 1;
						break outer4;
					}
				}
			}
			
			const contentWidth = right - left;
			const contentHeight = bottom - top;
			
			console.log(`   ✂️  Content bounds: left=${left}px, right=${right}px, top=${top}px, bottom=${bottom}px`);
			console.log(`   ✂️  Cropping baseline from ${img1.width}×${img1.height} to ${contentWidth}×${contentHeight}`);
			
			// Crop baseline to content
			const croppedImg1 = new PNG({ width: contentWidth, height: contentHeight });
			PNG.bitblt(img1, croppedImg1, left, top, contentWidth, contentHeight, 0, 0);
			
			// Now recurse with cropped baseline vs actual
			return compareImages(PNG.sync.write(croppedImg1), img2Buffer, threshold);
		}
		
		// If only height differs, crop the taller one
		if (img1.width === img2.width) {
			if (img1.height > img2.height) {
				console.log(`   ✂️  Cropping baseline from ${img1.height}px to ${img2.height}px`);
				const croppedImg1 = new PNG({ width: img2.width, height: img2.height });
				PNG.bitblt(img1, croppedImg1, 0, 0, img2.width, img2.height, 0, 0);
				return compareImages(PNG.sync.write(croppedImg1), img2Buffer, threshold);
			} else if (img2.height > img1.height) {
				console.log(`   ✂️  Cropping actual from ${img2.height}px to ${img1.height}px`);
				const croppedImg2 = new PNG({ width: img1.width, height: img1.height });
				PNG.bitblt(img2, croppedImg2, 0, 0, img1.width, img1.height, 0, 0);
				return compareImages(img1Buffer, PNG.sync.write(croppedImg2), threshold);
			}
		}
		
		return {
			passed: false,
			error: `Dimension mismatch: baseline ${img1.width}×${img1.height} vs actual ${img2.width}×${img2.height}`,
			dimensionMismatch: true
		};
	}

	const { width, height } = img1;
	const diff = new PNG({ width, height });

	const numDiffPixels = pixelmatch(
		img1.data,
		img2.data,
		diff.data,
		width,
		height,
		{ threshold: 0.1 }
	);

	const totalPixels = width * height;
	const diffPercentage = (numDiffPixels / totalPixels) * 100;

	return {
		passed: diffPercentage <= threshold,
		diffPercentage,
		numDiffPixels,
		totalPixels,
		diffImage: PNG.sync.write(diff),
		dimensions: { width, height }
	};
}

/**
 * AI-powered diff analysis using Claude Vision
 */
async function analyzeWithAI(baselineBuffer, actualBuffer, diffBuffer) {
	const apiKey = process.env.ANTHROPIC_API_KEY;
	
	if (!apiKey) {
		console.log('\n⚠️  Set ANTHROPIC_API_KEY for AI-powered analysis');
		return null;
	}

	const encodeBase64 = (buffer) => buffer.toString('base64');

	const prompt = `Analyze these visual regression test results:

**BASELINE (Figma Design - Expected):**
Clean export from Figma design specification.

**ACTUAL (Storybook Component - Current Implementation):**
Isolated component rendered in Storybook (no external dependencies).

**DIFF (Pixelmatch Comparison):**
Red pixels = differences detected.

## Analysis Tasks:

### 1. Categorize Issues by Root Cause
- **Layout**: Positioning, spacing, alignment
- **Typography**: Font family, size, weight, line-height, letter-spacing
- **Colors**: Background, text, borders
- **Images**: Loading, sizing, positioning, aspect ratio
- **Rendering**: Anti-aliasing, sub-pixel differences

### 2. For Each Issue:
- **Location**: Describe pixel coordinates or visual region
- **Severity**: CRITICAL (layout/missing), MEDIUM (visual mismatch), LOW (anti-aliasing)
- **Root Cause**: Why it's happening
- **Fix**: Exact CSS/code changes needed

### 3. Priority Matrix:
\`\`\`
CRITICAL → Fix immediately (blocks pixel-perfect)
MEDIUM  → Fix for production (visible differences)
LOW     → Optional (sub-pixel, rendering artifacts)
\`\`\`

### 4. Implementation Quality Score:
- Layout accuracy: X%
- Typography match: X%
- Color fidelity: X%
- Image placement: X%
- **Overall: X%** (pixel-perfect at 98%+)

Be specific, technical, and actionable. Reference CSS properties, pixel values, and Figma layer names.`;

	try {
		const response = await fetch('https://api.anthropic.com/v1/messages', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'x-api-key': apiKey,
				'anthropic-version': '2023-06-01'
			},
			body: JSON.stringify({
				model: 'claude-3-5-sonnet-20241022',
				max_tokens: 4096,
				messages: [{
					role: 'user',
					content: [
						{ type: 'text', text: prompt },
						{
							type: 'image',
							source: {
								type: 'base64',
								media_type: 'image/png',
								data: encodeBase64(baselineBuffer)
							}
						},
						{
							type: 'image',
							source: {
								type: 'base64',
								media_type: 'image/png',
								data: encodeBase64(actualBuffer)
							}
						},
						{
							type: 'image',
							source: {
								type: 'base64',
								media_type: 'image/png',
								data: encodeBase64(diffBuffer)
							}
						}
					]
				}]
			})
		});

		if (!response.ok) {
			const error = await response.json();
			throw new Error(`API Error: ${JSON.stringify(error)}`);
		}

		const data = await response.json();
		return data.content[0].text;
	} catch (error) {
		console.error('❌ AI analysis failed:', error.message);
		return null;
	}
}

/**
 * Run visual test for a component
 */
async function testComponent(componentName, config) {
	console.log(`\n${'='.repeat(60)}`);
	console.log(`🔬 Testing: ${componentName}`);
	console.log(`${'='.repeat(60)}\n`);

	// Ensure output directory exists
	const componentOutputDir = path.join(OUTPUT_DIR, componentName);
	fs.mkdirSync(componentOutputDir, { recursive: true });

	// Capture from Storybook
	console.log('1️⃣ Capturing component from Storybook...');
	const actualBuffer = await captureStorybook(config.storyPath, config.viewport);
	fs.writeFileSync(path.join(componentOutputDir, 'actual.png'), actualBuffer);
	console.log(`   ✅ Saved: actual.png`);

	// Load Figma baseline
	console.log('\n2️⃣ Loading Figma baseline...');
	if (!fs.existsSync(config.figmaBaseline)) {
		console.error(`   ❌ Baseline not found: ${config.figmaBaseline}`);
		return;
	}
	const baselineBuffer = fs.readFileSync(config.figmaBaseline);
	console.log(`   ✅ Loaded: ${config.figmaBaseline}`);

	// Compare images
	console.log('\n3️⃣ Comparing images...');
	const comparison = compareImages(baselineBuffer, actualBuffer, config.threshold);

	if (comparison.dimensionMismatch) {
		console.error(`   ❌ ${comparison.error}`);
		return;
	}

	// Save diff image
	fs.writeFileSync(path.join(componentOutputDir, 'diff.png'), comparison.diffImage);
	console.log(`   ✅ Diff image saved`);

	// Results
	console.log(`\n📊 Results:`);
	console.log(`   Dimensions: ${comparison.dimensions.width}×${comparison.dimensions.height}`);
	console.log(`   Diff pixels: ${comparison.numDiffPixels.toLocaleString()} / ${comparison.totalPixels.toLocaleString()}`);
	console.log(`   Diff percentage: ${comparison.diffPercentage.toFixed(4)}%`);
	console.log(`   Threshold: ${config.threshold * 100}%`);
	console.log(`   Status: ${comparison.passed ? '✅ PASSED' : '❌ FAILED'}`);

	// AI Analysis
	if (!comparison.passed) {
		console.log('\n4️⃣ Running AI analysis...');
		const analysis = await analyzeWithAI(baselineBuffer, actualBuffer, comparison.diffImage);
		
		// Save report
		const report = `# Visual Test Report: ${componentName}
Generated: ${new Date().toISOString()}

## Test Configuration
- **Storybook**: ${STORYBOOK_URL}/iframe.html?id=${config.storyPath}
- **Viewport**: ${config.viewport.width}×${config.viewport.height}
- **Threshold**: ${config.threshold * 100}%

## Results
- **Status**: ${comparison.passed ? 'PASSED ✅' : 'FAILED ❌'}
- **Diff Percentage**: ${comparison.diffPercentage.toFixed(4)}%
- **Diff Pixels**: ${comparison.numDiffPixels.toLocaleString()} / ${comparison.totalPixels.toLocaleString()}
- **Dimensions**: ${comparison.dimensions.width}×${comparison.dimensions.height}

## Artifacts
- \`actual.png\` - Storybook capture
- \`diff.png\` - Highlighted differences (red = mismatch)
- Figma baseline: ${config.figmaBaseline}

---

${analysis || '⚠️  AI analysis not available (set ANTHROPIC_API_KEY)'}

---

## Next Steps
1. Review diff image to identify red regions
2. Apply recommended fixes to AboutUs.svelte
3. Re-run test: \`node scripts/storybook-visual-test.mjs\`
4. Verify diff drops below ${config.threshold * 100}%
`;

		fs.writeFileSync(path.join(componentOutputDir, 'report.md'), report);
		console.log(`   📄 Report saved: ${path.join(componentOutputDir, 'report.md')}`);
	}

	return comparison;
}

/**
 * Main execution
 */
async function main() {
	console.log('🚀 Professional Storybook Visual Testing\n');
	console.log('Prerequisites:');
	console.log('  1. Storybook running at http://localhost:6006');
	console.log('  2. Fonts loaded (@fontsource packages)');
	console.log('  3. Figma baselines in tests/visual/fixtures/figma/\n');

	// Test all components
	for (const [name, config] of Object.entries(COMPONENT_TESTS)) {
		await testComponent(name, config);
	}

	console.log(`\n${'='.repeat(60)}`);
	console.log('✅ Testing complete!');
	console.log(`📁 Results: ${OUTPUT_DIR}`);
	console.log(`${'='.repeat(60)}\n`);
}

main().catch(console.error);
