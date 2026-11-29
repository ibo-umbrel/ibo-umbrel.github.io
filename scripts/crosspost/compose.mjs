/**
 * Turns a post (from /api/posts.json) into platform-ready text.
 * Pure functions, no I/O — easy to tweak and test.
 */

/** Short teaser used everywhere: the post's `crosspost.text`, or "Title — description". */
export function teaser(post) {
  return post.crosspost?.text?.trim() || `${post.title} — ${post.description}`;
}

export function hashtags(post, max = 3) {
  return post.tags
    .slice(0, max)
    .map((t) => '#' + t.replace(/[^\p{L}\p{N}_]/gu, ''))
    .filter((t) => t.length > 1);
}

/** X counts every URL as 23 chars. Keeps the whole thing under 280. */
export function forX(post) {
  const LIMIT = 280;
  const URL_LEN = 23;
  let text = teaser(post);
  const tags = hashtags(post);
  const room = () => LIMIT - URL_LEN - 2 - text.length; // 2 = "\n\n"

  if (room() < 0) text = text.slice(0, LIMIT - URL_LEN - 3).trimEnd() + '…';
  const tagLine = [];
  for (const t of tags) {
    if (room() - [...tagLine, t].join(' ').length - 1 >= 0) tagLine.push(t);
  }
  return [text + (tagLine.length ? `\n${tagLine.join(' ')}` : ''), post.url].join('\n\n');
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Telegram HTML parse mode. */
export function forTelegram(post) {
  const lines = [`<b>${escapeHtml(post.title)}</b>`, '', escapeHtml(post.crosspost?.text?.trim() || post.description)];
  const tags = hashtags(post, 5);
  if (tags.length) lines.push('', tags.join(' '));
  lines.push('', `<a href="${post.url}">Read more →</a>`);
  return lines.join('\n');
}

/** Discord webhook payload with a rich embed. */
export function forDiscord(post) {
  return {
    content: post.crosspost?.text?.trim() || undefined,
    embeds: [
      {
        title: post.title,
        description: post.description,
        url: post.url,
        color: 0x5865f2,
        timestamp: post.date,
        footer: { text: post.tags.map((t) => '#' + t).join('  ') || undefined },
      },
    ],
  };
}

/** Plain text for platforms without an API adapter (Instagram, YouTube community, Patreon...). */
export function forManual(post) {
  return [teaser(post), '', hashtags(post, 8).join(' '), '', post.url].join('\n').replace(/\n{3,}/g, '\n\n');
}
