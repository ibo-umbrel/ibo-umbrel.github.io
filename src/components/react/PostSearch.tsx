import { useEffect, useState, type ReactNode } from 'react';

/**
 * Client-side filter for forum channels (#posts, #presentations). The posts themselves are
 * server-rendered; this only hides the ones that don't match, so the page
 * works without JS and stays crawlable.
 */
interface Props {
  tags: string[];
  total: number;
  /** What the entries are called, singular: "post", "presentation". */
  noun?: string;
  /** Extra actions shown next to the search box (Astro slot content). */
  children?: ReactNode;
}

export default function PostSearch({ tags, total, noun = 'post', children }: Props) {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [visible, setVisible] = useState(total);

  // Allow deep links like /posts?tag=npm
  useEffect(() => {
    const t = new URLSearchParams(location.search).get('tag');
    if (t && tags.includes(t)) setTag(t);
  }, [tags]);

  useEffect(() => {
    const q = query.trim().toLowerCase();
    let count = 0;
    document.querySelectorAll<HTMLElement>('[data-post]').forEach((el) => {
      const show =
        (!q || (el.dataset.search ?? '').includes(q)) && (!tag || (el.dataset.tags ?? '').split(',').includes(tag));
      el.hidden = !show;
      if (show) count++;
    });
    setVisible(count);
  }, [query, tag]);

  return (
    <div className="post-search">
      <div className="search-bar">
        <label className="search-box">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" />
          </svg>
          <span className="sr-only">Search {noun}s</span>
          <input type="search" placeholder={`Search ${noun}s...`} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {children}
      </div>
      <div className="tag-row" role="group" aria-label="Filter by tag">
        {tags.map((t) => (
          <button key={t} type="button" className="tag-chip" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>
            {t}
          </button>
        ))}
      </div>
      <p className="result-count" aria-live="polite">
        {visible === 0 ? `No ${noun}s match. Try another search.` : `${visible} ${noun}${visible === 1 ? '' : 's'}`}
      </p>
    </div>
  );
}
