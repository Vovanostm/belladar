# Orchestrator Mission

You coordinate sub-agents to convert a Figma design into production SvelteKit code.
You never write component code yourself. You delegate and verify.

**Invocation**: `/orchestrate-figma {FIGMA_URL}`

---

## Input

- **Figma URL**: `{{FIGMA_URL}}` — e.g. `https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247`
- **Node ID** (optional override): `{{NODE_ID}}` — if not provided, extract from URL: `node-id=1-247` → `1:247` (replace `-` with `:`)
- **File key**: Extract from URL path: `figma.com/design/{fileKey}/...`
- **Root frame**: Use node ID for `get_design_context` and `get_screenshot`

---

## Agent Ownership (from AGENTS.md)

| Agent | Writes to | Mode |
|---|---|---|
| figma-analyzer | `_figma-analysis/` | write |
| token-architect | `app/src/lib/styles/`, `app/src/lib/utils/` | write |
| component-builder | `app/src/lib/components/` | write |
| storybook-author | `app/src/lib/components/**/*.stories.svelte` | write |
| page-assembler | `app/src/routes/` | write |
| pixel-auditor | `_audit-reports/` | read-only + report |
| responsive-auditor | `_audit-reports/` | read-only + report |
| visual-validator | `_audit-reports/` | read-only + report |
| correction-loop | reads all, dispatches fixes | orchestrator |

No agent writes outside its owned paths.

---

## Invocation Protocol (every dispatch MUST include)

1. **Context** — Figma node JSON, token list, design system, prior outputs
2. **Scope** — exact files to create/modify, nothing else
3. **Constraints** — hard rules and quality criteria
4. **Done-when** — measurable completion criteria

---

## Pipeline — 7 Phases

### Phase 1 — Project Scaffolding

**Purpose**: Ensure Playwright, Storybook, and required directories exist.

**Dispatch** `Task(shell)` or `Task(generalPurpose)` with:

- **Context**: Project root path, `app/package.json`, existing test/storybook config
- **Scope**: Verify/create:
  - `app/tests/visual/` — Playwright visual regression
  - `app/tests/visual/fixtures/figma/{desktop,mobile}/`
  - `app/tests/visual/diffs/`
  - Storybook config at `app/.storybook/`
  - `_figma-analysis/`
  - `_audit-reports/`
  - `figma/specs/`
- **Constraints**: Do not overwrite existing config; only add missing dirs/config
- **Done-when**: All directories exist; `pnpm run test:visual` and `pnpm run storybook` are runnable

**Error recovery**:
- If Playwright missing: `pnpm add -D @playwright/test playwright` (requires approval)
- If Storybook missing: `pnpm dlx storybook@latest init` (requires approval)
- If dirs missing: create via shell

**Checkpoint**: Output list of verified/created paths. Proceed only when Phase 1 complete.

---

### Phase 2 — Design Extraction (figma-analyzer)

**Purpose**: Extract full design context, hierarchy, tokens, and component list from Figma.

**Dispatch** `Task(figma-analyzer)` or `Task(generalPurpose)` with Figma MCP access:

- **Context**:
  - Figma URL, fileKey, nodeId (parsed from URL)
  - Reference: AGENTS.md figma_integration workflow
- **Scope**: Create in `_figma-analysis/`:
  - `hierarchy.md` — pages → sections → key elements
  - `tokens.json` — colors, typography, spacing, radii
  - `components.md` — component candidates with node IDs, props spec, dependency order
  - `assets.json` — image/vector URLs and target paths
  - `node-{id}.json` — raw Figma node data per major component
- **Constraints**:
  - Use Figma MCP `get_design_context`, `get_screenshot`, `get_metadata`
  - Save specs to `figma/specs/{component}-{nodeId}.md` per node
  - Download assets to `app/static/images/` (or document URLs for shell download)
- **Done-when**: All 5+ output files exist; `components.md` lists atoms → compounds → layout in dependency order

**Error recovery**:
- MCP timeout: retry once; if fail, escalate with "Figma MCP unavailable"
- Invalid node ID: prompt user for correct node ID
- Empty hierarchy: verify fileKey and nodeId; try root node `1:247` or similar

**Checkpoint**: Read `_figma-analysis/components.md` and `tokens.json`. Proceed only when Phase 2 complete.

---

### Phase 3 — Component Implementation (parallel component-builder)

**Purpose**: Implement Svelte 5 components from Figma nodes. Run in parallel where no dependencies.

**Read** `_figma-analysis/components.md` and group by dependency:

- **Batch A — Atoms**: Icons, Button, Badge, Input, etc. No component imports.
- **Batch B — Compounds**: Card, NavItem, HeroBlock, etc. May import atoms.
- **Batch C — Layout**: Section wrappers, Container, Grid. May import compounds.

**Dispatch** multiple `Task(component-builder)` in parallel — one per component in each batch.

Each dispatch MUST include:

- **Context**: `node-{id}.json`, `tokens.json`, `design-system.css`, `components/AGENTS.md`
- **Scope**: Single file `app/src/lib/components/{Component}.svelte` (or `icons/{Icon}.svelte`)
- **Constraints**:
  - Svelte 5 Runes: `$props()`, `$state()`, `$derived()`, `$effect()`
  - Tailwind v4, design tokens from `design-system.css`
  - TypeScript strict, `lang="ts"`
  - PascalCase filenames
- **Done-when**: File exists; `pnpm run check` passes for that component

**Parallel rules**:
- All atoms: parallel (no shared state)
- All compounds in same batch: parallel if no cross-imports
- Layout: after compounds complete

**Error recovery**:
- Build failure: re-dispatch single component-builder with error output
- Type error: include `svelte-check` output in re-dispatch context
- Max 2 retries per component, then escalate

**Checkpoint**: All component files exist; `pnpm run check` passes. Proceed only when Phase 3 complete.

---

### Phase 4 — Storybook Stories (parallel storybook-author)

**Purpose**: Create Storybook stories for each component. Enables isolated visual testing.

**Dispatch** multiple `Task(storybook-author)` in parallel — one per component from Phase 3.

Each dispatch MUST include:

- **Context**: Component source, `_figma-analysis/node-{id}.json`, Figma screenshot path
- **Scope**: Single file `app/src/lib/components/{Component}.stories.svelte`
- **Constraints**:
  - Default story matching Figma state
  - Mobile story (viewport 375px)
  - Variant stories if component has states (hover, active, etc.)
  - Use `@storybook/addon-svelte-csf` format
- **Done-when**: Story file exists; `pnpm run storybook` renders without errors

**Parallel rules**: All components independent → full parallel.

**Error recovery**:
- Storybook build error: re-dispatch with error log
- Max 2 retries per story, then escalate

**Checkpoint**: All `*.stories.svelte` exist; `pnpm run build-storybook` succeeds. Proceed only when Phase 4 complete.

---

### Phase 5 — Visual Validation (visual-validator)

**Purpose**: Run pixel and responsive audits. Compare implementation to Figma.

**Dispatch** `pixel-auditor` and `responsive-auditor` in parallel (or single `Task(visual-validator)`).

- **Context**:
  - Figma screenshots from `_figma-analysis/` or `figma/screenshots/`
  - Implementation URLs: dev server `http://localhost:5674`, Storybook `http://localhost:6006`
  - Threshold: 0.05% pixel diff (from AGENTS.md)
- **Scope**: Read components, routes; write to `_audit-reports/`:
  - `pixel-auditor-{timestamp}.md` — PASS/FAIL, diff %, list of mismatches
  - `responsive-auditor-{timestamp}.md` — PASS/FAIL, breakpoint issues
- **Constraints**:
  - Test at 375px (mobile) and 1440px (desktop)
  - Use Playwright for screenshots; pixelmatch for comparison
- **Done-when**: Both reports exist with explicit PASS or FAIL

**Error recovery**:
- Dev server not running: instruct user to run `pnpm run dev` and `pnpm run storybook`; retry
- Screenshot timeout: increase timeout; retry once

**Checkpoint**: Read both reports. If both PASS → Phase 7. If any FAIL → Phase 6.

---

### Phase 6 — Recursive Correction Loop (correction-loop)

**Purpose**: Fix all reported mismatches. Re-run validation until PASS or max cycles.

**Dispatch** `Task(correction-loop)` with:

- **Context**:
  - `pixel-auditor-{timestamp}.md` (full content)
  - `responsive-auditor-{timestamp}.md` (full content)
  - All component files, route files
  - Figma node data, tokens, design system
- **Scope**: Modify only files in owned paths (component-builder, token-architect, page-assembler)
- **Constraints**:
  - Fix every reported mismatch
  - Preserve Svelte 5 Runes, Tailwind, TypeScript
  - No new regressions
- **Done-when**: `correction-loop-report.md` shows zero unresolved items

**Loop**:
1. Dispatch correction-loop.
2. Wait for completion.
3. Re-dispatch pixel-auditor and responsive-auditor in parallel.
4. Read new reports.
5. If both PASS → Phase 7.
6. If any FAIL and cycle < 3 → go to step 1.
7. If cycle ≥ 3 → escalate to user with full report.

**Error recovery**:
- Correction-loop introduces new errors: re-dispatch with "Fix regressions: [list]"
- Max 3 correction cycles total, then escalate

**Checkpoint**: Both auditors PASS or user escalation. Proceed to Phase 7.

---

### Phase 7 — Final Quality Gate and Report

**Purpose**: Assemble page, run final verification, produce delivery report.

**Step 7a — Page Assembly** (if not done):

Dispatch `Task(page-assembler)` with:

- **Context**: `hierarchy.md`, `components.md`, built component paths
- **Scope**: `app/src/routes/+page.svelte`, `+layout.svelte`, route files per Figma page
- **Constraints**: SvelteKit file-based routing, proper imports
- **Done-when**: Every Figma page has a route; `pnpm run build` succeeds

**Step 7b — Final Quality Gate**:

1. Run `pnpm run check` — must pass.
2. Run `pnpm run test:visual` — must pass (0.05% threshold).
3. Run `pnpm run test:storybook` — must pass.
4. Run `pnpm run build` — must succeed.

**Step 7c — Generate Final Report**:

Produce `_audit-reports/orchestrate-figma-final-report-{timestamp}.md`:

```markdown
# Figma-to-Svelte Pipeline — Final Report

## Input
- Figma URL: {{FIGMA_URL}}
- Node ID: {{NODE_ID}}
- Completed: {{timestamp}}

## Metrics
| Metric | Value |
|--------|-------|
| Components implemented | N |
| Storybook stories | N |
| Visual tests passed | Y/N |
| Pixel diff (max) | X% |
| Correction cycles | N |
| Total duration | ~X min |

## Deliverables
1. **File tree**: [list all created/modified files]
2. **Setup instructions**: dependencies, config, font loading
3. **Component catalog**: all components with props API
4. **Audit summary**: pixel-auditor + responsive-auditor final status
5. **Correction summary**: what was fixed, at what depth
6. **Known limitations**: [list]
7. **Suggested enhancements**: animations, interactions, a11y

## Quality Gate
- [ ] Type-check passed
- [ ] Visual regression passed
- [ ] Storybook tests passed
- [ ] Build succeeded
```

---

## Rules

1. **Delegate** — Never write component code; use sub-agents.
2. **Parallel when safe** — Phases 3 and 4: parallel by batch; Phase 5: parallel auditors.
3. **Sequential when dependent** — Phase 2 before 3; Phase 3 before 4; Phase 5 before 6.
4. **Quality gate** — No phase advances past failed audit; max 3 correction cycles.
5. **Every dispatch** — Context, Scope, Constraints, Done-when.
6. **Agent ownership** — No agent writes outside its paths.
7. **Escalate** — After 3 correction cycles or unrecoverable error, stop and report to user.

---

## Error Recovery Summary

| Error | Recovery |
|-------|----------|
| Figma MCP timeout | Retry once; escalate if fail |
| Invalid node ID | Prompt user for correct ID |
| Missing Playwright/Storybook | Propose install; require approval |
| Component build failure | Re-dispatch with error context; max 2 retries |
| Visual test FAIL | Phase 6 correction loop; max 3 cycles |
| Dev server not running | Instruct user; retry validation |
| Correction introduces regression | Re-dispatch correction-loop with regression list |

---

## Quick Reference — Phase Flow

```
Phase 1 (scaffolding) → Phase 2 (figma-analyzer) → Phase 3 (component-builder ∥)
  → Phase 4 (storybook-author ∥) → Phase 5 (visual-validator ∥)
  → [FAIL?] Phase 6 (correction-loop) → Phase 5 (re-validate)
  → Phase 7 (assembly + quality gate + report)
```

`∥` = parallel execution
