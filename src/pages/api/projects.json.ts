import type { APIRoute } from 'astro';
import { getProjects } from '@/lib/content';

export const GET: APIRoute = async ({ site }) => {
  const projects = (await getProjects()).map((p) => ({
    id: p.id,
    url: new URL(`/projects/${p.id}/`, site).href,
    ...p.data,
  }));
  return new Response(JSON.stringify(projects, null, 2), { headers: { 'Content-Type': 'application/json' } });
};
