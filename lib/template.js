import cfg from '../site.config.js';
import { escapeHtml as esc } from './markdown.js';

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export const fmtDate = (date, lang) =>
  lang === 'ar'
    ? `${date.getUTCDate()} ${MONTHS_AR[date.getUTCMonth()]} ${date.getUTCFullYear()}`
    : `${date.getUTCDate()} ${MONTHS_EN[date.getUTCMonth()]} ${date.getUTCFullYear()}`;

// The site itself is English only: bi() keeps the English side of any label.
export const bi = (en, ar, tag = 'span', cls = '') => {
  const c = cls ? ` class="${cls}"` : '';
  return `<${tag}${c}>${en}</${tag}>`;
};

// Inside a post, the two languages still live in the HTML side by side.
export const dual = (en, ar, tag = 'span', cls = '') => {
  const c = cls ? ` class="${cls}"` : '';
  const arText = ar && String(ar).trim() ? ar : en;
  return `<${tag}${c} data-bi="en">${en}</${tag}><${tag}${c} data-bi="ar">${arText}</${tag}>`;
};

const cats = cfg.categories;
export const catBySlug = (slug) => cats.find((c) => c.slug === slug);
export const catName = (slug, lang = 'en') => {
  const c = catBySlug(slug);
  if (!c) return slug;
  return lang === 'ar' ? c.nameAr || c.name : c.name;
};

const langSwitch = (opts = {}) => {
  const emptyAr = opts.hasAr === false;
  return `
      <div class="langsw" role="group" aria-label="Language">
        <button type="button" data-setlang="en" aria-pressed="true"><span>EN</span></button>
        <button type="button" data-setlang="ar" aria-pressed="false"${emptyAr ? ' data-empty="true" title="النسخة العربية لسه مش مكتوبة"' : ''}><span>AR</span></button>
      </div>`;
};

export function layout({
  title,
  description,
  body,
  pageClass = '',
  hasAr = true,
  canonical = '',
  ogType = 'website',
  ogImage = '',
}) {
  const fullTitle = title === cfg.title ? `${cfg.title} — ${cfg.author}` : `${title} · ${cfg.title}`;
  const isPost = pageClass.split(/\s+/).includes('is-post');
  return `<!doctype html>
<html lang="en" dir="ltr" data-post="${isPost ? '1' : '0'}" data-has-ar="${hasAr ? '1' : '0'}" data-post-lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(cfg.author)}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${cfg.url}${canonical}">
${ogImage ? `<meta property="og:image" content="${cfg.url}${ogImage}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0908">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${cfg.fonts}">
<link rel="stylesheet" href="/assets/site.css">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230a0908'/%3E%3Crect x='7' y='7' width='18' height='18' fill='%23ff2e2e'/%3E%3C/svg%3E">
<script>
(function(){
  var root = document.documentElement;
  root.classList.add('js');
  if (root.getAttribute('data-post') !== '1') return;
  try{
    var q = new URLSearchParams(location.search).get('lang');
    var saved = localStorage.getItem('liam.postlang');
    var hasAr = root.getAttribute('data-has-ar') === '1';
    var lang = (q === 'ar' || q === 'en') ? q : (saved === 'ar' ? 'ar' : 'en');
    if(!hasAr && !q) lang = 'en';
    root.setAttribute('data-post-lang', lang);
  }catch(e){}
})();
</script>
</head>
<body class="${pageClass}">
<a class="skip" href="#main"><span>Skip to content</span></a>
<div class="grain" aria-hidden="true"></div>
<div class="glow" aria-hidden="true"></div>

<header class="top">
  <div class="top-in wrap">
    <a class="mark" href="/" aria-label="${esc(cfg.title)} — home">
      <span class="mark-txt">${esc(cfg.handle)}</span><span class="mark-dot">.</span>
    </a>
    <nav class="nav" aria-label="Main">
      <a class="nav-a nav-index" href="/#index">${bi('Index', 'المقالات')}</a>
      <a class="nav-a" href="/portfolio/">${bi('Portfolio', 'أعمالي')}</a>
      <a class="nav-a" href="/about/">${bi('About', 'عنّي')}</a>
      <a class="nav-a nav-ext" href="${cfg.links[0].url}" target="_blank" rel="noopener">GitHub<i class="arr">↗</i></a>
    </nav>
  </div>
  <div class="bar" aria-hidden="true"><i id="progress"></i></div>
</header>

${body}

<footer class="foot">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <p class="foot-kicker mono">${bi('Elsewhere', 'في مكان تاني')}</p>
        <p class="foot-big">${bi("Let's talk", 'خَلّينا نتكلم')}<span class="red">.</span></p>
        <p class="foot-lead">${bi(
          'Open to work, CTF teams, and anything worth writing down twice.',
          'متاح للعمل، فرق CTF، وأي حاجة تستاهل تتكتب مرتين.',
        )}</p>
      </div>
      <ul class="foot-links">
        ${cfg.links
          .map(
            (l) =>
              `<li><a href="${l.url}" target="_blank" rel="noopener"><span>${esc(l.label)}</span><i class="arr">↗</i></a></li>`,
          )
          .join('\n        ')}
        <li><a href="mailto:${cfg.email}"><span>Email</span><i class="arr">↗</i></a></li>
      </ul>
    </div>
    <div class="foot-bot mono">
      <span>© ${new Date().getFullYear()} ${esc(cfg.author)}</span>
      <span class="dotsep"></span>
      <span>${bi('Cairo · GMT+2', 'القاهرة · GMT+2')}</span>
      <span class="dotsep"></span>
      <span>${bi('Arabic / English', 'عربي / إنجليزي')}</span>
    </div>
  </div>
</footer>

<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

function postRow(post, index) {
  const num = String(index + 1).padStart(2, '0');
  const titleEn = post.title.en || post.title.ar;
  const titleAr = post.title.ar || post.title.en;
  const sumEn = post.summary.en || post.summary.ar || '';
  const sumAr = post.summary.ar || post.summary.en || '';
  const enBadge = `<b class="lg ${post.body.en ? 'on' : 'off'}">EN</b>`;
  const arBadge = `<b class="lg ${post.body.ar ? 'on' : 'off'}">AR</b>`;
  return `
      <li class="row" data-cat="${esc(post.category)}" data-cover="${esc(post.cover || '')}">
        <a class="row-link" href="/posts/${esc(post.slug)}/">
          <span class="row-num" aria-hidden="true">${num}</span>
          <div class="row-main">
            <h3 class="row-title">
              <span>${esc(titleEn)}</span>
            </h3>
            ${sumEn ? `<p class="row-sum"><span>${esc(sumEn)}</span></p>` : ''}
            <div class="row-meta mono">
              <span>${esc(catName(post.category))}</span><i class="sep"></i>
              <span><span>${fmtDate(post.date, 'en')}</span></span>
              <i class="sep"></i>
              <span>${post.readMin.en} ${bi('min read', 'دقيقة قراءة')}</span>
              <span class="langs" aria-label="Available languages">${enBadge}${arBadge}</span>
            </div>
          </div>
          <span class="row-go" aria-hidden="true">→</span>
        </a>
      </li>`;
}

export function homePage({ posts }) {
  const total = posts.length;
  const arCount = posts.filter((p) => p.body.ar).length;
  const pinned = posts.filter((p) => p.pin);
  const ordered = [...pinned, ...posts.filter((p) => !p.pin)];

  const filters = [
    `<button type="button" class="chip is-on" data-filter="all">${bi('All', 'الكل')}<em>${total}</em></button>`,
    ...cats.map((c) => {
      const n = posts.filter((p) => p.category === c.slug).length;
      return `<button type="button" class="chip" data-filter="${c.slug}"${n ? '' : ' disabled'}>${bi(c.name, c.nameAr || c.name)}<em>${n}</em></button>`;
    }),
  ].join('\n        ');

  const body = `
<main id="main">
  <section class="hero">
    <div class="wrap">
      <p class="eyebrow reveal">
        <span class="live"></span>
        ${bi('Security research · Cairo, EG', 'بحث أمني · القاهرة، مصر')}
      </p>
      <h1 class="mega reveal">
        <span class="mega-l1">Abdelrahman</span>
        
        <span class="mega-l2"><span>Mostafa</span><span class="red">.</span></span>
      </h1>
      <div class="hero-bottom">
        <div class="hero-left reveal">
          <p class="hero-lead">${bi(cfg.tagline.en, cfg.tagline.ar)}</p>
          <div class="hero-act">
            <a class="btn btn-red" href="#index">${bi('Read the index', 'اتفرج على المقالات')}<i class="arr">→</i></a>
            <a class="btn" href="/about/">${bi('About me', 'عنّي')}</a>
          </div>
        </div>

        <aside class="dossier reveal" aria-label="Profile">
          <div class="dos-head mono"><span>${bi('// dossier', '// ملف')}</span><span class="dos-id">01</span></div>
          <dl class="dos-list">
            <div class="dos-row"><dt>${bi('Name', 'الاسم')}</dt><dd>${esc(cfg.author)} <span class="dim">/ ${esc(cfg.handle)}</span></dd></div>
            <div class="dos-row"><dt>${bi('Role', 'الدور')}</dt><dd>${bi(cfg.role.en, cfg.role.ar)}</dd></div>
            <div class="dos-row"><dt>${bi('Focus', 'المجال')}</dt><dd>${cfg.focus.join(' · ')}</dd></div>
            <div class="dos-row"><dt>${bi('Rank', 'التصنيف')}</dt><dd>TryHackMe <span class="red">Top 5%</span></dd></div>
            <div class="dos-row"><dt>${bi('Writing', 'الكتابة')}</dt><dd>${total} ${bi('posts', 'مقال')} <span class="dim">· ${arCount} ${bi('bilingual', 'بلغتين')}</span></dd></div>
            <div class="dos-row"><dt>${bi('Status', 'الحالة')}</dt><dd class="dos-open"><span class="live"></span>${bi('Open to work', 'متاح للعمل')}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  </section>

  <div class="marquee" aria-hidden="true">
    <div class="marquee-in">
      ${Array.from({ length: 2 })
        .map(
          () =>
            `<span class="mq">${cfg.focus
              .map((f) => `${f}<i class="mq-dot">◆</i>`)
              .join('')} ${bi('Arabic & English', 'عربي وإنجليزي')}<i class="mq-dot">◆</i></span>`,
        )
        .join('')}
    </div>
  </div>

  <section class="index" id="index">
    <div class="wrap">
      <div class="sec-head reveal">
        <h2 class="sec-title"><span class="sec-num mono">01</span>${bi('The index', 'فهرس المقالات')}</h2>
        <p class="sec-note mono">${bi(`${total} entries`, `${total} مقال`)}</p>
      </div>
      <div class="filters reveal">${filters}</div>
      <ol class="rows" id="rows">
        ${ordered.map((p, i) => postRow(p, i)).join('')}
      </ol>
      <p class="empty" id="empty" hidden>${bi('Nothing in this category yet.', 'مفيش حاجة في القسم ده لسه.')}</p>
    </div>
  </section>

  <section class="band">
    <div class="wrap band-in reveal">
      <p class="band-kicker mono">${bi('Articles only', 'المقالات بس')}</p>
      <p class="band-text">${bi(
        'Every article is written twice, once in Arabic and once in English, by hand. Open a post and the AR / EN switch is there.',
        'كل مقال مكتوب مرتين، مرة بالعربي ومرة بالإنجليزي، بإيدي. افتح أي مقال وهتلاقي زرار AR / EN.',
      )}</p>
    </div>
  </section>
</main>`;

  return layout({
    title: cfg.title,
    description:
      'Cybersecurity writeups, TryHackMe walkthroughs, bug bounty notes and OSINT investigations — written in Arabic and English.',
    body,
    pageClass: 'is-home',
  });
}

function tocHtml(toc, twins = true) {
  if (!toc.length) return '';
  const t = twins ? dual : bi;
  return `
        <nav class="toc" aria-label="Contents">
          <p class="toc-k mono">${t('On this page', 'في الصفحة')}</p>
          <ul>
            ${toc
              .map(
                (h) =>
                  `<li class="toc-l${h.level}"><a href="#${h.id}" data-toc="${h.id}">${esc(h.text)}</a></li>`,
              )
              .join('')}
          </ul>
        </nav>`;
}

function postPanel(post, lang, panel, showSwitch = true) {
  const t = showSwitch ? dual : bi;
  const isAr = lang === 'ar';
  const hasBody = Boolean(post.body[lang]);
  const title = post.title[lang] || post.title.en || post.title.ar;
  const cat = catName(post.category, lang);
  const dir = isAr ? 'rtl' : 'ltr';

  if (!hasBody) {
    return `
      <article class="panel panel-missing" data-panel="${lang}" dir="${dir}" lang="${lang}">
        <div class="missing-box">
          <p class="mono missing-k">${t('Arabic version', 'النسخة العربية')}</p>
          <p class="missing-t">${t('Not written yet.', 'لسه مش مكتوبة.')}</p>
          <p class="missing-p">${t(
            'This post exists in English only for now. The Arabic version will appear here the moment it is published.',
            'المقال ده بالإنجليزي بس دلوقتي. أول ما النسخة العربية تتنشر هتلاقيها هنا.',
          )}</p>
          <button type="button" class="btn" data-setlang="en">${t('Back to English', 'ارجع للإنجليزي')}</button>
        </div>
      </article>`;
  }

  return `
      <article class="panel" data-panel="${lang}" dir="${dir}" lang="${lang}">
        <header class="ph${showSwitch ? '' : ' ph-page'}">
          ${
            showSwitch
              ? `<p class="ph-eyebrow mono">
            <a href="/category/${esc(post.category)}/">${esc(cat)}</a>
            ${post.tags.length ? `<i class="sep"></i><span class="ph-tags">${post.tags.map((t) => esc(t)).join(' · ')}</span>` : ''}
          </p>`
              : ''
          }
          <h1 class="ph-title">${esc(title)}</h1>
          ${
            showSwitch
              ? `<div class="ph-meta mono">
            <span>${fmtDate(post.date, lang)}</span>
            <i class="sep"></i>
            <span>${post.readMin[lang]} ${lang === 'ar' ? 'دقيقة قراءة' : 'min read'}</span>
            <i class="sep"></i>
            <span class="ph-lang">${lang.toUpperCase()}</span>
          </div>`
              : ''
          }
        </header>
        <div class="ph-grid">
          <div class="prose">${post.html[lang]}</div>
          ${tocHtml(post.toc[lang], showSwitch)}
        </div>
        <div class="ph-foot">
          <a class="btn" href="/#index"><i class="arr">←</i>${t('All posts', 'كل المقالات')}</a>
          ${
            showSwitch
              ? `<div class="langsw langsw-inline" role="group" aria-label="Article language">
            <button type="button" data-setlang="en" aria-pressed="true">EN</button>
            <button type="button" data-setlang="ar" aria-pressed="false"${post.body.ar ? '' : ' data-empty="true"'}>AR</button>
          </div>`
              : ''
          }
        </div>
      </article>`;
}

export function postPage(post) {
  const hasAr = Boolean(post.body.ar);
  const title = post.title.en || post.title.ar;
  const desc = post.summary.en || post.summary.ar || '';

  const body = `
<main id="main" class="post">
  <div class="wrap post-wrap">
    <div class="post-top">
      <a class="crumb mono" href="/#index"><i class="arr">←</i>Index</a>
      <div class="post-lang">
        <span class="post-lang-k mono">Read in</span>
        ${langSwitch({ hasAr })}
      </div>
    </div>
    ${postPanel(post, 'en', 'en')}
    ${postPanel(post, 'ar', 'ar')}
  </div>
</main>`;

  return layout({
    title,
    description: desc,
    body,
    pageClass: 'is-post',
    hasAr,
    canonical: `/posts/${post.slug}/`,
    ogType: 'article',
    ogImage: post.cover || '',
  });
}

export function categoryIndexPage({ posts, categories }) {
  const items = categories
    .map((c) => {
      const n = posts.filter((p) => p.category === c.slug).length;
      return `
      <li class="row">
        <a class="row-link" href="/category/${c.slug}/">
          <span class="row-num" aria-hidden="true">${String(n).padStart(2, '0')}</span>
          <div class="row-main">
            <h3 class="row-title">${bi(c.name, c.nameAr || c.name)}</h3>
            <div class="row-meta mono"><span>${n} ${bi('posts', 'مقال')}</span></div>
          </div>
          <span class="row-go" aria-hidden="true">→</span>
        </a>
      </li>`;
    })
    .join('');

  return layout({
    title: 'Categories',
    description: 'All categories on the blog.',
    body: `
<main id="main">
  <div class="wrap page-head">
    <p class="eyebrow mono"><span class="live"></span>${bi('Archive', 'الأرشيف')}</p>
    <h1 class="page-title">${bi('Categories', 'الأقسام')}</h1>
  </div>
  <div class="wrap"><ol class="rows">${items}</ol></div>
</main>`,
    pageClass: 'is-page',
  });
}

export function categoryPage({ posts, category }) {
  const ordered = posts.filter((p) => p.category === category.slug);
  return layout({
    title: category.name,
    description: `Posts in ${category.name}.`,
    body: `
<main id="main">
  <div class="wrap page-head">
    <p class="eyebrow mono"><span class="live"></span>${bi('Category', 'قسم')}</p>
    <h1 class="page-title">${bi(category.name, category.nameAr || category.name)}</h1>
    <p class="sec-note mono">${ordered.length} ${bi('posts', 'مقال')}</p>
  </div>
  <div class="wrap"><ol class="rows">${ordered.map((p, i) => postRow(p, i)).join('')}</ol></div>
</main>`,
    pageClass: 'is-page',
  });
}

export function pagePage({ page }) {
  // Standalone pages belong to the site chrome: English only.
  return layout({
    title: page.title.en || page.title.ar,
    description: page.summary.en || page.summary.ar || '',
    hasAr: false,
    canonical: `/${page.slug}/`,
    body: `
<main id="main" class="page">
  <div class="wrap post-wrap">
    ${postPanel(page, 'en', 'en', false)}
  </div>
</main>`,
    pageClass: 'is-page',
  });
}

export function notFoundPage() {
  return layout({
    title: '404',
    description: 'Page not found.',
    body: `
<main id="main" class="nf">
  <div class="wrap">
    <p class="nf-code">404</p>
    <p class="nf-t mono">${bi('Signal lost', 'الصفحة مش موجودة')}</p>
    <a class="btn btn-red" href="/"><i class="arr">←</i>${bi('Back home', 'ارجع للرئيسية')}</a>
  </div>
</main>`,
    pageClass: 'is-404',
  });
}

export function portfolioPage({ photo }) {
  const p = cfg.portfolio;

  const photoBlock = photo
    ? `<img src="${photo}" alt="${esc(cfg.author)}" loading="eager">`
    : `<div class="pf-empty">
            <span class="mono">${bi('Your photo here', 'صورتك هنا')}</span>
            <span class="mono dim">assets/img/portrait.jpg</span>
          </div>`;

  const groups = p.groups
    .filter((g) => g.items && g.items.length)
    .map(
      (g, i) => `
      <section class="pf-group reveal">
        <header class="pf-ghead">
          <span class="pf-num mono">${String(i + 1).padStart(2, '0')}</span>
          <h2 class="pf-gname">${bi(esc(g.name.en), esc(g.name.ar))}</h2>
          ${g.note ? `<p class="pf-gnote">${bi(esc(g.note.en), esc(g.note.ar))}</p>` : ''}
        </header>
        <ul class="pf-items">
          ${g.items
            .map((it) => {
              const external = /^https?:/.test(it.href || '');
              return `<li class="pf-item">
            <a href="${esc(it.href || '#')}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>
              <span class="pf-item-main">
                <span class="pf-it">${bi(esc(it.title.en), esc(it.title.ar))}</span>
                ${it.detail ? `<span class="pf-id">${bi(esc(it.detail.en), esc(it.detail.ar))}</span>` : ''}
              </span>
              <span class="pf-tag mono">${bi(esc(it.tag.en), esc(it.tag.ar))}</span>
              <i class="pf-arr" aria-hidden="true">${external ? '↗' : '→'}</i>
            </a>
          </li>`;
            })
            .join('')}
        </ul>
      </section>`,
    )
    .join('');

  return layout({
    title: 'Portfolio',
    description: p.intro.en,
    canonical: '/portfolio/',
    body: `
<main id="main" class="pf">
  <section class="wrap pf-hero">
    <div class="pf-hero-main">
      <p class="eyebrow mono reveal"><span class="live"></span>${bi(esc(p.kicker.en), esc(p.kicker.ar))}</p>
      <h1 class="pf-name reveal">
        <span>Abdelrahman</span>
        <span class="pf-name-2"><span>Mostafa</span><span class="red">.</span></span>
      </h1>
      <p class="pf-intro reveal">${bi(esc(p.intro.en), esc(p.intro.ar))}</p>
      <div class="pf-links reveal">
        <a class="btn btn-red" href="mailto:${cfg.email}">${bi('Work with me', 'اشتغل معايا')}<i class="arr">→</i></a>
        <a class="btn" href="${cfg.links[0].url}" target="_blank" rel="noopener">GitHub<i class="arr">↗</i></a>
        <a class="btn" href="${cfg.links[1].url}" target="_blank" rel="noopener">TryHackMe<i class="arr">↗</i></a>
      </div>
    </div>
    <figure class="pf-photo reveal">
      <div class="pf-frame">${photoBlock}</div>
      <figcaption class="mono">
        <span class="pf-cap-dot"></span>${bi(esc(p.caption.en), esc(p.caption.ar))}
      </figcaption>
    </figure>
  </section>

  <section class="wrap pf-work">
    <div class="sec-head reveal">
      <h2 class="sec-title"><span class="sec-num mono">01</span>${bi('Selected work', 'شغل مختار')}</h2>
      <p class="sec-note mono">${p.groups.filter((g) => g.items && g.items.length).length} ${bi('groups', 'أقسام')}</p>
    </div>
    ${groups}
  </section>

  <section class="wrap pf-cta reveal">
    <p class="pf-cta-k mono">${bi('Open to work', 'متاح للعمل')}</p>
    <p class="pf-cta-t">${bi(
      'Penetration testing, bug bounty and SOC work — or a CTF team that needs one more.',
      'اختبار اختراق، صيد ثغرات، وشغل SOC — أو فريق CTF محتاج واحد كمان.',
    )}</p>
    <a class="btn btn-red" href="mailto:${cfg.email}">${cfg.email}<i class="arr">→</i></a>
  </section>
</main>`,
    pageClass: 'is-portfolio',
  });
}
