import { forTelegram } from '../compose.mjs';

/** Posts to a Telegram channel/group via a bot that is an admin there. */
export default {
  id: 'telegram',
  label: 'Telegram',
  secrets: ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'],
  preview: (post) => forTelegram(post),
  async send(post, env) {
    const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: forTelegram(post),
        parse_mode: 'HTML',
        link_preview_options: { url: post.url, prefer_large_media: true },
      }),
    });
    const json = await res.json();
    if (!json.ok) throw new Error(`Telegram: ${json.description ?? res.status}`);
    return { id: json.result.message_id };
  },
};
