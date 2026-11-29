// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Repo is named <user>.github.io, so the site lives at the domain root (no `base`).
// Using a custom domain later? Add public/CNAME and change `site`.
export default defineConfig({
  site: 'https://ibo-umbrel.github.io',
  integrations: [react(), mdx(), sitemap()],
  prefetch: true,
});
