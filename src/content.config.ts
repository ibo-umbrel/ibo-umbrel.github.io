/**
 * Single source of truth for all content schemas.
 *
 *  - Long-form content (posts, projects) lives as Markdown in src/content/<collection>/.
 *  - Structured data (profile, socials, skills, experience) lives as YAML in src/data/.
 *
 * Every field is validated at build time, so a typo fails CI instead of shipping.
 */
import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { getVideoEmbed } from './lib/video-embed';

/** Platforms we can cross-post to. Keep in sync with scripts/crosspost/adapters. */
export const PLATFORMS = ['telegram', 'discord', 'x'] as const;

const link = z.object({
  label: z.string(),
  url: z.url(),
});

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().max(120),
    description: z.string().max(300),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    pinned: z.boolean().default(false),
    /** Projects this post talks about (by file id, e.g. "utranslate"). */
    projects: z.array(reference('projects')).default([]),
    crosspost: z
      .object({
        enabled: z.boolean().default(false),
        platforms: z.array(z.enum(PLATFORMS)).default([...PLATFORMS]),
        /** Override the generated short text (used for X and as the teaser elsewhere). */
        text: z.string().optional(),
      })
      .default({ enabled: false, platforms: [...PLATFORMS] }),
  }),
});

/**
 * Talks and slide decks, written like posts. Put a video link (YouTube, Vimeo, Google Slides
 * or a .mp4/.webm file) on its own line in the body and it becomes a player.
 */
const presentations = defineCollection({
  loader: glob({ base: './src/content/presentations', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) => z.object({
    title: z.string().max(120),
    description: z.string().max(300),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    pinned: z.boolean().default(false),
    /** Local image for the card thumbnail (e.g. ../../assets/images/presentations/foo/cover.webp). */
    cover: image().optional(),
    /** Main recording shown above the text; YouTube links also give the card its thumbnail. */
    video: z
      .string()
      .refine((url) => Boolean(getVideoEmbed(url)), 'Use a YouTube, Vimeo, Google Slides or .mp4/.webm/.ogg/.mov link')
      .optional(),
    /** Where the event happened, e.g. "JSConf 2026" or "University seminar". */
    event: z.string().optional(),
    projects: z.array(reference('projects')).default([]),
  }),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) => z.object({
    name: z.string(),
    tagline: z.string(),
    /** Which channel the project shows up in. */
    kind: z.enum(['open-source', 'package', 'personal']),
    /** Free-form label: "Browser Extension", "Telegram Bot", "npm package", ... */
    type: z.string(),
    emoji: z.string().default('📦'),
    status: z.enum(['active', 'maintained', 'wip', 'archived']).default('active'),
    featured: z.boolean().default(false),
    /** Lower comes first. */
    order: z.number().default(100),
    stack: z.array(z.string()).default([]),
    /**
     * Links are unfurled at build time like Discord does: the first one with an og:image
     * becomes the preview, and links show their site's favicon.
     */
    links: z.array(link).default([]),
    /** Local screenshot (e.g. ../../assets/images/projects/foo.webp) that replaces the fetched preview. */
    preview: image().optional(),
    started: z.coerce.date().optional(),
  }),
});

const profile = defineCollection({
  loader: file('src/data/profile.yaml'),
  // `image()` makes Astro import + optimize these files (paths are relative to profile.yaml).
  schema: ({ image }) => z.object({
    name: z.string(),
    handle: z.string(),
    role: z.string(),
    bio: z.string(),
    status: z.string(),
    location: z.string().optional(),
    email: z.email(),
    specialties: z.array(z.string()),
    about: z.string(),
    languages: z.array(z.string()).default([]),
    /** Files in src/assets/images, e.g. ../assets/images/avatar.webp */
    avatar: image().optional(),
    banner: image().optional(),
    /** Shown as image attachments on #welcome. */
    photos: z.array(z.object({ src: image(), alt: z.string() })).default([]),
  }),
});

const socials = defineCollection({
  loader: file('src/data/socials.yaml'),
  schema: z.object({
    label: z.string(),
    handle: z.string(),
    url: z.url(),
    /** Icon name from src/components/ui/Icon.astro */
    icon: z.string(),
    order: z.number().default(100),
  }),
});

const skills = defineCollection({
  loader: file('src/data/skills.yaml'),
  schema: z.object({
    label: z.string(),
    emoji: z.string(),
    items: z.array(z.string()),
    order: z.number().default(100),
  }),
});

const experience = defineCollection({
  loader: file('src/data/experience.yaml'),
  schema: z.object({
    title: z.string(),
    org: z.string(),
    url: z.url().optional(),
    start: z.string().optional(),
    end: z.string().default('Present'),
    summary: z.string(),
    kind: z.enum(['work', 'education']),
    order: z.number().default(100),
  }),
});

export const collections = { posts, presentations, projects, profile, socials, skills, experience };
