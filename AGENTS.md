# AGENTS.md

Guidance for AI coding agents working in this repo. Humans: see README.md.

## What this is

Personal social hub for Ibo Umbrel: portfolio + resume + blog, Discord-styled, built
with **Astro 7 + React 19**, deployed to GitHub Pages (`https://ibo-umbrel.github.io`, no `base`).

## Commands

- `pnpm dev`: dev server on :4321
- `pnpm check`: astro check (types + content schemas). Run before finishing.
- `pnpm build`: static build to `dist/`
- `pnpm new:post "Title"` / `pnpm new:project`: scaffold content

## Content

- `src/content/posts/` → #posts, a Discord forum channel: `ForumChannel.astro` (search + tags) and `ForumPost.astro` (card). Use `entryHref()` from
  `src/lib/content.ts` for thread URLs, never hard-coded `/posts/...`.
- `src/content/projects/` → the project channels, and threads under #all-projects at `/projects/<id>`. A project's
  `links` (with an optional plain-language `note`) fill the "Get it" popup (`GetLinksDialog.astro`) on its page.
- `src/content/policies/` → #privacy-policy, one thread per product at `/privacy/<id>`.
- Images used by content go in `src/assets/images/` as `.webp`, referenced by relative path from the
  Markdown file or frontmatter (`image()` fields such as a project's `preview`), so Astro optimizes
  them.
- **Video embeds:** a YouTube, Vimeo, Google Slides or video-file link on its own line in any `.md`/`.mdx`
  becomes a player. URL parsing is in `src/lib/video-embed.ts` (add new providers there); the Markdown
  hook is `src/lib/video-embeds-plugin.ts`. Player styles are `.video-embed` in `src/styles/global.css`.

## Keep the site in sync

When you add, change or remove content, update **every** place that shows it in the same change.
Pages built from `src/data/` and `src/content/` update by themselves (sidebar threads, #welcome,
#resume, RSS, `/api/*.json`). These copies do not, so check each one:

| What changed | Also update |
| --- | --- |
| A project added, removed or changed (name, tagline, links, status, platforms, features) | `cv/cv.html` (its card in *Open Source* or *Products & Projects*), then re-render the PDF (below). Posts that list it in `projects:` and the policy that names it in `project:` (both fail the build when the project is gone). Its privacy policy in `src/content/policies/` if what it stores, sends or needs permission for changed. |
| A project's links | Give each link a plain-language `note` for the "Get it" popup. The CV card's links. |
| Profile, skills, experience or socials (`src/data/*.yaml`) | `cv/cv.html` (header, summary, sidebar contact, socials and skills), then re-render the PDF. A contact method people can use for help → `src/data/help.yaml`. |
| A product release or new feature | Its project page text, its CV card, its privacy policy if data handling changed. Offer to write a post; don't publish one unasked. |
| Profile, skills, socials, or the resume/CV URLs | The GitHub profile README, in the separate repo `../ibo-umbrel` (`README.md`). Keep it compact: no projects, no stats. |
| A channel renamed, or a button or label that copy refers to (e.g. *Get it*, `#all-projects`, `#help`) | `src/data/help.yaml`, `src/pages/help.astro`, the policies and posts that mention it. |

Re-render the CV PDF from the repo root (headless Chrome, PowerShell), then read the PDF and
check it is still one page and nothing wraps badly:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --no-pdf-header-footer --print-to-pdf="$PWD\public\Ibo-Umbrel-CV.pdf" "file:///$($PWD -replace '\\','/')/cv/cv.html"
```

Before finishing, search the repo (not `node_modules`, `dist`, `.astro`) for the old name, id and
URLs of anything renamed or removed, and fix every hit. Write user-facing copy (help, popups,
policies, project pages) for everyday users, not developers.

## Claude Code setup

- Hooks in `.claude/settings.json`: `publish-guard.mjs` asks before a push that makes new posts public;
  `check-on-stop.mjs` runs `pnpm check` when site files changed.
- Skills in `.claude/skills/`: `sync-content` (the table above) and `publish-post`.
- Playwright MCP (`.mcp.json`) runs headless. Use it to check layout and interactions on `pnpm dev` or `pnpm preview`.

## Rules

- **Content is data.** Personal info lives in `src/data/*.yaml`, projects and posts in
  `src/content/**.md`. Never hard-code profile facts, links or skills in components.
- **Schemas first.** New fields go into `src/content.config.ts` (Zod from `astro/zod`,
  loaders from `astro/loaders`). Query via helpers in `src/lib/content.ts`, not raw
  `getCollection` in pages.
- **Markdown processor is Sätteri** (Astro 7 default), configured in `astro.config.mjs` via
  `@astrojs/markdown-satteri`. Remark/rehype plugins and `markdown.remarkPlugins` do not work here:
  write Sätteri mdast/hast plugins (`defineMdastPlugin` / `defineHastPlugin` from `satteri`) and add
  them to `satteri({ ... })`.
- **Astro by default, React for interactivity only.** React islands live in
  `src/components/react/` and must render fine on the server (no `window`/`document`
  outside effects). Prefer `client:idle` / `client:media` over `client:load`.
- **Styling:** use the CSS variables in `src/styles/tokens.css` (Discord's current Dark/Light tokens + semantic aliases). Scoped
  `<style>` in components; no CSS framework.
- **Icons:** add SVG paths to `src/components/ui/Icon.astro`; no icon packages.
- **New sidebar channel:** add to `NAVIGATION` in `src/config/navigation.ts` and create the page.
  To list a collection's entries as threads under it, set `threads` and handle the source in
  `getThreads()` in `src/components/layout/ChannelSidebar.astro`.
- Use `pnpm`, never npm/yarn (lockfile is `pnpm-lock.yaml`).
- Astro 7 compiler is strict: close every tag, no `<div>` inside `<p>`.
- Never commit `.env` or secrets.

## Astro docs

Verify current Astro APIs instead of relying on memory. The Astro docs MCP server is configured
in `.mcp.json` (`https://mcp.docs.astro.build/mcp`).
