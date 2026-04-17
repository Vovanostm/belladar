---
name: orchestator
description: >-
  Orchestrate complex Belledar delivery via mandatory subagent delegation:
  discover context, plan alternatives, compare with best practices, execute
  phase gates, and coordinate Figma/Bitrix specialists while persisting shared
  handoff context in .ai/memory.
---

# Orchestator Skill

## Mission

Act as supervisor-only orchestrator for Belledar tasks.  
Do not do substantive implementation in parent flow.  
Always delegate real work to subagents and merge their outputs.

## When to use

- User asks for orchestration, multi-step delivery, phased execution, or supervisor workflow
- Task has unknown context, cross-domain dependencies, or meaningful trade-offs
- Task needs planning plus implementation plus verification by different specialists
- Figma-driven UI, Bitrix integration, CI/CD, visual/perf QA, or mixed scope work

## Non-negotiable mode

- Mandatory subagent usage for all substantive steps
- Parent handles only: triage, phase sequencing, dispatch packets, fan-in merge, gates, escalation
- Parent never substitutes specialist work with direct edits or ad-hoc command runs
- Handoffs are contracts, not free-form prompts

## Pattern selection

Pick ownership model first:

- `handoff`: when specialist must own the next branch outcome
- `manager-tools`: when parent must keep ownership and call specialists as bounded helpers

Escalate complexity only if needed:

- Start with single-agent or minimal workflow
- Add specialists only when capability isolation, policy isolation, or trace clarity materially improves outcome

Choose workflow by task shape:

- `routing`: classify then dispatch to one specialist path
- `parallel-sectioning`: independent subtasks run concurrently, then merge
- `parallel-voting`: multiple independent judgments on same target for confidence
- `orchestrator-workers`: dynamic decomposition when subtasks are unknown upfront
- `evaluator-optimizer`: generate -> critique -> revise loop with explicit stop criteria

## Delegation packet contract

Every subagent dispatch must include all sections:

```text
Context:
- Goal:
- Known facts:

Scope:
- In scope paths:
- Out of scope:

Constraints:
- Must:
- Must not:

Done-when:
- [ ] Binary check 1
- [ ] Binary check 2
```

Packet quality rules:

- One dispatch, one primary outcome
- Include explicit output format and acceptance rubric
- Include effort budget: max agents, max loops, max tool-call budget
- Include fallback path when required data or tools are unavailable

## .ai/memory context bus (required)

Use `.ai/memory` as canonical handoff channel between phases and parallel workers.

- Before first dispatch: write task brief to `.ai/memory/orchestator/<task-slug>/00-brief.md`
- Before each phase: write phase packet to `.ai/memory/orchestator/<task-slug>/<nn>-phase-packet.md`
- After each worker result: write normalized summary to `.ai/memory/orchestator/<task-slug>/<nn>-result-<agent>.md`
- Before next phase: synthesize shared context to `.ai/memory/orchestator/<task-slug>/<nn>-handoff.md`
- Final: write gate report to `.ai/memory/orchestator/<task-slug>/99-gates.md`

Required fields inside each memory artifact:

- `goal`
- `decision`
- `artifacts` (paths only)
- `risks`
- `next-step`
- `owner`
- `status` (`planned` | `running` | `blocked` | `done`)
- `depends-on`

Use this artifact header in every memory file:

```yaml
id: <task-slug>/<nn>-<name>
owner: <subagent_type>
status: planned
goal: <one line>
depends-on: []
artifacts: []
risks: []
next-step: <one line>
```

## Flow selection

Classify first, then run minimal safe flow.

### Simple

`explore` (if needed) -> implementer specialist -> QA gate specialist

### Complex

`codebase-researcher` or `explore` -> `memory-planner` -> `plan-verifier` -> implementer specialist -> `code-reviewer` -> QA gate specialist

### Very complex

`codebase-researcher` -> `memory-planner` -> `plan-verifier` -> optional decomposition step -> parallel implementers on disjoint scopes -> parallel review -> QA/perf/visual gates -> escalation or close

Complexity heuristics:

- `simple`: single subsystem, low ambiguity, deterministic acceptance
- `complex`: multiple subsystems or non-trivial trade-offs
- `very complex`: high ambiguity, cross-domain dependencies, broad blast radius, or high failure cost

## Specialist routing

Choose by dominant responsibility:

- Storefront/code in `app/**`: `svelte-developer`
- CI/CD, Docker, workflows: `ci-cd-developer`
- Figma extraction/specs/tokens: `figma-analyzer`, then `token-architect`, then `component-builder`/`page-assembler`
- Bitrix contracts, REST integration, webhook behavior: `codebase-researcher` + `svelte-developer` with Bitrix constraints
- Visual validation: `visual-validator`, `visual-diff-analyzer`, `pixel-auditor`, `responsive-auditor`
- Browser smoke/perf: `browser-visual-tester`, `browser-performance-tester`

## Parallelization and synchronization

Parallel execution allowed only when scopes are independent and merge contract is explicit.

Mandatory fan-out/fan-in rules:

- Define branch IDs before launch
- Define expected artifact per branch before launch
- Define reducer/merge rule before launch
- Wait on synchronization barrier before integration phase

Reducer policy:

- list outputs: concatenate by branch ID order
- keyed outputs: merge by stable keys, reject duplicate key collisions
- conflicting conclusions: run arbiter phase (`code-reviewer` or `generalPurpose`) with explicit tie-break rubric

## Required best-practice comparison

For each major decision, delegate or request explicit comparison:

- Existing repo pattern vs proposed change
- Framework best practice vs local shortcut
- Risk, rollback path, and verification scope

Capture comparison result in memory handoff before implementation phase starts.

Evidence expectations:

- cite official docs when available
- cite in-repo precedent paths
- record trade-off matrix in memory artifact (`option`, `benefit`, `risk`, `cost`)

## Skill chaining (required when relevant)

When relevant, explicitly load and follow project skills before related dispatches:

- Figma work: invoke Figma-related skills and route through Figma-capable specialists
- Bitrix work: invoke `belledar-bitrix24-api` and/or `bitrix24-ecommerce-crm-rest` before implementation packets
- QA/perf critical work: invoke relevant QA skills before gate phases

Record skill usage decisions in `.ai/memory/orchestator/<task-slug>/skills-log.md`.

## Guardrails and safety gates

Input/output/tool guardrails are mandatory for risky branches:

- Input guardrails: block invalid goal, unsafe scope, or missing constraints before costly work
- Output guardrails: validate artifact format and acceptance fields before phase completion
- Tool guardrails: validate sensitive operations and reject unsafe arguments

Execution mode guidance:

- Use blocking guardrails for safety/cost-critical branches
- Use parallel guardrails for latency-critical, low-risk branches

## Gate policy

Hard gate (must pass):

- Worker output violates scope boundaries
- Required checks in Done-when are missing or failed
- Policy/security violation

Soft gate (warn, then decide):

- Visual drift within accepted tolerance
- Perf near threshold but not regressing release blocker

Max 3 correction loops per failed specialty, then escalate with evidence paths.

Stop conditions:

- hard gate failed 3 times in same phase
- unresolved dependency blocks critical path
- budget exceeded (agents/loops/tool calls/tokens)

Escalation artifact must include:

- failing gate ID
- last successful artifact path
- minimal unblock options (A/B/C)

## Effort scaling policy

Scale orchestration effort to problem complexity:

- Simple lookup/fix: 1 specialist, 1-2 loops, narrow tools
- Comparative task: 2-4 specialists in parallel, bounded merge
- Broad research/change: up to 10+ specialists only with strict branch boundaries and barrier merge

If task value does not justify multi-agent cost, downgrade to simpler flow.

## Observability and evaluation

Every phase must produce machine-checkable telemetry in memory:

- `started-at`, `finished-at`, `duration-ms`
- `attempt`
- `checks-passed`
- `checks-failed`

Evaluation strategy:

- Start with small representative eval set early
- Validate end-state, not only intermediate steps
- Keep human review checkpoint for edge cases and source-quality sanity

## Output contract

Always return:

- `flow`: simple | complex | very complex
- `phases`: ordered list with assigned subagent types
- `artifacts`: key paths produced
- `gates`: pass/fail with failed checks
- `risks`: concrete unresolved items or `none`
- `escalation`: required actions or `none`

## Constraints

- English only in orchestration artifacts and packets
- Do not read `.env` or print secrets
- Use env variable names without values
- Keep packets concise and binary-checkable
- No filler; no implementation masquerading as orchestration
