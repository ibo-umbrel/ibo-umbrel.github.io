---
name: sync-content
description: Update every hand-written copy of the site's content (CV and its PDF, privacy policies, posts, help text, GitHub profile README) after a change. Use when projects, links, profile, skills, experience, socials, channels or labels change, or when asked to sync the CV or the profile README.
---

# Sync content

`src/data/` and `src/content/` are the source of truth. Bring the hand-written copies in line with them.

1. Find what changed: use the user's request, or `git diff HEAD` and recent commits touching `src/data` and `src/content`.
2. Go through the table in `AGENTS.md` under "Keep the site in sync" and update each copy for that kind of change.
3. If `cv/cv.html` changed, re-render the PDF with the command in `AGENTS.md`. Read the PDF and confirm it is one page and nothing wraps badly.
4. If the profile, skills, socials or CV/resume URLs changed, update the GitHub profile README (below).
5. Search the repo for the old name, id and URLs of anything renamed or removed, and fix every hit.
6. Run `pnpm check` and `pnpm build`.
7. Report what was updated and what was already correct. Do not commit or push unless asked.

## GitHub profile README

It is a separate repo next to this one: `../ibo-umbrel/README.md`. If the folder is missing, say so and skip it.
Run `git fetch` there first; if it is behind and clean, `git merge --ff-only`.

Keep it as compact as possible, so it doesn't push down the rest of the GitHub profile:

- A small heading, a one-sentence intro, one line of skills, one line of links. Nothing else.
- No projects, no stats images, no extra headings or lists.
- Update the existing lines in place instead of adding new ones.
