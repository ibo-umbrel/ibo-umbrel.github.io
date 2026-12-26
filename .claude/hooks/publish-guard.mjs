/**
 * PreToolUse hook: a push to main deploys the site, so ask before a `git push`
 * that would make new posts public (new files, or drafts that are no longer drafts).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const POSTS = 'src/content/posts';
const LIVE = 'origin/main';
const GIT_OPTIONS = String.raw`(?:\s+-[cC]\s+(?:"[^"]*"|'[^']*'|\S+)|\s+-\S+)*`;
const PUSH = new RegExp(String.raw`\bgit(?:\.exe)?${GIT_OPTIONS}\s+push\b`);
const COMMIT = new RegExp(String.raw`\bgit(?:\.exe)?${GIT_OPTIONS}\s+commit\b`);

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const git = (...args) =>
  execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    windowsHide: true,
  });
const lines = (text) => text.split('\n').filter(Boolean);
const show = (ref, file) => {
  try {
    return git('show', `${ref}:${file}`);
  } catch {
    return null; // not in that commit
  }
};
const isPublic = (text) => {
  if (text === null) return false;
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  return !/^draft:\s*true\b/m.test(frontmatter);
};

const ask = (reason) =>
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: reason,
      },
    }),
  );

const command = JSON.parse(readFileSync(0, 'utf8')).tool_input?.command ?? '';

if (PUSH.test(command)) {
  try {
    const branch = git('branch', '--show-current').trim();
    if (branch === 'main' || /\bmain\b/.test(command)) {
      // "git commit && git push" in one command: the post isn't in HEAD yet, so read the files on disk.
      const fromDisk = COMMIT.test(command);
      const changed = lines(git('diff', '--name-only', '--no-renames', LIVE, ...(fromDisk ? [] : ['HEAD']), '--', POSTS));
      const untracked = fromDisk ? lines(git('ls-files', '--others', '--exclude-standard', '--', POSTS)) : [];
      const read = (file) => {
        if (!fromDisk) return show('HEAD', file);
        const path = join(root, file);
        return existsSync(path) ? readFileSync(path, 'utf8') : null;
      };

      const newPosts = [...new Set([...changed, ...untracked])].filter(
        (file) => /\.mdx?$/.test(file) && isPublic(read(file)) && !isPublic(show(LIVE, file)),
      );
      if (newPosts.length) {
        ask(`This push publishes new posts on the live site: ${newPosts.map((f) => f.slice(POSTS.length + 1)).join(', ')}`);
      }
    }
  } catch (error) {
    ask(`Could not check this push for new posts (${error.message.split('\n')[0]}).`);
  }
}
