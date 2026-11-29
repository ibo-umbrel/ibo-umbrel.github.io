/**
 * Published posts with everything the cross-poster needs (scripts/crosspost).
 * The cross-poster reads this from the LIVE site after deploy, so links it
 * shares are guaranteed to work.
 */
import type { APIRoute } from 'astro';
import { getPosts } from '@/lib/content';

export const GET: APIRoute = async ({ site }) => {
  const posts = (await getPosts())
    .filter((p) => !p.data.draft)
    .map((p) => ({
      id: p.id,
      url: new URL(`/posts/${p.id}/`, site).href,
      title: p.data.title,
      description: p.data.description,
      date: p.data.date.toISOString(),
      tags: p.data.tags,
      crosspost: p.data.crosspost,
    }));
  return new Response(JSON.stringify(posts, null, 2), { headers: { 'Content-Type': 'application/json' } });
};
