# drunktrader.dev

My portfolio and blog. Built with [Astro](https://astro.build), plain CSS and a few small scripts. Hosted on GitHub Pages.

## Write a post

Add one Markdown file to `src/content/posts/`. The file name becomes the URL.

```md
---
title: Why my router hates me
date: 2026-12-24
description: Optional. Shown in the list and in link previews.
tags: [Networking]
---

Write here.
```

Only `title` and `date` are required. `draft: true` hides a post from the live site, and `image: ./picture.png` sets its link preview. Push to `main` to publish. The post list, the page and the Atom feed update themselves.

## Change everything else

- `src/site.ts` holds the links, experience, project list, the projects shown under AI agents, and which GitHub accounts or repositories to leave out of Open source.
- `src/pages/index.astro` holds the home page text and the five featured projects.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site at `localhost:4321`, with drafts |
| `npm run sync` | Fetches pull requests, the activity graph, repositories and project logos. Uses `GITHUB_TOKEN`, or your `gh` login |
| `npm run build` | Checks types and builds into `dist/` |

The deploy workflow runs `sync` and `build` on every push to `main` and about every half hour. GitHub often starts scheduled runs late, and turns them off after 60 days without activity in this repository. A push, or Run workflow on the Actions page, updates the site at once.
