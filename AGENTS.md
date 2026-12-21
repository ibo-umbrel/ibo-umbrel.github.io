# AGENTS.md

Guidance for AI coding agents working in this repo. Humans: see README.md.

## What this is

Personal social hub for Ibo Umbrel: portfolio + resume + blog, Discord-styled, built
with **Astro 7 + React 19**, deployed to GitHub Pages (`https://ibo-umbrel.github.io`, no `base`).
Posts written here are cross-posted to Telegram, Discord and X by GitHub Actions.

## Commands

- `pnpm dev`: dev server on :4321
- `pnpm check`: astro check (types + content schemas). Run before finishing.
- `pnpm build`: static build to `dist/`
- `pnpm new:post "Title"` / `pnpm new:project`: scaffold content
- `pnpm crosspost --site dist <post-id>`: dry-run cross-post preview after a build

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
- **New cross-post platform:** add `scripts/crosspost/adapters/<id>.mjs`, register it in
  `scripts/crosspost/index.mjs`, add the id to `PLATFORMS` in `src/content.config.ts`, add
  secrets to both workflows and `.env.example`, and document it in README.
- Use `pnpm`, never npm/yarn (lockfile is `pnpm-lock.yaml`).
- Astro 7 compiler is strict: close every tag, no `<div>` inside `<p>`.
- Never commit `.env` or secrets.

## Astro docs

Verify current Astro APIs instead of relying on memory. The Astro docs MCP server is configured
in `.mcp.json` (`https://mcp.docs.astro.build/mcp`).
