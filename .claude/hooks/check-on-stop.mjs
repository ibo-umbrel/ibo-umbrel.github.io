/**
 * Stop hook: run `pnpm check` when Claude finishes, but only if uncommitted site files
 * changed since the last check that passed. A failure goes back to Claude to fix, once.
 */
import { execFileSync, execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CHECKED = ['src', 'public', 'astro.config.mjs', 'tsconfig.json', 'package.json', 'pnpm-lock.yaml'];
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const cacheDir = join(root, 'node_modules', '.cache');
const cacheFile = join(cacheDir, 'claude-check');

const git = (...args) =>
  execFileSync('git', args, {
    cwd: root,
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 256 * 1024 * 1024,
    windowsHide: true,
  });
const notify = (message) => console.log(JSON.stringify({ systemMessage: message }));

const { stop_hook_active: alreadyRetried } = JSON.parse(readFileSync(0, 'utf8'));

const diff = git('diff', 'HEAD', '--binary', '--', ...CHECKED);
const untracked = git('ls-files', '-z', '--others', '--exclude-standard', '--', ...CHECKED).toString().split('\0').filter(Boolean);
if (!diff.length && !untracked.length) process.exit(0);

const hash = createHash('sha256').update(diff);
for (const file of untracked) hash.update(file).update(readFileSync(join(root, file)));
const state = hash.digest('hex');
if (existsSync(cacheFile) && readFileSync(cacheFile, 'utf8') === state) process.exit(0);

if (!existsSync(join(root, 'node_modules'))) {
  notify('pnpm check skipped: run pnpm install first.');
  process.exit(0);
}

try {
  execSync('pnpm check', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(cacheFile, state);
} catch (error) {
  const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim().slice(-6000);
  if (alreadyRetried) {
    notify('pnpm check is still failing.');
  } else {
    console.error(`pnpm check failed. Fix it if your changes caused it, otherwise tell the user.\n\n${output}`);
    process.exitCode = 2;
  }
}
