#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const agents = path.join(ROOT, '.opencode/agents');
const skillsRoot = path.join(ROOT, '.cursor/skills');
const opencodeSkills = path.join(ROOT, '.opencode/skills');
const opencodeJson = path.join(ROOT, 'opencode.json');

function extractFrontmatter(t) {
  if (!t.startsWith('---\n')) return null;
  const end = t.indexOf('\n---\n', 4);
  if (end < 0) return null;
  return t.slice(4, end);
}

let err = 0;
for (const f of fs.readdirSync(agents).filter((x) => x.endsWith('.md'))) {
  const t = fs.readFileSync(path.join(agents, f), 'utf8');
  const fm = extractFrontmatter(t);
  if (!fm) {
    console.error(`agent ${f}: missing YAML frontmatter`);
    err = 1;
    continue;
  }
  if (!/^description:/m.test(fm)) {
    console.error(`agent ${f}: missing description`);
    err = 1;
  }
  if (!/^mode:/m.test(fm)) {
    console.error(`agent ${f}: missing mode`);
    err = 1;
  }
  if (/^name:/m.test(fm) || /^model:/m.test(fm)) {
    console.error(`agent ${f}: remove Cursor-only name/model from OpenCode agent file`);
    err = 1;
  }
}

for (const f of fs.readdirSync(agents).filter((x) => x.endsWith('.md'))) {
  const fm = extractFrontmatter(fs.readFileSync(path.join(agents, f), 'utf8'));
  if (!fm) continue;
  const r = spawnSync(
    'python3',
    ['-c', 'import yaml,sys; yaml.safe_load(sys.stdin.read())'],
    { encoding: 'utf8', input: fm },
  );
  if (r.error?.code === 'ENOENT') break;
  if (r.status !== 0) {
    console.error(`agent ${f}: invalid YAML frontmatter\n${r.stderr}`);
    err = 1;
  }
}

if (!fs.existsSync(opencodeSkills)) {
  console.error('missing .opencode/skills — run node scripts/sync-opencode-skills.mjs');
  err = 1;
} else {
  try {
    const st = fs.lstatSync(opencodeSkills);
    if (!st.isSymbolicLink()) {
      console.error('.opencode/skills must be a symlink — run node scripts/sync-opencode-skills.mjs');
      err = 1;
    } else if (fs.realpathSync(opencodeSkills) !== fs.realpathSync(skillsRoot)) {
      console.error('.opencode/skills must resolve to .cursor/skills');
      err = 1;
    }
  } catch (e) {
    console.error(`.opencode/skills: ${e.message}`);
    err = 1;
  }
}

if (fs.existsSync(opencodeJson)) {
  try {
    const cfg = JSON.parse(fs.readFileSync(opencodeJson, 'utf8'));
    const paths = cfg?.skills?.paths;
    if (!Array.isArray(paths) || !paths.includes('.cursor/skills')) {
      console.error('opencode.json: add "skills": { "paths": [".cursor/skills"] }');
      err = 1;
    }
  } catch (e) {
    console.error(`opencode.json: ${e.message}`);
    err = 1;
  }
}

for (const ent of fs.readdirSync(skillsRoot, { withFileTypes: true })) {
  if (!ent.isDirectory()) continue;
  const dir = ent.name;
  const p = path.join(skillsRoot, dir, 'SKILL.md');
  if (!fs.existsSync(p)) continue;
  const t = fs.readFileSync(p, 'utf8');
  const fm = extractFrontmatter(t);
  if (!fm) {
    console.error(`skill ${dir}: missing frontmatter`);
    err = 1;
    continue;
  }
  const name = /^name:\s*(.+)$/m.exec(fm)?.[1]?.trim();
  if (name !== dir) {
    console.error(`skill ${dir}: name "${name}" must match folder`);
    err = 1;
  }
  if (!/^description:/m.test(fm)) {
    console.error(`skill ${dir}: missing description`);
    err = 1;
  }
  const r = spawnSync(
    'python3',
    ['-c', 'import yaml,sys; yaml.safe_load(sys.stdin.read())'],
    { encoding: 'utf8', input: fm },
  );
  if (r.error?.code === 'ENOENT') {
  } else if (r.status !== 0) {
    console.error(`skill ${dir}: invalid YAML frontmatter\n${r.stderr}`);
    err = 1;
  }
}

process.exit(err);
