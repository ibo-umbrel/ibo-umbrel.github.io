/** Published posts as JSON, for bots, scripts or other sites. */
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
    }));
  return new Response(JSON.stringify(posts, null, 2), { headers: { 'Content-Type': 'application/json' } });
};
