# ibo-umbrel.github.io

My social hub: **portfolio, resume, projects and blog in one place**, styled like Discord.
Everything I publish starts here as a file, then goes out to every platform.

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
| Presentations (talks, demos, videos) | [`src/content/presentations/*.md`](src/content/presentations) |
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

Fill in `description` and `tags`, write Markdown (or `.mdx`), commit, push to `main`. That's it:

1. **Deploy** workflow builds and publishes the site.
2. Then it **cross-posts** every post *added* in that push with `crosspost.enabled: true` to Telegram, Discord and X.

Frontmatter controls sharing:

```yaml
crosspost:
  enabled: true                   # off by default (site only)
  platforms: [telegram, discord]  # default: all
  text: "Short custom text for social posts"
```

Drafts (`draft: true`) show in `pnpm dev` only and are never cross-posted.

## Adding a presentation

```sh
pnpm new:presentation "My talk title"  # creates src/content/presentations/my-talk-title.md
```

Presentations work like posts (same `title`, `description`, `date`, `tags`, `draft`, `pinned`, `projects`) and show up
in **#presentations**, with the newest ones as threads in the sidebar. They are not cross-posted.

**Slides:** a presentation is a slide deck. The title slide is made from the frontmatter, and a line holding only
`---` (with an empty line above and below) starts a new slide:

```md
## First slide

Some text, a list, an image or a video.

---

## Second slide
```

On the page the slides switch one at a time with the arrow buttons, ← → / Space / Page Up / Page Down, or a swipe.
**Present** (or `P`) goes fullscreen: click or press → to go on, Esc to leave. A slide that holds too much is shrunk
to fit, and `/presentations/<id>#5` opens on slide 5.

Extra fields:

```yaml
video: https://www.youtube.com/watch?v=VIDEO_ID  # main recording, its own slide after the title; YouTube also gives the card a thumbnail
event: "JSConf 2026"                              # shown next to the date
cover: ../../assets/images/presentations/my-talk/cover.webp  # card thumbnail (wins over the video's)
```

Images go in `src/assets/images/presentations/<name>/` and are linked with a relative path, like
`![The title screen](../../assets/images/presentations/the-shift/01-title.webp)`. Astro optimizes them.

**Videos in the text:** put a link on its own line and it becomes a player. A link inside a sentence stays a link.

```md
https://youtu.be/VIDEO_ID

[Caption under the video](https://vimeo.com/123456789)

[My slides](https://docs.google.com/presentation/d/DECK_ID/edit)

![Caption for a local clip](/videos/demo.mp4)
```

Supported: YouTube (`watch?v=`, `youtu.be`, Shorts, live, `?t=` start times), Vimeo, Google Slides and video files
(`.mp4`, `.webm`, `.ogg`, `.mov`) by URL or from `public/` (e.g. `public/videos/demo.mp4` → `/videos/demo.mp4`).
This works in posts too.

### Cross-posting setup (one time)

Add these as **repository secrets** (Settings → Secrets and variables → Actions). A platform without secrets is simply skipped.

| Platform | Secrets | How to get them |
| --- | --- | --- |
| Telegram | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Create a bot with [@BotFather](https://t.me/BotFather), add it as an admin of your channel. Chat id is `@channelname` or the numeric id. |
| Discord | `DISCORD_WEBHOOK_URL` | Server Settings → Integrations → Webhooks → New Webhook → Copy URL. |
| X | `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_SECRET` | App on [developer.x.com](https://developer.x.com) with **Read and write** permission, OAuth 1.0a keys. |

Instagram, YouTube and Patreon have no simple posting API, so each run's summary includes **copy-paste text** for them.

Re-share or retry a post: **Actions → Cross-post → Run workflow** (dry run by default). Locally:

```sh
pnpm build
pnpm crosspost --site dist hello-world          # preview only
pnpm crosspost --live hello-world               # uses .env (see .env.example)
```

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
  deploy.yml        build → GitHub Pages → cross-post new posts
  crosspost.yml     manual re-share
  ci.yml            check + build on PRs
scripts/
  crosspost/        cross-poster (one adapter per platform)
  new-post.mjs      scaffolding
  new-project.mjs
  new-presentation.mjs
src/
  content/          Markdown: posts/, presentations/, projects/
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
