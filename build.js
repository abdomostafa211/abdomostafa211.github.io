// Build the site into _site/. Plain Node, no dependencies, no network.
//   node build.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import cfg from './site.config.js';
import { splitFrontMatter } from './lib/frontmatter.js';
import { splitLanguages, renderMarkdown, readingTime } from './lib/markdown.js';
import {
  homePage,
  postPage,
  categoryPage,
  categoryIndexPage,
  pagePage,
  portfolioPage,
  notFoundPage,
  catBySlug,
} from './lib/template.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, '_site');

const warn = [];
const write = (rel, content) => {
  const file = path.join(out, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};
const copy = (from, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true });
};

const read = (p) => fs.readFileSync(p, 'utf8');

// ---------------------------------------------------------------------------
// Posts
// ---------------------------------------------------------------------------
function loadPost(file) {
  const name = path.basename(file, '.md');
  const m = /^(\d{4})-(\d{2})-(\d{2})-(.+)$/.exec(name);
  if (!m) {
    warn.push(`skipped ${name}.md — the filename must start with YYYY-MM-DD-`);
    return null;
  }
  const [, y, mo, d, slug] = m;
  const { data, body } = splitFrontMatter(read(file));
  const sections = splitLanguages(body);

  const html = {};
  const toc = {};
  const readMin = {};
  for (const lang of ['en', 'ar']) {
    if (!sections[lang]) {
      html[lang] = '';
      toc[lang] = [];
      readMin[lang] = 0;
      continue;
    }
    const rendered = renderMarkdown(sections[lang]);
    html[lang] = rendered.html;
    toc[lang] = rendered.toc;
    readMin[lang] = readingTime(sections[lang], lang);
  }

  const categoryRaw = String(data.category || 'Articles');
  const category = catBySlug(categoryRaw.toLowerCase().replace(/\s+/g, '-'))
    ? categoryRaw.toLowerCase().replace(/\s+/g, '-')
    : 'articles';

  if (!html.en && !html.ar) warn.push(`${name}.md has no content in either language`);

  return {
    slug,
    date: new Date(`${y}-${mo}-${d}T00:00:00Z`),
    category,
    tags: Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : [],
    title: { en: data.title || slug, ar: data.title_ar || '' },
    summary: { en: data.summary || '', ar: data.summary_ar || '' },
    cover: data.cover || '',
    pin: data.pin === true,
    body: sections,
    html,
    toc,
    readMin,
  };
}

function loadPage(file) {
  const slug = path.basename(file, '.md');
  const { data, body } = splitFrontMatter(read(file));
  const sections = splitLanguages(body);
  const html = {};
  const toc = {};
  const readMin = {};
  for (const lang of ['en', 'ar']) {
    if (!sections[lang]) {
      html[lang] = '';
      toc[lang] = [];
      readMin[lang] = 0;
      continue;
    }
    const rendered = renderMarkdown(sections[lang]);
    html[lang] = rendered.html;
    toc[lang] = rendered.toc;
    readMin[lang] = readingTime(sections[lang], lang);
  }
  return {
    slug,
    category: data.category || 'articles',
    tags: [],
    date: data.date ? new Date(`${data.date}T00:00:00Z`) : new Date(),
    title: { en: data.title || slug, ar: data.title_ar || '' },
    summary: { en: data.summary || '', ar: data.summary_ar || '' },
    body: sections,
    html,
    toc,
    readMin,
  };
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const posts = fs
  .readdirSync(path.join(root, 'posts'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => loadPost(path.join(root, 'posts', f)))
  .filter(Boolean)
  .sort((a, b) => b.date - a.date);

if (!posts.length) warn.push('no posts found in posts/');

// Home
write('index.html', homePage({ posts }));

// Posts
for (const post of posts) {
  write(path.join('posts', post.slug, 'index.html'), postPage(post));
}

// Categories
write('categories/index.html', categoryIndexPage({ posts, categories: cfg.categories }));
for (const category of cfg.categories) {
  write(path.join('category', category.slug, 'index.html'), categoryPage({ posts, category }));
}

// Standalone pages (about, ...)
for (const file of fs.readdirSync(path.join(root, 'pages')).filter((f) => f.endsWith('.md'))) {
  const page = loadPage(path.join(root, 'pages', file));
  write(path.join(page.slug, 'index.html'), pagePage({ page }));
}

// Portfolio — the photo is one file; swap assets/img/portrait.* and rebuild.
function findPortrait() {
  const base = path.join(root, 'assets', 'img', 'portrait');
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp', '.avif']) {
    if (fs.existsSync(base + ext)) return `/assets/img/portrait${ext}`;
  }
  return null;
}
const portrait = findPortrait();
write('portfolio/index.html', portfolioPage({ photo: portrait }));

// 404
write('404.html', notFoundPage());

// Assets
copy(path.join(root, 'assets', 'img'), path.join(out, 'assets', 'img'));
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
fs.copyFileSync(path.join(root, 'src', 'styles.css'), path.join(out, 'assets', 'site.css'));
fs.copyFileSync(path.join(root, 'src', 'app.js'), path.join(out, 'assets', 'app.js'));
fs.copyFileSync(path.join(root, '.nojekyll'), path.join(out, '.nojekyll'));

// Sitemap + robots
const urls = [
  '/',
  '/categories/',
  '/portfolio/',
  ...cfg.categories.map((c) => `/category/${c.slug}/`),
  ...fs.readdirSync(path.join(root, 'pages')).filter((f) => f.endsWith('.md')).map((f) => `/${path.basename(f, '.md')}/`),
  ...posts.map((p) => `/posts/${p.slug}/`),
];
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${cfg.url}${u}</loc></url>`).join('\n')}
</urlset>
`,
);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${cfg.url}/sitemap.xml\n`);

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const fileCount = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => {
    const p = path.join(dir, e.name);
    return n + (e.isDirectory() ? fileCount(p) : 1);
  }, 0);

console.log(`built ${fileCount(out)} files into _site/`);
console.log(`  · portfolio photo: ${portrait || 'placeholder (no assets/img/portrait.*)'}`);
console.log(
  posts
    .map(
      (p) =>
        `  · ${p.slug}  [${p.body.en ? 'EN' : '--'}/${p.body.ar ? 'AR' : '--'}]  ${p.category}  ${p.readMin.en || p.readMin.ar} min`,
    )
    .join('\n'),
);
if (warn.length) {
  console.log('\nnotes:');
  for (const w of warn) console.log(`  ! ${w}`);
}
