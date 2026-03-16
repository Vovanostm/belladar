/**
 * Pixel-by-pixel screenshot comparison utility for visual regression tests.
 * Uses pixelmatch for diff calculation and pngjs for PNG handling.
 */

/// <reference path="../pngjs.d.ts" />
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { mkdirSync } from 'node:fs';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

export interface CompareResult {
	/** Whether the comparison passed (diff < threshold). */
	passed: boolean;
	/** Total number of pixels in the image. */
	totalPixels: number;
	/** Number of differing pixels. */
	diffPixels: number;
	/** Diff percentage (0-100). */
	diffPercentage: number;
	/** Path to diff image (if saved). */
	diffImagePath?: string;
	/** Width of compared images. */
	width: number;
	/** Height of compared images. */
	height: number;
}

export interface CompareOptions {
	/** Maximum allowed diff percentage (default: 1). */
	threshold?: number;
	/** Pixelmatch sensitivity 0-1 (default: 0.1). */
	pixelThreshold?: number;
	/** Directory to save diff images on failure. */
	diffOutputDir?: string;
	/** Name for diff image file. */
	diffImageName?: string;
	/** Allow height differences for auto-height sections (default: false). */
	allowHeightDifference?: boolean;
	/** Max height difference percentage allowed (default: 30). */
	maxHeightDifferencePercent?: number;
}

/**
 * Compares two PNG buffers pixel-by-pixel.
 * Returns typed result with metrics.
 */
export function compareImages(
	actualBuffer: Buffer,
	expectedBuffer: Buffer,
	options: CompareOptions = {}
): CompareResult {
	const {
		threshold = 1,
		pixelThreshold = 0.1,
		diffOutputDir,
		diffImageName = 'diff.png',
		allowHeightDifference = false,
		maxHeightDifferencePercent = 30,
	} = options;

	const img1 = PNG.sync.read(actualBuffer);
	const img2 = PNG.sync.read(expectedBuffer);

	// Width must always match (viewport width is fixed)
	if (img1.width !== img2.width) {
		return {
			passed: false,
			totalPixels: img1.width * img1.height,
			diffPixels: img1.width * img1.height,
			diffPercentage: 100,
			width: img1.width,
			height: img1.height,
		};
	}

	// For auto-height sections, allow height differences within threshold
	if (img1.height !== img2.height) {
		if (!allowHeightDifference) {
			return {
				passed: false,
				totalPixels: img1.width * img1.height,
				diffPixels: img1.width * img1.height,
				diffPercentage: 100,
				width: img1.width,
				height: img1.height,
			};
		}

		// Calculate height difference percentage
		const heightDiffPercent = Math.abs(img1.height - img2.height) / Math.max(img1.height, img2.height) * 100;
		
		if (heightDiffPercent > maxHeightDifferencePercent) {
			return {
				passed: false,
				totalPixels: img1.width * img1.height,
				diffPixels: img1.width * img1.height,
				diffPercentage: 100,
				width: img1.width,
				height: img1.height,
			};
		}

		// Heights differ but within acceptable range - crop to smaller height for comparison
		const minHeight = Math.min(img1.height, img2.height);
		const width = img1.width;
		
		// Create cropped versions for comparison
		const croppedImg1 = new PNG({ width, height: minHeight });
		const croppedImg2 = new PNG({ width, height: minHeight });
		
		// Copy pixel data for cropped region (top portion)
		for (let y = 0; y < minHeight; y++) {
			for (let x = 0; x < width; x++) {
				const idx = (y * width + x) * 4;
				croppedImg1.data[idx] = img1.data[idx];
				croppedImg1.data[idx + 1] = img1.data[idx + 1];
				croppedImg1.data[idx + 2] = img1.data[idx + 2];
				croppedImg1.data[idx + 3] = img1.data[idx + 3];
				
				croppedImg2.data[idx] = img2.data[idx];
				croppedImg2.data[idx + 1] = img2.data[idx + 1];
				croppedImg2.data[idx + 2] = img2.data[idx + 2];
				croppedImg2.data[idx + 3] = img2.data[idx + 3];
			}
		}
		
		// Compare cropped versions
		const totalPixels = width * minHeight;
		const diff = new PNG({ width, height: minHeight });
		
		const diffPixels = pixelmatch(
			croppedImg1.data,
			croppedImg2.data,
			diff.data,
			width,
			minHeight,
			{ threshold: pixelThreshold }
		);
		
		const diffPercentage = totalPixels > 0 ? (diffPixels / totalPixels) * 100 : 0;
		const passed = diffPercentage < threshold;
		
		let diffImagePath: string | undefined;
		if (!passed && diffOutputDir) {
			mkdirSync(diffOutputDir, { recursive: true });
			diffImagePath = join(diffOutputDir, diffImageName);
			writeFileSync(diffImagePath, PNG.sync.write(diff));
		}
		
		return {
			passed,
			totalPixels,
			diffPixels,
			diffPercentage,
			diffImagePath,
			width,
			height: minHeight,
		};
	}

	const { width, height } = img1;
	const totalPixels = width * height;
	const diff = new PNG({ width, height });

	const diffPixels = pixelmatch(
		img1.data,
		img2.data,
		diff.data,
		width,
		height,
		{ threshold: pixelThreshold }
	);

	const diffPercentage = totalPixels > 0 ? (diffPixels / totalPixels) * 100 : 0;
	const passed = diffPercentage < threshold;

	let diffImagePath: string | undefined;
	if (!passed && diffOutputDir) {
		mkdirSync(diffOutputDir, { recursive: true });
		diffImagePath = join(diffOutputDir, diffImageName);
		writeFileSync(diffImagePath, PNG.sync.write(diff));
	}

	return {
		passed,
		totalPixels,
		diffPixels,
		diffPercentage,
		diffImagePath,
		width,
		height,
	};
}

/**
 * Loads reference image from path.
 * Returns path for use in error messages.
 */
export function loadReferenceImage(path: string): { buffer: Buffer; path: string } {
	if (!existsSync(path)) {
		throw new Error(`Reference image not found: ${path}. Run with --update to generate baselines.`);
	}
	return { buffer: readFileSync(path), path };
}

/**
 * Ensures directory exists for a file path.
 */
export function ensureDirForFile(filePath: string): void {
	mkdirSync(dirname(filePath), { recursive: true });
}
