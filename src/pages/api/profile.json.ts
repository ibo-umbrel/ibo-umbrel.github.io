/**
 * Public, machine-readable profile: identity, socials, skills, experience.
 * Handy for other sites, bots or scripts that want "the latest me".
 */
import type { APIRoute } from 'astro';
import { getExperience, getProfile, getSkills, getSocials } from '@/lib/content';

export const GET: APIRoute = async () => {
  const body = {
    profile: await getProfile(),
    socials: (await getSocials()).map((s) => ({ id: s.id, ...s.data })),
    skills: (await getSkills()).map((s) => ({ id: s.id, ...s.data })),
    experience: (await getExperience()).map((e) => ({ id: e.id, ...e.data })),
  };
  return new Response(JSON.stringify(body, null, 2), { headers: { 'Content-Type': 'application/json' } });
};
