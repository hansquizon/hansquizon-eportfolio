/* Shared behaviour for all pages: loader, page transitions, menu, cursor,
   scroll progress, reveals, split text, scrub text, counters, magnetic buttons,
   lightbox, copy-to-clipboard, marquees. No external libraries. */
(function () {
  'use strict';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  window.HQ = { $: $, $$: $$, RM: RM, FINE: FINE };

  /* ---------- toast ---------- */
  var toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  var toastT;
  HQ.toast = function (msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  };

  /* ---------- loader (first visit in a session only) ---------- */
  var loader = $('.loader');
  function finishLoader() {
    if (!loader) { document.body.classList.add('ready'); return; }
    loader.classList.add('done');
    document.body.classList.add('ready');
    setTimeout(function () { loader.remove(); }, 1100);
  }
  var seen = false;
  try { seen = sessionStorage.getItem('hq-seen') === '1'; sessionStorage.setItem('hq-seen', '1'); } catch (e) {}
  if (loader) {
    if (seen || RM) { loader.remove(); loader = null; document.body.classList.add('ready'); }
    else {
      var num = $('.num b', loader), bar = $('.bar i', loader), t0 = performance.now(), D = 1300;
      (function tick(now) {
        var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
        num.textContent = String(Math.round(e * 100)).padStart(3, '0');
        bar.style.transform = 'scaleX(' + e + ')';
        if (k < 1) requestAnimationFrame(tick); else setTimeout(finishLoader, 180);
      })(t0);
    }
  } else document.body.classList.add('ready');

  /* ---------- page transitions (precast panel curtain) ---------- */
  var curtain = $('.curtain');
  var cameIn = false;
  try { cameIn = sessionStorage.getItem('hq-transition') === '1'; sessionStorage.removeItem('hq-transition'); } catch (e) {}
  if (curtain && cameIn && !RM) {
    curtain.classList.add('instant');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        curtain.classList.remove('instant'); curtain.classList.add('up');
        setTimeout(function () { curtain.classList.remove('up'); }, 1000);
      });
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute('href');
    if (a.target === '_blank' || a.hasAttribute('download') || /^(mailto:|tel:|#|https?:)/i.test(href)) return;
    if (!/\.html(#.*)?$/i.test(href) && href !== './') return;
    var url = new URL(href, location.href);
    if (url.pathname === location.pathname) {
      if (url.hash) return; // same-page anchor
      e.preventDefault(); window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); closeMenu(); return;
    }
    if (!curtain || RM) return;
    e.preventDefault();
    var lbl = a.getAttribute('data-label') || (a.textContent || '').trim().split('\n')[0];
    var t = $('.lbl .disp', curtain); if (t) t.textContent = (lbl || 'Loading').slice(0, 26);
    curtain.classList.remove('up'); void curtain.offsetWidth; curtain.classList.add('down');
    try { sessionStorage.setItem('hq-transition', '1'); } catch (er) {}
    setTimeout(function () { location.href = url.href; }, 760);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && curtain) { curtain.classList.remove('down', 'instant'); } });

  /* ---------- menu ---------- */
  var menuBtn = $('.menu-btn'), menu = $('.menu');
  function openMenu() { document.body.classList.add('menu-open'); menuBtn && menuBtn.setAttribute('aria-expanded', 'true'); menu && menu.setAttribute('aria-hidden', 'false'); }
  function closeMenu() { document.body.classList.remove('menu-open'); menuBtn && menuBtn.setAttribute('aria-expanded', 'false'); menu && menu.setAttribute('aria-hidden', 'true'); }
  HQ.closeMenu = closeMenu;
  if (menuBtn) menuBtn.addEventListener('click', function () { document.body.classList.contains('menu-open') ? closeMenu() : openMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeLB(); } });

  /* ---------- top bar hide on scroll + progress tape ---------- */
  var bar = $('.topbar'), tape = $('.tape i'), lastY = 0;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (tape) tape.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    if (bar) {
      bar.classList.toggle('scrolled', y > 40);
      if (!document.body.classList.contains('menu-open')) bar.classList.toggle('hide', y > lastY && y > 400);
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- custom cursor with survey chainage readout ---------- */
  if (FINE && !RM) {
    var c = document.createElement('div'), d = document.createElement('div'), l = document.createElement('div');
    c.className = 'cur'; d.className = 'cur-dot'; l.className = 'cur-lab';
    [c, d, l].forEach(function (n) { n.setAttribute('aria-hidden', 'true'); document.body.appendChild(n); });
    document.body.classList.add('has-cursor');
    var mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function loop() {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      c.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      d.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      l.style.transform = 'translate(' + (mx + 18) + 'px,' + (my + 16) + 'px)';
      var sta = Math.round((window.scrollY + my) / 4);
      l.textContent = 'STA ' + Math.floor(sta / 1000) + '+' + String(sta % 1000).padStart(3, '0');
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('a,button,.fig,[data-cursor],input[type=range],.flip');
      c.classList.toggle('big', !!t);
    });
    document.addEventListener('mouseleave', function () { c.style.opacity = d.style.opacity = l.style.opacity = 0; });
    document.addEventListener('mouseenter', function () { c.style.opacity = d.style.opacity = l.style.opacity = 1; });
  }

  /* ---------- split headings into words ---------- */
  $$('[data-split]').forEach(function (el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = 'w';
            var i = document.createElement('span'); i.textContent = w; o.appendChild(i); frag.appendChild(o);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
      });
    };
    walk(el); el.classList.add('split');
    $$('.w>span', el).forEach(function (s, i) { s.style.transitionDelay = (i * 0.045) + 's'; });
  });

  /* ---------- scrub paragraphs (words light up with scroll) ---------- */
  var scrubs = $$('[data-scrub]');
  scrubs.forEach(function (el) {
    var walk = function (node, it) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'sw' + (it ? ' it' : ''); s.textContent = w; frag.appendChild(s);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) walk(ch, it || ch.classList.contains('it'));
      });
    };
    walk(el, false); el.classList.add('scrub');
  });
  function scrubTick() {
    scrubs.forEach(function (el) {
      var r = el.getBoundingClientRect(), words = el._w || (el._w = $$('.sw', el));
      var start = innerHeight * 0.85, end = innerHeight * 0.35;
      var k = (start - r.top) / (r.height + (start - end));
      k = Math.max(0, Math.min(1, k));
      var n = Math.round(k * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('lit', i < n);
    });
  }
  if (scrubs.length) { window.addEventListener('scroll', scrubTick, { passive: true }); window.addEventListener('resize', scrubTick); scrubTick(); }

  /* ---------- reveal on scroll ---------- */
  var io = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); en.target.dispatchEvent(new CustomEvent('reveal')); }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  HQ.observe = function (el) { io.observe(el); };
  $$('[data-reveal],[data-split],[data-count],[data-onview]').forEach(function (el) { io.observe(el); });

  /* ---------- counters ---------- */
  $$('[data-count]').forEach(function (el) {
    var go = function () {
      var t = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suf || '', t0 = performance.now();
      if (RM) { el.textContent = t.toFixed(dec) + suf; return; }
      (function f(n) {
        var k = Math.min(1, (n - t0) / 1600), v = t * (1 - Math.pow(1 - k, 4));
        el.textContent = v.toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f);
      })(t0);
    };
    el.addEventListener('reveal', go, { once: true });
  });

  /* ---------- magnetic buttons ---------- */
  if (FINE && !RM) {
    $$('.btn,.menu-btn,.circle').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = 'translate(' + x * 0.18 + 'px,' + y * 0.25 + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- marquees: duplicate content for seamless loop ---------- */
  $$('.marquee .track').forEach(function (t) { t.innerHTML += t.innerHTML; $$('.item', t).slice(t.children.length / 2).forEach(function (n) { n.setAttribute('aria-hidden', 'true'); }); });

  /* ---------- lightbox ---------- */
  var lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Enlarged figure');
  lb.innerHTML = '<button class="x" aria-label="Close">✕</button><figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(lb);
  var lastFocus;
  function openLB(img, cap) {
    lastFocus = document.activeElement;
    $('img', lb).src = img.currentSrc || img.src; $('img', lb).alt = img.alt;
    $('figcaption', lb).textContent = cap || img.alt;
    lb.classList.add('open'); $('.x', lb).focus();
  }
  function closeLB() { if (!lb.classList.contains('open')) return; lb.classList.remove('open'); if (lastFocus) lastFocus.focus(); }
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('.x')) closeLB(); });
  $$('.fig').forEach(function (f) {
    f.setAttribute('tabindex', '0'); f.setAttribute('role', 'button');
    var img = $('img', f); if (!img) return;
    f.setAttribute('aria-label', 'Enlarge figure: ' + img.alt);
    var cap = f.getAttribute('data-cap') || (f.nextElementSibling && f.nextElementSibling.classList.contains('cap') ? f.nextElementSibling.textContent : img.alt);
    f.addEventListener('click', function () { openLB(img, cap); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLB(img, cap); } });
  });

  /* ---------- copy to clipboard ---------- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      var done = function () { HQ.toast('Copied: ' + v); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(done, function () { fallback(v); done(); });
      else { fallback(v); done(); }
    });
  });
  function fallback(v) { var t = document.createElement('textarea'); t.value = v; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); }

  /* ---------- range inputs: fill track ---------- */
  HQ.fillRange = function (r) { var p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty('--p', p + '%'); };
  $$('input[type=range]').forEach(function (r) { HQ.fillRange(r); r.addEventListener('input', function () { HQ.fillRange(r); }); });

  /* ---------- smooth in-page anchors ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    var id = a.getAttribute('href');
    var t = id === '#top' ? document.body : (id.length > 1 ? document.getElementById(id.slice(1)) : null);
    if (!t) return;
    e.preventDefault(); closeMenu();
    var y = id === '#top' ? 0 : t.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
    if (t !== document.body) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });

  /* ---------- year ---------- */
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* ---------- live "now" status, based on today's date ---------- */
  HQ.projectStatus = function () {
    var d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
    var key = y * 10000 + m * 100 + day;
    if (key < 20261207) return { tag: 'Now', t: 'Final design + ordering', s: 'Drawings issued Dec 2, 2026' };
    if (key <= 20261216) return { tag: 'Now', t: 'Casting specimens', s: 'Formwork, cages and casting · Dec 7–16, 2026' };
    if (key <= 20261231) return { tag: 'Next', t: 'Shear testing', s: 'S1, S2 and S3 in the UBCO lab · January 2027' };
    if (key <= 20270131) return { tag: 'Now', t: 'Shear testing', s: 'S1, S2 and S3 in the UBCO lab · January 2027' };
    if (key <= 20270430) return { tag: 'Now', t: 'Analysis + final report', s: 'February–April 2027' };
    return { tag: 'Done', t: 'Capstone complete', s: 'ENGR 499 · 2026–27' };
  };
  $$('[data-now]').forEach(function (n) {
    var s = HQ.projectStatus();
    var a = $('[data-now-tag]', n), b = $('[data-now-t]', n), c2 = $('[data-now-s]', n);
    if (a) a.textContent = s.tag; if (b) b.textContent = s.t; if (c2) c2.textContent = s.s;
  });
})();
