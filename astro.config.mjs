// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { videoEmbeds } from './src/lib/video-embeds-plugin';

// Repo is named <user>.github.io, so the site lives at the domain root (no `base`).
// Using a custom domain later? Add public/CNAME and change `site`.
export default defineConfig({
  site: 'https://ibo-umbrel.github.io',
  integrations: [
    react(),
    mdx(),
    // /support is the landing page products open after install; keep it out of search.
    sitemap({ filter: (page) => !page.endsWith('/support/') && !page.endsWith('/support') }),
  ],
  markdown: {
    // A YouTube/Vimeo/Google Slides/video-file link on its own line becomes a player.
    processor: satteri({ hastPlugins: [videoEmbeds] }),
  },
  // Fetch linked pages ahead of time so navigation feels instant.
  // `viewport` grabs every link as it scrolls into view (hover alone was too late).
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  build: {
    // Inline small CSS into the HTML so pages render without an extra request.
    inlineStylesheets: 'auto',
  },
});
