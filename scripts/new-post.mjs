#!/usr/bin/env node
/**
 * Scaffold a new post:  pnpm new:post "My post title" [--draft]
 * Creates src/content/posts/<slug>.md with all frontmatter fields filled in.
 */
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { draft: { type: 'boolean', default: false } },
});

const title = positionals.join(' ').trim();
if (!title) {
  console.error('Usage: pnpm new:post "My post title" [--draft]');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .normalize('NFKD')
  .replace(/\p{M}/gu, '')
  .replace(/[^\p{L}\p{N}]+/gu, '-')
  .replace(/^-|-$/g, '');
const file = `src/content/posts/${slug}.md`;
if (existsSync(file)) {
  console.error(`${file} already exists`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const q = (s) => JSON.stringify(s);

await writeFile(
  file,
  `---
title: ${q(title)}
description: ""
date: ${today}
tags: []
draft: ${values.draft}
# projects: [utranslate]        # link projects by file name
crosspost:
  enabled: false                # true = also share to social platforms
  # platforms: [telegram, discord, x]
  # text: "Custom short text for social posts (otherwise: title — description)"
---

Write your post here.
`,
);
console.log(`Created ${file}`);
