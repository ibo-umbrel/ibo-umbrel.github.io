# ibo-umbrel.github.io

My social hub: **portfolio, resume, projects and blog in one place**, styled like Discord.
Everything I publish starts here as a file.

🌐 **https://ibo-umbrel.github.io** · built with [Astro](https://astro.build) + React · deployed on GitHub Pages

## Where things live

| I want to change… | Edit |
| --- | --- |
| Name, bio, email, about text | [`src/data/profile.yaml`](src/data/profile.yaml) |
| Social links (rail, member list, profile card) | [`src/data/socials.yaml`](src/data/socials.yaml) |
| Skills | [`src/data/skills.yaml`](src/data/skills.yaml) |
| Work & education (resume) | [`src/data/experience.yaml`](src/data/experience.yaml) |
| Projects / packages / open source | [`src/content/projects/*.md`](src/content/projects) |
| Posts | [`src/content/posts/*.md`](src/content/posts) |
| Sidebar channels | [`src/config/navigation.ts`](src/config/navigation.ts) |
| Colors / theme (dark + light, from Discord's client) | [`src/styles/tokens.css`](src/styles/tokens.css) |
| Avatar, banner, photos | [`src/assets/images/`](src/assets/images) + paths in `profile.yaml` (optimized by Astro `<Image>`) |
| What fields are allowed | [`src/content.config.ts`](src/content.config.ts) |

Every field is validated at build time. A typo in frontmatter fails CI instead of shipping a broken page.

## Writing a post

```sh
pnpm new:post "My post title"          # creates src/content/posts/my-post-title.md
pnpm new:post "Work in progress" --draft
```

Fill in `description` and `tags`, write Markdown (or `.mdx`), commit, push to `main`. That's it: the **Deploy** workflow builds and publishes the site.

Drafts (`draft: true`) show in `pnpm dev` only.

**Videos:** put a link on its own line and it becomes a player. A link inside a sentence stays a link.

```md
https://youtu.be/VIDEO_ID

[Caption under the video](https://vimeo.com/123456789)

[My slides](https://docs.google.com/presentation/d/DECK_ID/edit)

![Caption for a local clip](/videos/demo.mp4)
```

Supported: YouTube (`watch?v=`, `youtu.be`, Shorts, live, `?t=` start times), Vimeo, Google Slides and video files
(`.mp4`, `.webm`, `.ogg`, `.mov`) by URL or from `public/` (e.g. `public/videos/demo.mp4` → `/videos/demo.mp4`).

## Adding a project

```sh
pnpm new:project "Cool Thing" --kind open-source   # or package | personal
```

`kind` decides the channel (#open-source, #packages, #personal-projects). `featured: true` puts it on the home page. Posts can link projects with `projects: [cool-thing]`.

## Development

Requires Node 22.23+ and pnpm.

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm check      # types + content validation
pnpm build      # outputs to dist/
```

## Data API

The site also publishes its data as JSON, for bots, scripts or other sites:

- [`/api/profile.json`](https://ibo-umbrel.github.io/api/profile.json): profile, socials, skills, experience
- [`/api/projects.json`](https://ibo-umbrel.github.io/api/projects.json)
- [`/api/posts.json`](https://ibo-umbrel.github.io/api/posts.json)
- [`/rss.xml`](https://ibo-umbrel.github.io/rss.xml)

## Project structure

```
.github/workflows/
  deploy.yml        build → GitHub Pages
  ci.yml            check + build on PRs
scripts/
  new-post.mjs      scaffolding
  new-project.mjs
src/
  content/          Markdown: posts/, projects/
  data/             YAML: profile, socials, skills, experience
  content.config.ts schemas for all of the above
  config/           sidebar navigation, site constants
  components/
    layout/         server rail, channel sidebar, member list
    ui/             messages, embeds, profile card, icons
    react/          interactive islands (drawer, search, copy)
  layouts/          AppLayout (the Discord-style shell)
  pages/            routes
  styles/           design tokens + global styles
```

## Deploying

One-time: repo **Settings → Pages → Source: GitHub Actions**. After that every push to `main` deploys.

Custom domain later? Add `public/CNAME` with the domain and change `site` in [`astro.config.mjs`](astro.config.mjs).

## Credits

UI modeled on Discord's current desktop client (2025 refresh): theme tokens in `src/styles/tokens.css` are taken from Discord's own stylesheet. Not affiliated with Discord.
