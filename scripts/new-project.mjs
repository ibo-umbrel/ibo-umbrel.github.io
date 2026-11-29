#!/usr/bin/env node
/**
 * Scaffold a new project:  pnpm new:project "Project Name" --kind open-source|package|personal
 */
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const KINDS = ['open-source', 'package', 'personal'];
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { kind: { type: 'string', default: 'personal' } },
});

const name = positionals.join(' ').trim();
if (!name || !KINDS.includes(values.kind)) {
  console.error(`Usage: pnpm new:project "Project Name" --kind ${KINDS.join('|')}`);
  process.exit(1);
}

const slug = name
  .toLowerCase()
  .normalize('NFKD')
  .replace(/\p{M}/gu, '')
  .replace(/[^\p{L}\p{N}]+/gu, '-')
  .replace(/^-|-$/g, '');
const file = `src/content/projects/${slug}.md`;
if (existsSync(file)) {
  console.error(`${file} already exists`);
  process.exit(1);
}

await writeFile(
  file,
  `---
name: ${JSON.stringify(name)}
tagline: ""
kind: ${values.kind}
type: ""            # e.g. "npm package", "Browser Extension", "Telegram Bot", "Game"
emoji: "📦"
status: active      # active | maintained | wip | archived
featured: false
order: 100          # lower shows first
stack: []
links: []
#  - { label: GitHub, url: "https://github.com/ibo-umbrel/..." }
---

Longer description in Markdown.
`,
);
console.log(`Created ${file}`);
