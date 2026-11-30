/**
 * Build-time link previews: reads a page's Open Graph image and favicon, the way
 * Discord unfurls a link. Runs only while rendering (astro build / dev), never in
 * the browser. Failures are not fatal: the page just renders without a preview.
 */

export interface LinkPreview {
  /** og:image / twitter:image, absolute URL. */
  image?: string;
  /** The site asks for a big image (twitter:card summary_large_image or a wide og:image), not a thumbnail. */
  large: boolean;
  /** The site's declared icon, or a favicon service fallback. Always set. */
  favicon: string;
}

const FETCH_TIMEOUT_MS = 8000;
const USER_AGENT = 'Mozilla/5.0 (compatible; ibo-umbrel.github.io link preview)';
/** Used when a site declares no icon or can't be fetched (SPAs, bot walls). */
const faviconFallback = (host: string) => `https://www.google.com/s2/favicons?domain=${host}&sz=64`;

// One fetch per URL per build, shared by every page that shows the link.
const cache = new Map<string, Promise<LinkPreview>>();

export function getLinkPreview(url: string): Promise<LinkPreview> {
  let preview = cache.get(url);
  if (!preview) {
    preview = fetchLinkPreview(url);
    cache.set(url, preview);
  }
  return preview;
}

async function fetchLinkPreview(url: string): Promise<LinkPreview> {
  const fallback: LinkPreview = { favicon: faviconFallback(new URL(url).hostname), large: false };
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': USER_AGENT, accept: 'text/html' },
      redirect: 'follow',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok || !res.headers.get('content-type')?.includes('text/html')) return fallback;

    const html = await res.text();
    const headEnd = html.search(/<\/head>/i);
    const head = headEnd === -1 ? html : html.slice(0, headEnd);
    const base = res.url || url;
    const metas = tags(head, 'meta');
    const image = findMetaImage(metas);
    const icon = findIcon(head);
    return {
      image: image ? resolve(image, base) : undefined,
      large: isLargeImage(metas),
      favicon: (icon && resolve(icon, base)) || fallback.favicon,
    };
  } catch (error) {
    console.warn(`[link-preview] ${url}: ${(error as Error).message}`);
    return fallback;
  }
}

/** Attributes of every `<tag ...>` in `html`, lowercased names, decoded values. */
function tags(html: string, tag: string): Attrs[] {
  const result: Attrs[] = [];
  for (const match of html.matchAll(new RegExp(`<${tag}\\b([^>]*)>`, 'gi'))) {
    const attrs: Attrs = {};
    for (const [, name, dq, sq, bare] of match[1].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
      attrs[name.toLowerCase()] = decodeEntities(dq ?? sq ?? bare ?? '');
    }
    result.push(attrs);
  }
  return result;
}

type Attrs = Record<string, string>;

const metaContent = (metas: Attrs[], key: string) =>
  metas.find((m) => (m.property ?? m.name)?.toLowerCase() === key && m.content)?.content;

function findMetaImage(metas: Attrs[]): string | undefined {
  return ['og:image', 'og:image:url', 'twitter:image'].map((key) => metaContent(metas, key)).find(Boolean);
}

/** Same rule Discord uses: large image only when the site asks for it or the image is wide. */
function isLargeImage(metas: Attrs[]): boolean {
  if (metaContent(metas, 'twitter:card') === 'summary_large_image') return true;
  const width = Number(metaContent(metas, 'og:image:width'));
  const height = Number(metaContent(metas, 'og:image:height'));
  return width > 0 && height > 0 && width / height >= 1.5;
}

/** Prefer a plain `rel="icon"` (SVG or PNG) over legacy and Apple-only icons. */
function findIcon(head: string): string | undefined {
  const icons = tags(head, 'link').filter((l) => {
    const rel = l.rel?.toLowerCase().split(/\s+/) ?? [];
    return l.href && rel.includes('icon') && !rel.includes('mask-icon') && !rel.includes('fluid-icon');
  });
  const score = (l: Attrs) =>
    (l.rel.toLowerCase() === 'icon' ? 2 : 0) + (/svg|png/.test(l.type ?? l.href) ? 1 : 0);
  return icons.sort((a, b) => score(b) - score(a))[0]?.href;
}

function resolve(href: string, base: string): string | undefined {
  try {
    const url = new URL(href, base);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}
