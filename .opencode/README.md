# OpenCode in this repo

Belledar uses [OpenCode](https://opencode.ai/docs/config) with project files under `.opencode/` plus root `opencode.json` (see schema `https://opencode.ai/config.json`).

## Agents (`.opencode/agents/<id>.md`)

- **id** = filename without `.md` (e.g. `svelte-developer.md` → `subagent_type` / `@svelte-developer`).
- **Frontmatter** (YAML between `---`):
  - `description` (required) — short; shown in picker / Task routing. If the text contains colons (e.g. `Triggers:`), use **JSON strings** (`description: "…"`) or **single-quoted** scalars so YAML does not treat them as nested keys. The sync script emits `JSON.stringify` for plain descriptions.
  - `mode` — `primary` | `subagent` | `all`. Orchestrator is `primary`; specialists are usually `subagent`.
  - `permission` — optional; e.g. `edit: deny`, `bash: deny` for read-only agents.
- **Do not** put Cursor-only fields here (`name`, `model` on the agent file breaks OpenCode). Sync from `.cursor/agents` via `node scripts/sync-opencode-agents.mjs` (see script `EXCLUDE` for hand-maintained files such as `orchestrator.md`).

Docs: [Agents](https://opencode.ai/docs/agents)

## Skills

- **Canonical:** `.cursor/skills/<name>/SKILL.md` (one folder per skill; **`SKILL.md` uppercase**).
- **OpenCode discovery:** [docs](https://opencode.ai/docs/skills) scan `.opencode/skills/`, not `.cursor/` by default. This repo uses:
  - `opencode.json` → `"skills": { "paths": [".cursor/skills"] }`
  - `.opencode/skills` → symlink to `../.cursor/skills` (run `node scripts/sync-opencode-skills.mjs` after clone).
- **Frontmatter:** `name` (must equal folder name; `^[a-z0-9]+(-[a-z0-9]+)*$`), `description` (1–1024 chars). Prefer `description` as a **JSON string** so YAML does not misparse folded blocks.

Docs: [Agent Skills](https://opencode.ai/docs/skills)

## Config merge

Global `~/.config/opencode/opencode.json` merges with project `opencode.json`. Use `opencode debug config` and **write to a file** if JSON is large (pipes may truncate). Safe slice:

```bash
opencode debug config > /tmp/oc.json && jq '{default_agent, model, instructions}' /tmp/oc.json
```

## Debug

```bash
opencode debug paths
opencode debug skill
opencode debug agent orchestrator
opencode debug config   # redirect to file when jq fails on truncated pipe
```

Use `--log-level DEBUG` on subcommands that support it (see `opencode --help`).
