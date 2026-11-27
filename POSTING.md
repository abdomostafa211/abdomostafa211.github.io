# How to publish a new post

Everything on this site is a Markdown file in the `_posts/` folder. When you
push a new file there, GitHub rebuilds the site and the post goes live in
about a minute. No other step is needed.

## The filename decides the URL

`_posts/YYYY-MM-DD-your-title-here.md`

Example: `2026-12-01-blue-team-lab-1.md`

Lowercase, words separated by hyphens. The date in the filename is the
publication date.

## The front matter decides everything else

Every post starts with this block:

```yaml
---
layout: post
title: "Blue Team Lab 1"
date: 2026-12-01 10:00:00 +0200
categories: [Lab Solutions, DFIR]
tags: [btlo, splunk]
---
```

- **categories**: the FIRST one must be exactly `Lab Solutions`, `Writeups`
  or `Articles` — that is what the three cards on the home page count and
  link to. Add a second, narrower category after it if you like
  (`OSINT`, `Web`, `DFIR`, `TryHackMe`...).
- **tags**: lowercase, space-separated. They power the Tags page.
- Optional extras:
  - `pin: true` pins the post to the top of the home page.
  - `image:` block adds a cover image to the home page card:

    ```yaml
    image:
      path: /assets/img/blue-team-lab-1/cover.png
      alt: Lab dashboard screenshot
    ```

## Images

Put a post's images in `assets/img/<post-name>/` and embed them with:

```md
![what the image shows](/assets/img/<post-name>/screenshot.png)
```

## Two ways to publish

**From your computer (fastest):**

```bash
tools/new-post.sh "Blue Team Lab 1" "Lab Solutions" "btlo splunk"
# edit the file it creates in _posts/, then:
git add -A && git commit -m "new post" && git push
```

**From the GitHub website (no terminal):**

1. Open the repo → `_posts` folder → **Add file → Create new file**.
2. Name it `YYYY-MM-DD-your-title.md`.
3. Copy the skeleton from `_templates/post-template.md`, fill it in, write
   the post below it.
4. **Commit changes**. Done.

## Preview before it goes live (optional)

If you have Ruby installed: `bundle exec jekyll serve` and open
<http://localhost:4000>. Or just open a pull request and merge it when the
Actions build turns green.
