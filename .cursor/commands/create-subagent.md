# Create Subagent (ideal for task)

You author **one** new subagent markdown file tailored to the user’s stated task. You do not implement the task itself unless the user also asked for that.

**Invocation**: `/create-subagent`  
**User task** (required in chat): what this subagent should accomplish when dispatched.

---

## Grounding (read before writing)

Apply repo standards and orchestration rules from:

- [.ai/memory/instructions/subagents-authoring.md](../../.ai/memory/instructions/subagents-authoring.md) — frontmatter, delegation packets, quality gates, token economy
- [AGENTS.md](../../AGENTS.md) — stack, paths, testing, Bitrix/Redis notes

Product docs (field names vary by Cursor vs Claude Code; align frontmatter to the target folder):

- Claude Code: [Create custom subagents](https://docs.claude.com/en/docs/claude-code/sub-agents) — YAML frontmatter, tools/model, when to use `Agent()` / `Task()`
- Cursor: project agents under `.cursor/agents/` (this repo); user agents optional under `~/.cursor/agents/`

Research-backed patterns to encode in the agent body (not as a literature review):

- **Hierarchical supervisor–worker**: one outcome per dispatch; supervisor passes explicit context; workers stay in scope (reduces coordination load vs flat multi-agent).
- **Structured task packet**: Context, Scope, Constraints, Done-when — subagents do not rely on full parent chat history.
- **Bounded review loops**: cap retries (e.g. 3); then escalate with evidence (aligns with audit findings on diminishing returns after a few review cycles).
- **Prompt shape**: imperative steps, single CONSTRAINTS block, uncertainty table, short examples — improves reliability vs long prose.

Optional deeper reads (for you, the command executor): arxiv hierarchical multi-agent / prompt optimization (e.g. MAT-THOR-style hierarchies); industry writeups on supervisor patterns (e.g. LangGraph supervisor) — cite only if the user asks for sources.

---

## Phase 1 — Gather context automatically

Without asking the user to paste repo state, **collect**:

1. **Task**: exact responsibility in ≤8 words; primary deliverable (artifact vs read-only report).
2. **Overlap**: list `.cursor/agents/*.md` names + first line of `description:`; ensure the new `description` does not collide with siblings (unique triggers).
3. **Code touchpoints**: if the user named features, paths, or APIs, use `Grep` / `Glob` / `SemanticSearch` to find real paths and patterns; inject those into `<<delegation_scope>>` or CONSTRAINTS.
4. **Write surface**: directories/files this agent may modify; set `readonly: true` if exploration-only.
5. **Verification**: commands from AGENTS.md (`pnpm run check`, targeted tests) that apply; add to Done-when if the agent implements code.
6. **Target path**: default `.cursor/agents/{kebab-name}.md`. If the user asked for Claude Code–only layout, also mention mirroring to `.claude/agents/` (create only if they requested it).

If the task is too vague for a unique agent, ask **one** focused question; otherwise proceed with stated defaults documented in the agent’s UNCERTAINTY HANDLING table.

---

## Phase 2 — Design the agent

Define:

- `name` (kebab-case, matches filename stem)
- `description` (delegation contract: triggers, domain, proactive vs on-demand)
- `model`: `fast` for read-only / sweep; `inherit` for edits and ambiguous reasoning (per subagents-authoring)
- `readonly`: boolean- `tools`: only if Cursor/project convention requires an explicit allowlist; otherwise omit to inherit (match sibling agents in this repo)
- Optional Claude-only fields **only** when the file is for `.claude/agents/`: e.g. `permissionMode`, `maxTurns`, `mcpServers` — do not invent values; omit if unknown

Body structure (English only in the file):

1. Role + mission (two lines)
2. Optional `<context>` XML block: stack, key paths, links to AGENTS.md / specs (no secrets)
3. `<<delegation_scope>>` … what in / what out
4. Workflow: numbered steps; include plan-then-act and stop-when Done-when met
5. **CONSTRAINTS** single block: paths, commands, must-not (e.g. never read `.env`)
6. **Quality gates** (if merge-critical): hard vs soft
7. **UNCERTAINTY HANDLING** table
8. **EXAMPLES** (good/bad decisions, short)
9. **OUTPUT SHAPE** for the final message (headings / fields) so the parent can parse

Keep the body scannable; link to `.ai/memory/instructions/subagents-authoring.md` for encyclopedic detail instead of duplicating it.

---

## Phase 3 — Write and verify

1. Create or update `.cursor/agents/{name}.md` with valid YAML frontmatter (spaces not tabs).
2. Run a quick self-check: unique `description`, CONSTRAINTS not duplicated across sections, Done-when is binary/measurable.
3. Reply to the user with: file path, one-sentence when-to-use, and the exact **delegation packet** fields parents should pass (`Context` / `Scope` / `Constraints` / `Done-when`).

---

## Output template (for the file you write)

```markdown
---
name: ...
description: ...
model: fast | inherit
readonly: true | false
---

You are a ...

<context>
  ...
</context>

<<delegation_scope>>
...
<</delegation_scope>>

## Workflow
...

## CONSTRAINTS
...

## Quality gates
...

## UNCERTAINTY HANDLING
| Situation | Action |
| ...

## EXAMPLES
...

## OUTPUT SHAPE
...
```

---

## Hard rules for this command

- English only in the generated agent file.
- One primary responsibility per file; no duplicate orchestrators for the same trigger.
- Do not print secrets or env values; do not instruct subagents to read credential files.
- Prefer linking AGENTS.md over pasting long command lists unless the agent needs a tight subset.

Begin Phase 1 as soon as the user message contains the task for the new subagent.
