#!/usr/bin/env node
/**
 * Scaffold a new presentation:  pnpm new:presentation "My talk title" [--draft]
 * Creates src/content/presentations/<slug>.md with all frontmatter fields filled in.
 */
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { draft: { type: 'boolean', default: false } },
});

const title = positionals.join(' ').trim();
if (!title) {
  console.error('Usage: pnpm new:presentation "My talk title" [--draft]');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .normalize('NFKD')
  .replace(/\p{M}/gu, '')
  .replace(/[^\p{L}\p{N}]+/gu, '-')
  .replace(/^-|-$/g, '');
const dir = 'src/content/presentations';
const file = `${dir}/${slug}.md`;
if (existsSync(file)) {
  console.error(`${file} already exists`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const q = (s) => JSON.stringify(s);

await mkdir(dir, { recursive: true });
await writeFile(
  file,
  `---
title: ${q(title)}
description: ""
date: ${today}
tags: []
draft: ${values.draft}
# cover: ../../assets/images/presentations/${slug}/cover.webp   # card thumbnail
# video: https://www.youtube.com/watch?v=VIDEO_ID   # main recording, its own slide after the title
# event: "Where I gave this talk"
# projects: [utranslate]                           # link projects by file name
---

<!--
The title slide is made from the frontmatter. Separate slides with a line holding only ---
(with an empty line above and below it). A video link on its own line becomes a player:

https://www.youtube.com/watch?v=VIDEO_ID
[Caption under the video](https://vimeo.com/123456789)
[My slides](https://docs.google.com/presentation/d/DECK_ID/edit)
![A local clip from public/videos/](/videos/demo.mp4)
-->

## First slide

Write here.

---

## Second slide

- A point
- Another point
`,
);
console.log(`Created ${file}`);
