# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal site/blog for drunktrader.dev, built with [Zola](https://www.getzola.org/) (static site generator, Tera templates). The theme is an adapted zola-bearblog, vendored directly into `templates/` and `static/styles/main.css`. There is no separate theme directory. There are no tests. `zola check` is the closest thing to a lint step.

## Commands

- `zola serve`: local dev server with live reload. `make preview` runs `zola serve --drafts`.
- `zola build`: builds into `public/`, which is gitignored.
- `zola check`: validates the site, including internal and external links.
- `make update-projects`: regenerates `content/projects/data.toml` from the GitHub API. It writes to a temp file first, then moves it into place.
- `make build`: runs `update-projects`, then `zola build`. This needs network access.
- `bin/til <slug>`: scaffolds `content/tils/<slug>.md` with TIL frontmatter. It's a bash script.
- `uv run scripts/generate_og_images.py`: generates 1200x630 OG images into `static/images/og/<slug>.png` for posts that don't set a custom image. It uses inline uv script metadata (Pillow) and caches content hashes in `.og_cache.json`.
- Avoid `make push`. It runs `git add .`, commits with a generic message, and pushes to main.

## Architecture

- **Deployment**: every push to `main` triggers `.github/workflows/deploy.yml`. It runs `fetch_all_github_projects.py > content/projects/data.toml`, then `zola build`, and publishes `public/` to GitHub Pages. This means the committed `data.toml` is overwritten in CI on every build. `CNAME` and `static/CNAME` hold the custom domain.
- **`deploy/`** (Caddy + docker-compose) is a leftover from the upstream template. It references a different domain and is not used by the live deployment.
- **Projects page**: `templates/projects.html` reads `content/projects/data.toml` via `load_data` and splits entries into a Featured grid and an All Projects grid, using each entry's `visible` and `featured` flags. Those flags come from the `project_settings` dict at the top of `scripts/fetch_all_github_projects.py`. To show, hide, or feature a repo, edit that dict, not `data.toml`. The script only uses the public, unauthenticated GitHub API. On Windows, if urllib hits an SSL error it falls back to `curl.exe`.
- **Content sections**: `posts/`, `tils/`, and `travel/` are sections rendered by `section.html` and `page.html`. Standalone pages like `resume.md` and `contact.md` set `template = "..."` in their frontmatter. The nav menu is `[[extra.main_menu]]` in `config.toml`. Commented-out entries there (Services, Talks, Travel) are pages that are intentionally hidden.
- **Taxonomies**: `tags` and `travel_tags` are defined in `config.toml` and rendered by `taxonomy_list.html` and `taxonomy_single.html`.
- **OG/Twitter meta**: `templates/og.html` is included from `base.html`. For pages, it uses `page.extra.og_preview_img` if set. Otherwise it falls back to `images/og/<page.slug>.png`, which is the output of `generate_og_images.py`. The custom image must go under `[extra]` (singular). `content/posts/tailscale_in_home_server.md` currently uses `[extras]`, so its custom image is ignored.
- **Shortcodes** in `templates/shortcodes/`: `admonition`, `img_caption`, `youtube`.
- **Styling**: everything is in the single file `static/styles/main.css`. `compile_sass = false`. The dark/light toggle and the Feather icons are handled by inline JS in `base.html`. Umami analytics is loaded from `base.html`.

## Content conventions

Post and TIL frontmatter is TOML (`+++`). The fields used are `title`, `date`, `type` (`"post"`/`"til"`), `description`, `in_search_index`, and `[taxonomies] tags = [...]`. Use `[extra]` for `og_preview_img`.
