#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, '.cursor/agents');
const DST = path.join(ROOT, '.opencode/agents');

function assertSafeAgentsDir() {
  try {
    const st = fs.lstatSync(DST);
    if (st.isSymbolicLink()) {
      throw new Error('refuse: .opencode/agents is a symlink (would overwrite .cursor/agents)');
    }
  } catch (e) {
    if (e.code === 'ENOENT') return;
    throw e;
  }
}

const EXCLUDE = new Set([
  'orchestrator.md',
  'rebuild-flow/VERIFICATION_CHECKLIST.md',
  'rebuild-flow/COMPARISON.md',
  'rebuild-flow/README.md',
  'rebuild-flow/ARCHITECTURE.md',
  'rebuild-flow/INDEX.md',
  'rebuild-flow/QUICK_START.md',
]);

function walk(dir, base = '') {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.join(base, ent.name).replace(/\\/g, '/');
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walk(full, rel));
    } else if (ent.name.endsWith('.md')) {
      out.push(rel);
    }
  }
  return out;
}

function destRel(relPath) {
  if (relPath.startsWith('rebuild-flow/')) {
    const base = path.basename(relPath, '.md');
    return `rebuild-${base}.md`;
  }
  return relPath;
}

function yamlDesc(s) {
  const t = s.trim();
  if (!t) return '""';
  return JSON.stringify(t);
}

function synthDescription(text, relPath) {
  const spec = text.match(/\*\*Specialization\*\*:\s*(.+)/);
  if (spec) return spec[1].trim();
  const agent = text.match(/\*\*Agent Type\*\*:\s*`([^`]+)`/);
  if (agent) return `${agent[1]} (Belledar)`;
  const title = text.match(/^#\s+(.+)$/m);
  if (title) return title[1].trim();
  return path.basename(relPath, '.md');
}

function normalizeFrontmatter(fm, { synthDesc }) {
  const readonlyTrue =
    /^readonly:\s*true\s*$/m.test(fm) || /\nreadonly:\s*true\s*$/m.test(fm);
  let lines = fm.split('\n');
  lines = lines.filter((line) => {
    if (/^name:\s/.test(line)) return false;
    if (/^model:\s/.test(line)) return false;
    if (/^readonly:\s/.test(line)) return false;
    return true;
  });
  const hasMode = lines.some((l) => /^mode:\s/.test(l));
  const hasPermission =
    lines.some((l) => /^permission:\s*$/.test(l)) ||
    lines.some((l) => /^  \w+:\s/.test(l));
  let descIdx = lines.findIndex((l) => /^description:\s/.test(l));
  if (descIdx < 0 && synthDesc) {
    lines.unshift(`description: ${yamlDesc(synthDesc)}`);
    descIdx = 0;
  }
  if (!hasMode) {
    const insertAt = descIdx >= 0 ? descIdx + 1 : lines.length;
    lines.splice(insertAt, 0, 'mode: subagent');
  }
  const permNow =
    lines.some((l) => /^permission:\s*$/.test(l)) ||
    lines.some((l) => /^  edit:\s/.test(l));
  if (readonlyTrue && !permNow) {
    const modeIdx = lines.findIndex((l) => /^mode:\s/.test(l));
    const insertAt = modeIdx >= 0 ? modeIdx + 1 : lines.length;
    lines.splice(insertAt, 0, 'permission:', '  edit: deny', '  bash: deny');
  }
  encodeDescriptionLine(lines);
  return lines.join('\n').replace(/\n+$/, '') + '\n';
}

function encodeDescriptionLine(lines) {
  const i = lines.findIndex((l) => /^description:\s/.test(l));
  if (i < 0) return;
  const rest = lines[i].replace(/^description:\s*/, '');
  if (rest === '') return;
  if (/^["']/.test(rest)) return;
  lines[i] = `description: ${JSON.stringify(rest)}`;
}

function processFile(relPath) {
  const fullSrc = path.join(SRC, relPath);
  let text = fs.readFileSync(fullSrc, 'utf8');
  let fm;
  let body;
  const synthDesc = synthDescription(text, relPath);
  if (text.startsWith('---\n')) {
    const end = text.indexOf('\n---\n', 4);
    if (end === -1) {
      throw new Error(`No closing --- in ${relPath}`);
    }
    fm = text.slice(4, end);
    body = text.slice(end + 5);
    fm = normalizeFrontmatter(fm, { synthDesc: null });
  } else {
    fm = normalizeFrontmatter(
      `description: ${yamlDesc(synthDesc)}\nmode: subagent\n`,
      { synthDesc: null },
    );
    body = text;
  }
  const out = `---\n${fm}---\n${body}`;
  const dRel = destRel(relPath);
  const fullDst = path.join(DST, dRel);
  fs.mkdirSync(path.dirname(fullDst), { recursive: true });
  fs.writeFileSync(fullDst, out, 'utf8');
}

function main() {
  assertSafeAgentsDir();
  const rels = walk(SRC).filter((r) => !EXCLUDE.has(r));
  fs.mkdirSync(DST, { recursive: true });
  for (const r of rels) {
    processFile(r);
  }
  console.error(`synced ${rels.length} agents -> .opencode/agents`);
}

main();
