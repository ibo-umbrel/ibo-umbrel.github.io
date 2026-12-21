/**
 * Query helpers. Pages should go through these instead of calling getCollection
 * directly, so sorting / draft filtering rules live in one place.
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { getLinkPreview } from './link-preview';

export type Post = CollectionEntry<'posts'>;
export type Policy = CollectionEntry<'policies'>;
export type Project = CollectionEntry<'projects'>;
export type ProjectKind = Project['data']['kind'];

export const PROJECT_KINDS: Record<ProjectKind, { label: string; channel: string; topic: string }> = {
  'open-source': { label: 'Open Source', channel: 'open-source', topic: 'Open source projects I build and maintain' },
  package: { label: 'Packages', channel: 'packages', topic: 'Packages I published to registries like npm' },
  personal: { label: 'Personal', channel: 'personal-projects', topic: 'Products, bots, games and experiments' },
};

/** Published posts, newest first. Drafts are visible in `astro dev` only. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Page that lists each thread collection; its threads live under it. */
const THREAD_ROUTES = { posts: '/posts', policies: '/privacy', projects: '/projects' } as const;

/** Page URL of a thread: /posts/<id>, /privacy/<id>, /projects/<id>. */
export const entryHref = (entry: Post | Policy | Project) => `${THREAD_ROUTES[entry.collection]}/${entry.id}`;

/** Privacy policies, sorted by title. */
export async function getPolicies(): Promise<Policy[]> {
  return (await getCollection('policies')).sort((a, b) => a.data.title.localeCompare(b.data.title));
}

export async function getProjects(kind?: ProjectKind): Promise<Project[]> {
  const projects = await getCollection('projects', ({ data }) => !kind || data.kind === kind);
  return projects.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

export async function getProfile() {
  const entry = await getEntry('profile', 'me');
  if (!entry) throw new Error('src/data/profile.yaml must define a `me` entry');
  return entry.data;
}

export async function getSocials() {
  return (await getCollection('socials')).sort((a, b) => a.data.order - b.data.order);
}

export async function getSkills() {
  return (await getCollection('skills')).sort((a, b) => a.data.order - b.data.order);
}

export async function getExperience() {
  return (await getCollection('experience')).sort((a, b) => a.data.order - b.data.order);
}

export interface HelpChannel {
  id: string;
  title: string;
  bestFor: string;
  steps: string[];
  icon: string;
  /** Platform name, e.g. "Discord" or "Email". */
  label: string;
  /** Handle or address shown next to the label. */
  handle: string;
  url: string;
  /** Set for email, so the page can offer a copy button. */
  email?: string;
}

/** Ways to get help (src/data/help.yaml), with links resolved from the profile and socials. */
export async function getHelpChannels(): Promise<HelpChannel[]> {
  const profile = await getProfile();
  const entries = (await getCollection('help')).sort((a, b) => a.data.order - b.data.order);
  return Promise.all(
    entries.map(async ({ id, data }) => {
      const { via, ...text } = data;
      if (via === 'email') {
        const url = `mailto:${profile.email}`;
        return { id, ...text, icon: 'mail', label: 'Email', handle: profile.email, url, email: profile.email };
      }
      const social = await getEntry(via);
      if (!social) throw new Error(`src/data/help.yaml: "${id}" points to unknown social "${via.id}"`);
      return { id, ...text, icon: social.data.icon, label: social.data.label, handle: social.data.handle, url: social.data.url };
    }),
  );
}

export function getAllTags(posts: Post[]): string[] {
  return [...new Set(posts.flatMap((p) => p.data.tags))].sort();
}

const shortFmt = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
const longFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Discord-style short date: 30/11/2026 */
export const formatDate = (d: Date) => shortFmt.format(d);
export const formatLongDate = (d: Date) => longFmt.format(d);

/** Rough reading time in minutes. */
export function readingTime(body = ''): number {
  return Math.max(1, Math.round(body.split(/\s+/).length / 220));
}

export interface ProjectPreview {
  /** A local image (frontmatter `preview`) or a remote og:image URL. */
  src: ImageMetadata | string;
  /** Full-width image instead of a thumbnail. */
  large: boolean;
}

/** The project's preview image: its `preview` field, else the first link that unfurls to one. */
export async function getProjectPreview(project: Project): Promise<ProjectPreview | undefined> {
  if (project.data.preview) return { src: project.data.preview, large: true };
  const previews = await Promise.all(project.data.links.map((l) => getLinkPreview(l.url)));
  const found = previews.find((p) => p.image);
  return found?.image ? { src: found.image, large: found.large } : undefined;
}

/** Pick an icon name for a link based on its host. */
export function iconForUrl(url: string): string {
  const host = new URL(url).hostname;
  if (host.includes('github.com')) return 'github';
  if (host.includes('npmjs.com')) return 'npm';
  if (host === 't.me') return 'telegram';
  if (host.includes('youtube.com')) return 'youtube';
  if (host.includes('discord')) return 'discord';
  if (host === 'x.com' || host.includes('twitter.com')) return 'x';
  return 'external';
}
