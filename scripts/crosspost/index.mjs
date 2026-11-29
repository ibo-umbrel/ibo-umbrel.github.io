#!/usr/bin/env node
/**
 * Cross-poster: shares posts from this site to other platforms.
 *
 *   pnpm crosspost hello-world                 # dry run: print what would be sent
 *   pnpm crosspost --live hello-world          # actually publish
 *   pnpm crosspost --only "telegram x" <ids>   # limit platforms
 *   pnpm crosspost --site http://localhost:4321 <ids>
 *
 * Post data comes from <site>/api/posts.json (default: the live site, or
 * dist/api/posts.json when --site is "dist"). Each platform is an adapter in
 * ./adapters; it is skipped automatically if its secrets aren't set.
 *
 * To add a platform: create adapters/<name>.mjs exporting
 * { id, label, secrets, preview(post), send(post, env) }, register it below,
 * and add the id to PLATFORMS in src/content.config.ts.
 */
import { readFile, appendFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { forManual } from './compose.mjs';
import telegram from './adapters/telegram.mjs';
import discord from './adapters/discord.mjs';
import x from './adapters/x.mjs';

const ADAPTERS = [telegram, discord, x];

const { values: opts, positionals: ids } = parseArgs({
  allowPositionals: true,
  options: {
    live: { type: 'boolean', default: false },
    only: { type: 'string' },
    site: { type: 'string', default: process.env.SITE_URL || 'https://ibo-umbrel.github.io' },
  },
});

async function loadPosts(site) {
  if (site === 'dist') return JSON.parse(await readFile('dist/api/posts.json', 'utf8'));
  const res = await fetch(new URL('/api/posts.json', site));
  if (!res.ok) throw new Error(`Could not load ${res.url}: ${res.status}`);
  return res.json();
}

const summary = [];
const log = (line = '') => {
  console.log(line);
  summary.push(line);
};

async function main() {
  if (ids.length === 0) {
    console.error('Usage: crosspost [--live] [--only "telegram x"] [--site URL|dist] <post-id>...');
    process.exit(1);
  }
  const only = opts.only?.split(/[\s,]+/).filter(Boolean);
  const posts = await loadPosts(opts.site);
  let failures = 0;

  log(`## Cross-post ${opts.live ? '(live)' : '(dry run)'}`);
  for (const id of ids) {
    const post = posts.find((p) => p.id === id);
    log(`\n### ${id}`);
    if (!post) {
      log(`- ⚠️ not found on ${opts.site} (draft, or not deployed yet?)`);
      failures++;
      continue;
    }
    if (post.crosspost?.enabled === false) {
      log('- ⏭️ crosspost disabled in frontmatter');
      continue;
    }
    const allowed = post.crosspost?.platforms ?? ADAPTERS.map((a) => a.id);

    for (const adapter of ADAPTERS) {
      if (!allowed.includes(adapter.id) || (only && !only.includes(adapter.id))) continue;
      const missing = adapter.secrets.filter((k) => !process.env[k]);
      if (!opts.live) {
        log(`- 📝 **${adapter.label}**${missing.length ? ` (not configured: ${missing.join(', ')})` : ''}`);
        log('```\n' + adapter.preview(post) + '\n```');
        continue;
      }
      if (missing.length) {
        log(`- ⏭️ ${adapter.label}: skipped, missing ${missing.join(', ')}`);
        continue;
      }
      try {
        const res = await adapter.send(post, process.env);
        log(`- ✅ ${adapter.label}${res?.id ? ` (id ${res.id})` : ''}`);
      } catch (err) {
        failures++;
        log(`- ❌ ${adapter.label}: ${err.message}`);
      }
    }

    log('\n<details><summary>Copy-paste for other platforms (Instagram, YouTube, Patreon…)</summary>\n');
    log('```\n' + forManual(post) + '\n```\n</details>');
  }

  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n');
  if (failures) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
