/**
 * Sätteri hast plugin: a video link on a line of its own becomes an embedded player.
 *
 *   https://youtu.be/abc123def45            → YouTube player
 *   [Live demo](https://vimeo.com/123456)   → Vimeo player with "Live demo" as caption
 *   ![Short clip](/videos/clip.mp4)         → <video> with "Short clip" as caption
 *
 * Links inside a sentence stay plain links. See getVideoEmbed for the supported URLs.
 * Runs on the HTML tree, so it works for .md and .mdx alike.
 */
import { defineHastPlugin, type HastNode } from 'satteri';
import { getVideoEmbed } from './video-embed';

type Element = Extract<HastNode, { type: 'element' }>;
type ElementContent = Element['children'][number];

const IFRAME_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

export const videoEmbeds = defineHastPlugin({
  name: 'video-embeds',
  element: {
    filter: ['p'],
    visit(paragraph, ctx) {
      const content = paragraph.children.filter((n) => !(n.type === 'text' && !n.value.trim()));
      const [only] = content;
      if (content.length !== 1 || only.type !== 'element') return;

      const url = only.tagName === 'a' ? only.properties.href : only.tagName === 'img' ? only.properties.src : undefined;
      if (typeof url !== 'string') return;
      const embed = getVideoEmbed(url);
      if (!embed) return;

      const label = only.tagName === 'img' ? String(only.properties.alt ?? '') : ctx.textContent(only);
      // A bare URL is autolinked with itself as the text: that's not a caption.
      const caption = label && label !== url && !url.endsWith(label) ? label : '';

      const media =
        embed.kind === 'iframe'
          ? element('iframe', {
              src: embed.src,
              title: caption || embed.title,
              loading: 'lazy',
              allow: IFRAME_ALLOW,
              allowFullScreen: true,
              referrerPolicy: 'strict-origin-when-cross-origin',
            })
          : element('video', { controls: true, preload: 'metadata', playsInline: true }, [
              element('source', { src: embed.src, type: embed.type }),
            ]);

      const children: ElementContent[] = [media];
      if (caption) children.push(element('figcaption', {}, [{ type: 'text', value: caption }]));
      ctx.replaceNode(
        paragraph,
        element('figure', { className: ['video-embed', embed.kind === 'file' ? 'is-file' : 'is-frame'] }, children),
      );
    },
  },
});

function element(tagName: string, properties: Element['properties'], children: ElementContent[] = []): Element {
  return { type: 'element', tagName, properties, children };
}
