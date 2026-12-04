/**
 * Turns a video (or slide deck) URL into something we can embed.
 * Shared by the remark plugin (videos inside Markdown) and the `video` frontmatter field.
 *
 * Supported:
 *  - YouTube: watch?v=, youtu.be/, /shorts/, /live/, /embed/ (keeps ?t= / ?start=)
 *  - Vimeo: vimeo.com/<id>
 *  - Google Slides: docs.google.com/presentation/d/<id>/...
 *  - Video files: .mp4, .webm, .ogg, .mov (absolute URLs or site paths like /videos/demo.mp4)
 */
export type VideoEmbed =
  | { kind: 'iframe'; src: string; title: string; thumbnail?: string }
  | { kind: 'file'; src: string; type: string };

const VIDEO_FILE_TYPES: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  ogg: 'video/ogg',
  ogv: 'video/ogg',
  mov: 'video/quicktime',
};

const YOUTUBE_ID = /^[\w-]{11}$/;

export function getVideoEmbed(rawUrl: string): VideoEmbed | undefined {
  let url: URL;
  try {
    // A base lets site paths like /videos/demo.mp4 parse too.
    url = new URL(rawUrl, 'https://site.invalid');
  } catch {
    return undefined;
  }

  const host = url.hostname.replace(/^(www|m)\./, '');
  const isSitePath = host === 'site.invalid';

  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'youtu.be') {
    const id = getYouTubeId(url, host);
    if (!id) return undefined;
    const start = parseStartSeconds(url.searchParams.get('t') ?? url.searchParams.get('start'));
    const src = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
    if (start) src.searchParams.set('start', String(start));
    return {
      kind: 'iframe',
      src: src.href,
      title: 'YouTube video',
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = url.pathname.match(/(?:^|\/)(\d+)(?:\/|$)/)?.[1];
    if (!id) return undefined;
    return { kind: 'iframe', src: `https://player.vimeo.com/video/${id}`, title: 'Vimeo video' };
  }

  if (host === 'docs.google.com') {
    const id = url.pathname.match(/^\/presentation\/d\/([\w-]+)/)?.[1];
    if (!id) return undefined;
    return { kind: 'iframe', src: `https://docs.google.com/presentation/d/${id}/embed`, title: 'Google Slides' };
  }

  const extension = url.pathname.split('.').pop()?.toLowerCase() ?? '';
  const type = VIDEO_FILE_TYPES[extension];
  if (type) {
    // Keep site paths relative so they work in dev and on the deployed site.
    return { kind: 'file', src: isSitePath ? rawUrl : url.href, type };
  }

  return undefined;
}

function getYouTubeId(url: URL, host: string): string | undefined {
  const segments = url.pathname.split('/').filter(Boolean);
  let id: string | undefined;
  if (host === 'youtu.be') id = segments[0];
  else if (['embed', 'shorts', 'live', 'v'].includes(segments[0] ?? '')) id = segments[1];
  else if (segments[0] === 'watch') id = url.searchParams.get('v') ?? undefined;
  return id && YOUTUBE_ID.test(id) ? id : undefined;
}

/** "90", "90s", "1m30s" or "1h2m3s" → seconds. */
function parseStartSeconds(value: string | null): number | undefined {
  if (!value) return undefined;
  if (/^\d+s?$/.test(value)) return parseInt(value, 10);
  const match = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!match) return undefined;
  const [, h = '0', m = '0', s = '0'] = match;
  const seconds = Number(h) * 3600 + Number(m) * 60 + Number(s);
  return seconds || undefined;
}
