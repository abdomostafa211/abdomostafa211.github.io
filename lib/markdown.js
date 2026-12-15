import { marked } from './marked.esm.js';

marked.setOptions({ gfm: true, breaks: false });

export const escapeHtml = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]*>/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80) || 'section';

// Split one post file into its language sections.
//   <!-- EN --> ... <!-- AR --> ...
// Either section may be missing; a missing section means "not written yet".
export function splitLanguages(body) {
  const marker = /^\s*<!--\s*(EN|AR)\s*-->\s*$/gim;
  const hits = [...body.matchAll(marker)];
  const sections = { en: '', ar: '' };

  if (!hits.length) {
    // No markers at all: treat everything as English.
    sections.en = body;
    return sections;
  }

  hits.forEach((hit, index) => {
    const start = hit.index + hit[0].length;
    const end = index + 1 < hits.length ? hits[index + 1].index : body.length;
    const key = hit[1].toLowerCase();
    const chunk = body.slice(start, end).trim();
    sections[key] = sections[key] ? `${sections[key]}\n\n${chunk}` : chunk;
  });

  return sections;
}

// Render markdown to HTML and pull out the headings for a table of contents.
export function renderMarkdown(source) {
  const raw = marked.parse(source || '');
  const used = new Set();
  const toc = [];

  let html = raw.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g, (match, level, attrs, inner) => {
    let id = slugify(inner);
    let n = 2;
    while (used.has(id)) {
      id = `${slugify(inner)}-${n}`;
      n += 1;
    }
    used.add(id);
    const text = inner
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .trim();
    toc.push({ level: Number(level), id, text });
    const cleanAttrs = attrs.replace(/\sid="[^"]*"/, '');
    return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
  });

  // External links open in a new tab.
  html = html.replace(/<a href="(https?:\/\/[^"]+)"/g, (m, url) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer"`,
  );

  // Images: lazy loading, and a figure wrapper so they get breathing room.
  html = html.replace(/<p><img([^>]*)><\/p>/g, (m, attrs) => {
    const withLazy = /\bloading=/.test(attrs) ? attrs : `${attrs} loading="lazy"`;
    return `<figure class="fig"><img${withLazy}></figure>`;
  });
  html = html.replace(/<img(?![^>]*\bloading=)/g, '<img loading="lazy"');

  // Tables get a scroll container so they never break the layout.
  html = html.replace(/<table>([\s\S]*?)<\/table>/g, (m) => `<div class="table-wrap">${m}</div>`);

  return { html, toc };
}

export function readingTime(source, lang) {
  const words = (source || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const perMinute = lang === 'ar' ? 180 : 220;
  return Math.max(1, Math.round(words / perMinute));
}
