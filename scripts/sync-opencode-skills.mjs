#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, '.cursor/skills');
const OPENCODE_DIR = path.join(ROOT, '.opencode');
const DST = path.join(OPENCODE_DIR, 'skills');

function main() {
  if (!fs.existsSync(SRC)) {
    console.error('missing .cursor/skills');
    process.exit(1);
  }
  fs.mkdirSync(OPENCODE_DIR, { recursive: true });
  try {
    fs.rmSync(DST, { recursive: true, force: true });
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const rel = path.relative(OPENCODE_DIR, SRC);
  fs.symlinkSync(rel, DST);
  console.error(`symlink ${path.relative(ROOT, DST)} -> ${rel}`);
}

main();
