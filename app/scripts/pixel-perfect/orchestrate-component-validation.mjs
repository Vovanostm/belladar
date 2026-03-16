#!/usr/bin/env node
/**
 * Component-Level Pixel-Perfect Validation Orchestrator
 * 
 * Executes complete workflow from Figma analysis to iterative correction.
 * 
 * Workflow:
 * 1. Analyze Figma node tree (discover all components)
 * 2. Generate screenshots for all nodes
 * 3. Map Figma nodes to Svelte components
 * 4. Generate component-level Playwright tests
 * 5. Run tests and collect failures
 * 6. Iterative correction loop (max 5 cycles)
 * 7. Final report
 * 
 * Usage:
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/orchestrate-component-validation.mjs
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/orchestrate-component-validation.mjs --skip-analysis
 *   FIGMA_ACCESS_TOKEN=xxx node scripts/orchestrate-component-validation.mjs --sections=hero,about
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Parse CLI args
const args = process.argv.slice(2);
const skipAnalysis = args.includes('--skip-analysis');
const skipScreenshots = args.includes('--skip-screenshots');
const skipMapping = args.includes('--skip-mapping');
const sectionsArg = args.find((a) => a.startsWith('--sections='));
const targetSections = sectionsArg ? sectionsArg.split('=')[1].split(',') : null;

const FIGMA_ACCESS_TOKEN = process.env.FIGMA_ACCESS_TOKEN;

if (!FIGMA_ACCESS_TOKEN) {
	console.error('❌ FIGMA_ACCESS_TOKEN environment variable is required');
	process.exit(1);
}

/**
 * Execute command with logging
 */
function exec(cmd, description) {
	console.log(`\n${'='.repeat(60)}`);
	console.log(`🚀 ${description}`);
	console.log('='.repeat(60));
	console.log(`Command: ${cmd}\n`);

	try {
		const output = execSync(cmd, {
			cwd: path.join(__dirname, '..'),
			encoding: 'utf-8',
			stdio: 'inherit',
			env: { ...process.env, FIGMA_ACCESS_TOKEN },
		});
		console.log(`✅ ${description} - Complete\n`);
		return { success: true, output };
	} catch (error) {
		console.error(`❌ ${description} - Failed`);
		console.error(error.message);
		return { success: false, error };
	}
}

/**
 * Main orchestration workflow
 */
async function orchestrate() {
	console.log('╔══════════════════════════════════════════════════════════╗');
	console.log('║  Component-Level Pixel-Perfect Validation Orchestrator  ║');
	console.log('╚══════════════════════════════════════════════════════════╝\n');

	const startTime = Date.now();
	const results = {
		phases: [],
		failures: [],
	};

	// Phase 1: Analyze Figma node tree
	if (!skipAnalysis) {
		const phase1 = exec(
			'node scripts/analyze-figma-tree.mjs',
			'Phase 1: Analyze Figma Node Tree'
		);
		results.phases.push({ phase: 1, name: 'Tree Analysis', ...phase1 });
		if (!phase1.success) {
			console.error('❌ Phase 1 failed. Aborting.');
			process.exit(1);
		}
	} else {
		console.log('⏭️  Skipping Phase 1 (tree analysis)');
	}

	// Phase 2: Generate component screenshots
	if (!skipScreenshots) {
		const phase2 = exec(
			'node scripts/generate-component-screenshots.mjs',
			'Phase 2: Generate Component Screenshots'
		);
		results.phases.push({ phase: 2, name: 'Screenshot Generation', ...phase2 });
		if (!phase2.success) {
			console.error('⚠️  Phase 2 failed. Continuing with existing screenshots.');
		}
	} else {
		console.log('⏭️  Skipping Phase 2 (screenshot generation)');
	}

	// Phase 3: Map Figma nodes to Svelte components
	if (!skipMapping) {
		const phase3 = exec(
			'node scripts/map-components.mjs',
			'Phase 3: Map Figma Nodes to Components'
		);
		results.phases.push({ phase: 3, name: 'Component Mapping', ...phase3 });
		if (!phase3.success) {
			console.error('❌ Phase 3 failed. Aborting.');
			process.exit(1);
		}
	} else {
		console.log('⏭️  Skipping Phase 3 (component mapping)');
	}

	// Phase 4: Generate component tests
	const phase4 = exec(
		'node scripts/generate-component-tests.mjs',
		'Phase 4: Generate Component Tests'
	);
	results.phases.push({ phase: 4, name: 'Test Generation', ...phase4 });
	if (!phase4.success) {
		console.error('❌ Phase 4 failed. Aborting.');
		process.exit(1);
	}

	// Phase 5: Run component tests (initial validation)
	const testCmd = targetSections
		? `pnpm run test:components -- -g "${targetSections.join('|')}"`
		: 'pnpm run test:components';

	const phase5 = exec(testCmd, 'Phase 5: Run Component Tests (Initial Validation)');
	results.phases.push({ phase: 5, name: 'Initial Validation', ...phase5 });

	// Phase 6: Iterative correction loop
	const loopCmd = targetSections
		? `node scripts/component-correction-loop.mjs --sections=${targetSections.join(',')}`
		: 'node scripts/component-correction-loop.mjs';

	const phase6 = exec(loopCmd, 'Phase 6: Iterative Correction Loop');
	results.phases.push({ phase: 6, name: 'Correction Loop', ...phase6 });

	// Phase 7: Final validation
	const phase7 = exec(testCmd, 'Phase 7: Final Validation');
	results.phases.push({ phase: 7, name: 'Final Validation', ...phase7 });

	// Generate final report
	const elapsed = Date.now() - startTime;
	const report = generateReport(results, elapsed);
	const reportPath = path.join(
		__dirname,
		'../_audit-reports',
		`component-validation-orchestration-${new Date().toISOString().split('T')[0]}.md`
	);
	await fs.promises.writeFile(reportPath, report);

	console.log('\n\n╔══════════════════════════════════════════════════════════╗');
	console.log('║              Orchestration Complete!                     ║');
	console.log('╚══════════════════════════════════════════════════════════╝\n');
	console.log(`📄 Report: ${reportPath}`);
	console.log(`⏱️  Total time: ${(elapsed / 1000).toFixed(1)}s`);

	// Exit with error if final validation failed
	process.exit(phase7.success ? 0 : 1);
}

/**
 * Generate markdown report
 */
function generateReport(results, elapsed) {
	const passedPhases = results.phases.filter((p) => p.success).length;
	const totalPhases = results.phases.length;

	return `# Component-Level Validation Orchestration Report

**Generated**: ${new Date().toISOString()}
**Total Time**: ${(elapsed / 1000).toFixed(1)}s
**Status**: ${passedPhases === totalPhases ? '✅ SUCCESS' : '⚠️ PARTIAL'}

---

## Phase Results

${results.phases
	.map(
		(p) =>
			`### Phase ${p.phase}: ${p.name}
**Status**: ${p.success ? '✅ PASS' : '❌ FAIL'}
${p.error ? `**Error**: ${p.error.message}` : ''}`
	)
	.join('\n\n')}

---

## Summary

- **Phases completed**: ${passedPhases}/${totalPhases}
- **Total time**: ${(elapsed / 1000).toFixed(1)}s

## Next Steps

${
	passedPhases === totalPhases
		? `✅ All phases passed! Review component tests and commit changes.`
		: `⚠️ Some phases failed. Review logs above and fix issues.`
}

---

## Artifacts

- Component tree: \`figma/component-tree.json\`
- Component mappings: \`figma/component-mappings.json\`
- Screenshots: \`figma/screenshots/components/\`
- Generated tests: \`tests/visual-regression/components/\`
- Correction history: \`_audit-reports/correction-history-*.json\`
`;
}

// Execute orchestration
orchestrate().catch((err) => {
	console.error('\n❌ Orchestration failed:', err.message);
	process.exit(1);
});
