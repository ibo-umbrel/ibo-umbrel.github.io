# AGENTS.md

Guidance for AI coding agents working in this repo. Humans: see README.md.

## What this is

Personal social hub for Ibo Umbrel: portfolio + resume + blog, Discord-styled, built with
**Astro 7 + React 19**, deployed to GitHub Pages (`https://ibo-umbrel.github.io`, no `base`).
Posts written here are cross-posted to Telegram, Discord and X by GitHub Actions.

## Commands

- `pnpm dev`: dev server on :4321
- `pnpm check`: astro check (types + content schemas). Run before finishing.
- `pnpm build`: static build to `dist/`
- `pnpm crosspost --site dist <post-id>`: dry-run cross-post preview after a build

## Rules

- **Content is data.** Personal info lives in `src/data/*.yaml`, projects and posts in
  `src/content/**.md`. Never hard-code profile facts, links or skills in components.
- **Schemas first.** New fields go into `src/content.config.ts` (Zod from `astro/zod`,
  loaders from `astro/loaders`). Query via helpers in `src/lib/content.ts`, not raw
  `getCollection` in pages.
- **Astro by default, React for interactivity only.** React islands live in
  `src/components/react/` and must render fine on the server (no `window`/`document`
  outside effects). Prefer `client:idle` / `client:media` over `client:load`.
- **Styling:** use the CSS variables in `src/styles/tokens.css` (Discord's current Dark/Light tokens + semantic aliases). Scoped
  `<style>` in components; no CSS framework.
- **Icons:** add SVG paths to `src/components/ui/Icon.astro`; no icon packages.
- **New sidebar channel:** add to `NAVIGATION` in `src/config/navigation.ts` and create the page.
- **New cross-post platform:** add `scripts/crosspost/adapters/<id>.mjs`, register it in
  `scripts/crosspost/index.mjs`, add the id to `PLATFORMS` in `src/content.config.ts`, add
  secrets to both workflows and `.env.example`, and document it in README.
- Use `pnpm`, never npm/yarn (lockfile is `pnpm-lock.yaml`).
- Astro 7 compiler is strict: close every tag, no `<div>` inside `<p>`.
- Never commit `.env` or secrets.

## Astro docs

Verify current Astro APIs instead of relying on memory. The Astro docs MCP server is configured
in `.mcp.json` (`https://mcp.docs.astro.build/mcp`).
