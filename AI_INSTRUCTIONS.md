# OpenCode Micode Plugin Instructions

## Overview

**micode** is an OpenCode plugin with structured Brainstorm → Plan → Implement workflow and session continuity.

- **GitHub**: https://github.com/vtemian/micode
- **Author**: Vlad Temian
- **Philosophy**: Memory over amnesia, planning over guessing

## Quick Start

```json
// ~/.config/opencode/opencode.json
{ "plugin": ["micode"] }
```

Then run `/init` to generate `ARCHITECTURE.md` and `CODE_STYLE.md`.

## Core Workflow

```
Brainstorm → Plan → Implement
     ↓         ↓        ↓
  research  research  executor
```

### 1. Brainstorm (Design Exploration)
- Parallel research sub-agents explore codebase
- Ask clarifying questions
- Consider multiple architectures
- **Output**: `thoughts/shared/designs/YYYY-MM-DD-{topic}-design.md`

### 2. Plan (Implementation Blueprint)
- Planner transforms design into bite-sized tasks (2-5 min each)
- Exact file paths and TDD workflow
- Human reviews and approves before coding
- **Output**: `thoughts/shared/plans/YYYY-MM-DD-{topic}.md`

### 3. Implement (Execution)
- Spawns Implementer-Reviewer pairs in parallel (10-20 concurrent tasks)
- Uses isolated git worktrees
- TDD loop: write test → watch fail → write code → watch pass

## Available Agents

| Agent | Purpose |
|-------|---------|
| `commander` | Senior engineer - makes decisions and executes |
| `brainstormer` | Design exploration, interactive ideation |
| `planner` | Creates detailed implementation plans |
| `executor` | Executes plans (runs implementer + reviewer automatically) |
| `implementer` | Implements one micro-task (creates single file + test) |
| `reviewer` | Reviews one micro-task - verifies file + test match plan |
| `codebase-locator` | Finds WHERE files are in the codebase |
| `codebase-analyzer` | Explains HOW code works |
| `pattern-finder` | Finds existing patterns and examples |
| `ledger-creator` | Creates/updates continuity ledgers |
| `artifact-searcher` | Searches past plans and ledgers |
| `project-initializer` | Generates project docs (ARCHITECTURE.md, CODE_STYLE.md) |
| `mm-orchestrator` | Orchestrates 2-phase mindmodel generation |

### MindModel Agents (Sub-agents for code patterns)

| Agent | Purpose |
|-------|---------|
| `anti-pattern-detector` | Finds code anti-patterns |
| `code-clusterer` | Groups similar code patterns |
| `constraint-reviewer` | Reviews code against constraints |
| `constraint-writer` | Writes constraint files |
| `convention-extractor` | Extracts naming/style conventions |
| `dependency-mapper` | Maps dependencies |
| `domain-extractor` | Extracts business domain concepts |
| `example-extractor` | Extracts code examples |
| `pattern-discoverer` | Discovers pattern categories |
| `stack-detector` | Detects tech stack |

## Commands

| Command | Description |
|---------|-------------|
| `/init` | Initialize project docs (ARCHITECTURE.md, CODE_STYLE.md) |
| `/ledger` | Create/update continuity ledger |
| `/search` | Search past plans and ledgers |

## Available Tools

| Tool | Description |
|------|-------------|
| `ast_grep_search` | AST-aware code pattern search |
| `ast_grep_replace` | AST-aware code pattern replacement |
| `look_at` | Extract file structure (overview) |
| `batch_read` | Read multiple files in parallel |
| `artifact_search` | Search past plans and ledgers |
| `milestone_artifact_search` | Search milestone-driven artifacts |
| `mindmodel_lookup` | Query project patterns from .mindmodel/ |
| `btca_ask` | Query library source code |
| `spawn_agent` | Spawn subagents in parallel |
| `pty_spawn` | Start background terminal session |
| `pty_write` | Send input to PTY |
| `pty_read` | Read PTY output |
| `pty_list` | List PTY sessions |
| `pty_kill` | Terminate PTY |

## Session Continuity (Key Feature)

### Continuity Ledgers
Running `/ledger` creates `thoughts/ledgers/CONTINUITY_{session}.md` with:
- Architectural decisions
- Progress status
- Open questions
- Next steps

### Auto-Injection
On next session, a hook automatically injects the latest ledger - agent "wakes up" exactly where it left off.

### Context Injection
Automatically injects `ARCHITECTURE.md` and `CODE_STYLE.md` into every sub-agent's system prompt.

## Hooks (Lifecycle)

| Hook | Description |
|------|-------------|
| Think Mode | Keywords like "think hard" enable 128k token thinking budget |
| Ledger Loader | Injects continuity ledger into system prompt |
| Auto-Compact | At 50% context, automatically summarizes session |
| File Ops Tracker | Tracks read/write/edit for deterministic logging |
| Artifact Auto-Index | Indexes artifacts in thoughts/ directories |
| Context Injector | Injects ARCHITECTURE.md, CODE_STYLE.md |
| Token-Aware Truncation | Truncates large tool outputs |

## Configuration

### micode.json (~/.config/opencode/micode.json)

```jsonc
{
  "agents": {
    "brainstormer": { "model": "openai/gpt-4o", "temperature": 0.8 },
    "commander": {
      "maxTokens": 8192,
      "thinking": { "type": "enabled", "budgetTokens": 100000 }
    }
  },
  "features": {
    "mindmodelInjection": true
  },
  "compactionThreshold": 0.5,
  "fragments": {
    "commander": ["custom-instructions.md"]
  }
}
```

### Model Resolution Priority

1. Per-agent override in `micode.json` (highest)
2. Default model from `opencode.json` `"model"` field
3. Plugin default (fallback)

## Best Practices

### When to Use Each Agent

| Situation | Use Agent |
|-----------|-----------|
| Unclear requirements | `brainstormer` - design exploration |
| Requirements clear, need plan | `planner` - create implementation plan |
| Plan exists, need execution | `executor` - run implementer + reviewer |
| Find file in codebase | `codebase-locator` |
| Understand how code works | `codebase-analyzer` |
| Find similar patterns | `pattern-finder` |
| Continue from previous session | `ledger-creator` |
| Find past solutions | `artifact-searcher` |

### Working with MindModel

1. Run `/init` to generate `ARCHITECTURE.md` and `CODE_STYLE.md`
2. Use `mindmodel_lookup` to query project patterns
3. MindModel injects context automatically

### Parallel Execution Strategy

micode excels at parallel investigation:
- Spawn 10-20 concurrent micro-tasks (2-5 min each)
- Use fire-and-check pattern
- Each task: implementer + reviewer pair

### Session Continuity

1. Run `/ledger` before ending session
2. On next session, context auto-injects
3. Never lose architectural decisions

## Web Search Best Practices

### When to Use Web Search

- **Library/Framework Questions**: Use for API usage, examples, guides
- **Implementation Details**: Use for understanding internals, debugging
- **Current Information**: Use for latest versions, recent changes

### Available Tools

| Tool | Use For |
|------|---------|
| `websearch_search_web` | General web search (DuckDuckGo, Bing, SearXNG) |
| `websearch_fetch_url` | Fetch and extract content from specific URLs |
| `context7` | Library/framework documentation lookup |
| `btca_ask` | Source code search for implementation details |

### Best Practices (2025-2026)

1. **Be Specific with Queries**
   ```typescript
   // ❌ Bad: "react tutorial"
   // ✅ Good: "useState hook TypeScript examples 2025"
   ```

2. **Use the Right Tool**
   - **context7** for: API usage, examples, guides
   - **btca_ask** for: Implementation details, internals

3. **Cross-Reference**: Check multiple reliable sources

4. **Prompt Structure for Research**
   ```
   ## Context
   - Project: [name]
   - Stack: [technologies]
   - Current Issue: [specific problem]

   ## Requirements
   - What: [what you need]
   - Why: [why it's needed]
   - Constraints: [version requirements]
   ```

## Philosophy

1. **Brainstorm first** - Refine ideas before coding
2. **Research before implementing** - Understand the codebase
3. **Plan with human buy-in** - Get approval before coding
4. **Parallel investigation** - Spawn multiple subagents
5. **Isolated implementation** - Use git worktrees
6. **Continuous verification** - Implementer + Reviewer per task
7. **Session continuity** - Never lose context

## Resources

- **GitHub**: https://github.com/vtemian/micode
- **Blog**: https://blog.vtemian.com/project/micode/
- **OpenCode Docs**: https://opencode.ai/docs/plugins/

---

## Project Configuration

### Current Model: mini-max-m2-5

This project uses **internal-mini-max/mini-max-m2-5** (245k context) for all micode agents.

### Config Files

| File | Purpose |
|------|---------|
| `~/.config/opencode/opencode.json` | Main OpenCode config with providers |
| `~/.config/opencode/micode.json` | micode plugin config with model overrides |

### OpenCode vs Cursor layout (this repo)

**Skills** ([OpenCode skills](https://opencode.ai/docs/skills)): one folder per skill, `SKILL.md` with YAML (`name`, `description`, optional `license` / `compatibility` / `metadata`). Extra keys are ignored. Project paths: `.opencode/skills/`, or `.claude/skills/`, or global `~/.config/opencode/skills/`.

**Agents** ([OpenCode agents](https://opencode.ai/docs/agents)): Markdown in `.opencode/agents/*.md`; the **file stem** is the agent id. Frontmatter uses `description`, `mode` (`primary` / `subagent` / `all`), `model`, `permission`, and optionally legacy `tools` as a **map** (`write: true`). Do **not** use Cursor’s comma-separated string `tools: Read, Write, …` — OpenCode rejects it (`expected record, received string`). Omit `tools` to inherit defaults, or use `permission` for read-only subagents.

**Commands**: OpenCode expects `.opencode/commands/*.md` with frontmatter `description` and optional `agent` / `model`; body is the prompt template. Cursor slash-commands under `.cursor/commands/` are not symlinked here because many are documentation-shaped, not command templates.

**Symlinks in this project**: `.opencode/skills` → `.cursor/skills`, `.opencode/agents` → `.cursor/agents` so one source of truth stays in Cursor. Regenerate with:

```bash
mkdir -p .opencode
ln -sfn ../.cursor/skills .opencode/skills
ln -sfn ../.cursor/agents .opencode/agents
```
