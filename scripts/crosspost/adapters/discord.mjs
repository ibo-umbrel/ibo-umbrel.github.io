import { forDiscord } from '../compose.mjs';

/** Posts an embed to a Discord channel through a webhook. */
export default {
  id: 'discord',
  label: 'Discord',
  secrets: ['DISCORD_WEBHOOK_URL'],
  preview: (post) => JSON.stringify(forDiscord(post), null, 2),
  async send(post, env) {
    const res = await fetch(`${env.DISCORD_WEBHOOK_URL}?wait=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(forDiscord(post)),
    });
    if (!res.ok) throw new Error(`Discord: ${res.status} ${await res.text()}`);
    return { id: (await res.json()).id };
  },
};
