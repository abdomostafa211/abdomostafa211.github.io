# abdomostafa211.github.io

Personal security blog — red and black editorial theme, every post in Arabic and English.
Static HTML, built by one Node script, deployed by GitHub Actions to GitHub Pages.

## Run it locally

```bash
node build.js          # writes _site/
node tools/serve.js    # preview at http://localhost:4000
```

No `npm install`. `build.js` uses only the Node standard library, plus the copy of
`marked` that lives in `lib/`.

## Write a post

```bash
tools/new-post.sh my-post-slug
```

That copies `templates/post-template.md` into `posts/`. Open the file and write both
versions inside it, then push. Full guide (in Arabic): [POSTING.md](POSTING.md).

## Portfolio page

`/portfolio/` is generated from the `portfolio` block in `site.config.js` — groups and
items are plain data, so adding a lab or a project is one object in that list.

The photo is a single file: **`assets/img/portrait.jpg`**. Replace it with your own
(jpg, png or webp, keep the name `portrait`) and rebuild. If no `portrait.*` file
exists, the page shows a framed placeholder instead of a broken image, so the build
never fails on a missing photo. The image is rendered grayscale with a red gradient
so any photo fits the palette; hover brings the colour back.

## Layout

```
posts/            one Markdown file per post, both languages inside
pages/            standalone pages (about, …)
templates/        the post skeleton
assets/img/       images; a post's images live in assets/img/<post-slug>/
src/styles.css    the whole design
src/app.js        language switch, filters, reading progress
lib/              front-matter reader, Markdown renderer, vendored marked
build.js          generates _site/
tools/            new-post.sh, local preview server
```

## Deploy

Push to `main`. `.github/workflows/pages-deploy.yml` runs `node build.js` and publishes
`_site/`. Nothing else to configure; the repository already has Pages set to
"GitHub Actions" as its source.

## URLs

| Page | URL |
| --- | --- |
| Home | `/` |
| Post | `/posts/<slug>/` |
| Post in Arabic | `/posts/<slug>/?lang=ar` |
| Category | `/category/<category>/` |
| Portfolio | `/portfolio/` |
| About | `/about/` |
