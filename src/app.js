/* LIAM — site behaviour: language switch, reading progress, filters, previews. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ------------------------------------------------ */

  function paintLang(lang) {
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    root.setAttribute('data-lang', lang);

    document.querySelectorAll('[data-setlang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-setlang') === lang ? 'true' : 'false');
    });

    if (window.location.pathname.indexOf('/posts/') === 0) {
      try {
        var url = new URL(window.location.href);
        if (lang === 'ar') url.searchParams.set('lang', 'ar');
        else url.searchParams.delete('lang');
        window.history.replaceState({}, '', url);
      } catch (e) {}
    }
  }

  function setLang(lang) {
    try {
      localStorage.setItem('liam.lang', lang);
    } catch (e) {}
    paintLang(lang);
    hidePeek();
  }

  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-setlang]');
    if (btn) {
      event.preventDefault();
      setLang(btn.getAttribute('data-setlang'));
    }
  });

  paintLang(root.getAttribute('data-lang') === 'ar' ? 'ar' : 'en');

  /* ---------- reading progress ---------------------------------------- */

  var bar = document.getElementById('progress');
  function onScroll() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.width = (pct * 100).toFixed(2) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- red glow follows the pointer ---------------------------- */

  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    var raf = null;
    window.addEventListener(
      'pointermove',
      function (event) {
        if (raf) return;
        raf = window.requestAnimationFrame(function () {
          root.style.setProperty('--mx', event.clientX + 'px');
          root.style.setProperty('--my', event.clientY + 'px');
          raf = null;
        });
      },
      { passive: true },
    );
  }

  /* ---------- reveal on scroll ---------------------------------------- */

  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) {
        el.classList.add('in');
      });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
      );
      reveals.forEach(function (el) {
        io.observe(el);
      });
    }
  }

  /* ---------- category filter ----------------------------------------- */

  var chips = document.querySelectorAll('[data-filter]');
  var rows = document.querySelectorAll('#rows .row');
  var empty = document.getElementById('empty');

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var want = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        c.classList.toggle('is-on', c === chip);
      });
      var shown = 0;
      rows.forEach(function (row) {
        var match = want === 'all' || row.getAttribute('data-cat') === want;
        row.hidden = !match;
        if (match) shown += 1;
      });
      if (empty) empty.hidden = shown !== 0;
      hidePeek();
    });
  });

  /* ---------- hover preview on the index ------------------------------ */

  var peek = document.getElementById('peek');
  var peekImg = peek ? peek.querySelector('img') : null;
  var peekTimer = null;

  function hidePeek() {
    if (peek) peek.classList.remove('on');
  }

  function placePeek(x, y) {
    if (!peek) return;
    var w = 330;
    var h = 248;
    var left = x + 28;
    var top = y - h / 2;
    if (left + w > window.innerWidth - 16) left = x - w - 28;
    top = Math.max(16, Math.min(top, window.innerHeight - h - 16));
    peek.style.left = left + 'px';
    peek.style.top = top + 'px';
  }

  if (false && peek && window.matchMedia('(pointer: fine)').matches && !reduce) {
    document.querySelectorAll('#rows .row').forEach(function (row) {
      var cover = row.getAttribute('data-cover');
      if (!cover) return;
      row.addEventListener('mouseenter', function (event) {
        window.clearTimeout(peekTimer);
        peekTimer = window.setTimeout(function () {
          peekImg.src = cover;
          placePeek(event.clientX, event.clientY);
          peek.classList.add('on');
        }, 130);
      });
      row.addEventListener('mousemove', function (event) {
        if (peek.classList.contains('on')) placePeek(event.clientX, event.clientY);
      });
      row.addEventListener('mouseleave', hidePeek);
    });
  }

  /* ---------- table of contents --------------------------------------- */

  var tocLinks = document.querySelectorAll('[data-toc]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (link) {
      map[link.getAttribute('data-toc')] = link;
    });
    var heads = Array.prototype.slice.call(document.querySelectorAll('.prose h2, .prose h3'));
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          tocLinks.forEach(function (l) {
            l.classList.remove('is-on');
          });
          var link = map[entry.target.id];
          if (link) link.classList.add('is-on');
        });
      },
      { rootMargin: '-88px 0px -70% 0px' },
    );
    heads.forEach(function (h) {
      spy.observe(h);
    });
  }
})();
