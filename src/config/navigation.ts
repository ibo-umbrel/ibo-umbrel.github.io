/**
 * Sidebar structure. Add a channel here and it appears in the sidebar.
 * `href` is matched against the current path to highlight the active channel.
 */
export interface Channel {
  name: string;
  href: string;
  icon?: 'hash' | 'rss' | 'doc' | 'pin';
  /** Highlight this channel for any path starting with `href`. */
  matchPrefix?: boolean;
}

export interface Category {
  label: string;
  channels: Channel[];
}

export const SITE = {
  serverName: "Ibo Umbrel's Hub",
  title: 'Ibo Umbrel',
  description: 'Full-stack developer trying to have fun 😁 Projects, open source, resume and posts.',
  /** Shown in the browser tab and used for avatar initials. */
  initials: "IU",
};

export const NAVIGATION: Category[] = [
  {
    label: 'Information',
    channels: [
      { name: 'welcome', href: '/', icon: 'hash' },
      { name: 'resume', href: '/resume', icon: 'doc' },
    ],
  },
  {
    label: 'Projects',
    channels: [
      { name: 'all-projects', href: '/projects', icon: 'hash', matchPrefix: true },
      { name: 'open-source', href: '/projects/kind/open-source', icon: 'hash' },
      { name: 'packages', href: '/projects/kind/package', icon: 'hash' },
      { name: 'personal-projects', href: '/projects/kind/personal', icon: 'hash' },
    ],
  },
  {
    label: 'Blog',
    channels: [
      { name: 'posts', href: '/posts', icon: 'hash', matchPrefix: true },
      { name: 'rss-feed', href: '/rss.xml', icon: 'rss' },
    ],
  },
];

/**
 * The channel to highlight for `pathname`. The most specific match wins, so
 * /projects/kind/package highlights #packages, not #all-projects.
 * Shared by the server render and the client-side sync after navigation.
 */
export function getActiveChannel(pathname: string): Channel | undefined {
  const path = pathname.replace(/\/$/, '') || '/';
  return NAVIGATION.flatMap((c) => c.channels)
    .filter((ch) => path === ch.href || (ch.matchPrefix && path.startsWith(ch.href + '/')))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
