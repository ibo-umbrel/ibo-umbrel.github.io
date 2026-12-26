---
name: publish-post
description: Write a new post for the site and get it ready to publish.
argument-hint: "[title or topic]"
disable-model-invocation: true
---

# Publish a post

Topic: $ARGUMENTS

1. If the topic is missing, or facts are needed that aren't in the repo or the conversation, ask. Never invent features, versions or links.
2. Scaffold it as a draft: `pnpm new:post "Title" --draft`.
3. Read two or three recent files in `src/content/posts/` and match their voice: plain, casual, mostly lowercase.
4. Fill in the frontmatter:
   - `description`: one or two sentences, never empty.
   - `tags`: reuse tags from other posts where they fit.
   - `projects`: ids of the projects it talks about. Remove the commented example line.
5. Images go in `src/assets/images/` as `.webp`. A video link on its own line becomes a player.
6. Show the user the full text and wait for their OK. Then set `draft: false`.
7. Run `pnpm check` and `pnpm build`, and confirm `dist/posts/<id>/index.html` exists.
8. Stop there. Commit or push only when asked: a push to `main` puts the post on the live site.
