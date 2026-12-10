/* Reflection page interactions */
(function () {
  'use strict';
  var $ = HQ.$, $$ = HQ.$$, RM = HQ.RM;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- topographic contour hero ---------- */
  var cv = $('#topo'), hero = $('.rhero');
  if (cv) {
    var ctx = cv.getContext('2d'), dpr = Math.min(1.5, window.devicePixelRatio || 1), W, H, cell = 16, mouse = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 }, vis = true, elev = $('#elev');
    var hills = [[.72, .38, .24, 1], [.88, .78, .18, .7], [.35, .2, .2, .55], [.55, .7, .3, .45], [.12, .65, .16, .4]];
    function size() { W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener('resize', size);
    function f(x, y, t) {
      var nx = x / W, ny = y / H, v = 0;
      for (var i = 0; i < hills.length; i++) { var h = hills[i], dx = nx - h[0] - Math.sin(t * .00009 + i) * .02, dy = (ny - h[1]) * H / W; v += h[3] * Math.exp(-(dx * dx + dy * dy) / (h[2] * h[2])); }
      v += .06 * Math.sin(nx * 9 + t * .0002) * Math.cos(ny * 7 - t * .00015);
      var mx = x - mouse.x, my = y - mouse.y; v += .55 * Math.exp(-(mx * mx + my * my) / (2 * 140 * 140));
      return v;
    }
    var grid = [], cols, rows;
    function draw(t) {
      cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
      for (var j = 0; j < rows; j++) { grid[j] = grid[j] || []; for (var i = 0; i < cols; i++) grid[j][i] = f(i * cell, j * cell, t); }
      ctx.clearRect(0, 0, W, H);
      var levels = 28;
      for (var L = 1; L < levels; L++) {
        var th = L * 0.06, major = L % 5 === 0;
        ctx.beginPath();
        for (var j2 = 0; j2 < rows - 1; j2++) for (var i2 = 0; i2 < cols - 1; i2++) {
          var a = grid[j2][i2], b = grid[j2][i2 + 1], c = grid[j2 + 1][i2 + 1], d = grid[j2 + 1][i2];
          var idx = (a > th ? 8 : 0) | (b > th ? 4 : 0) | (c > th ? 2 : 0) | (d > th ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          var x = i2 * cell, y = j2 * cell;
          var T = [x + cell * (th - a) / (b - a), y], R = [x + cell, y + cell * (th - b) / (c - b)], B = [x + cell * (th - d) / (c - d), y + cell], Lf = [x, y + cell * (th - a) / (d - a)];
          var segs = { 1: [Lf, B], 2: [B, R], 3: [Lf, R], 4: [T, R], 5: [Lf, T, B, R], 6: [T, B], 7: [Lf, T], 8: [Lf, T], 9: [T, B], 10: [Lf, B, T, R], 11: [T, R], 12: [Lf, R], 13: [B, R], 14: [Lf, B] }[idx];
          for (var s = 0; s < segs.length; s += 2) { ctx.moveTo(segs[s][0], segs[s][1]); ctx.lineTo(segs[s + 1][0], segs[s + 1][1]); }
        }
        ctx.strokeStyle = major ? 'rgba(198,244,50,.42)' : 'rgba(198,244,50,' + (0.07 + L * 0.006).toFixed(3) + ')';
        ctx.lineWidth = major ? 1.3 : .8; ctx.stroke();
      }
    }
    hero.addEventListener('mousemove', function (e) { var r = hero.getBoundingClientRect(); mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; });
    hero.addEventListener('mouseleave', function () { mouse.tx = -1e4; mouse.ty = -1e4; });
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    var last = 0;
    (function loop(t) {
      if (vis && t - last > 33) {
        last = t;
        if (mouse.tx < -1e3) { mouse.x = mouse.tx; mouse.y = mouse.ty; } else { if (mouse.x < -1e3) { mouse.x = mouse.tx; mouse.y = mouse.ty; } mouse.x += (mouse.tx - mouse.x) * .15; mouse.y += (mouse.ty - mouse.y) * .15; }
        draw(RM ? 0 : t);
        if (elev && mouse.x > -1e3) elev.textContent = 'EL. ' + String(Math.round(f(mouse.x, mouse.y, t) * 600)).padStart(3, '0') + ' m';
      }
      if (!RM) requestAnimationFrame(loop);
    })(0);
    if (RM) draw(0);
  }

  /* ---------- word count / reading time ---------- */
  var words = $$('.rtext').map(function (p) { return p.textContent.trim().split(/\s+/).length; }).reduce(function (a, b) { return a + b; }, 0);
  if ($('#wc')) { $('#wc').textContent = words + ' words'; $('#rt').textContent = Math.max(1, Math.round(words / 200)) + ' min read'; }

  /* ---------- chapter nav: progress rings ---------- */
  var chaps = $$('.chap'), navs = $$('.chap-nav a');
  var tbar = $('.topbar');
  function onCh() {
    var hid = tbar.classList.contains('hide') || window.scrollY < 10;
    document.documentElement.style.setProperty('--tocTop', hid ? '0px' : tbar.offsetHeight + 'px');
    var mid = innerHeight * 0.5, cur = 0;
    chaps.forEach(function (c, i) {
      var r = c.getBoundingClientRect(), k = clamp((mid - r.top) / r.height, 0, 1);
      var ring = $('circle.p', navs[i]); if (ring) ring.style.strokeDashoffset = 94.25 * (1 - k);
      if (r.top < mid) cur = i;
    });
    chaps.forEach(function (c, i) { c.classList.toggle('on', i === cur); });
    navs.forEach(function (a, i) { var on = i === cur; if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); var nav = a.parentNode; if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' }); } });
  }
  window.addEventListener('scroll', onCh, { passive: true }); onCh();

  /* ---------- the design loop ---------- */
  var ls = $('#loopSvg');
  if (ls) {
    var SC = {
      keys: [['Design', 'The team cuts the joint from three keys to two to stay within the actuator\'s capacity'], ['Quantities', 'The material takeoff changes to match'], ['Lead times', 'What I order, and when, changes with it'], ['Lab bookings', 'Casting still has to fit the lab\'s schedule before Dec 16'], ['Back to design', 'Those constraints shape the next iteration']],
      s1: [['Design', 'The team reuses an existing grout-only specimen as the control (S1)'], ['Quantities', 'Only S2 and S3 need to be cast, so less concrete'], ['Lead times', 'Less to order before the Dec 16 casting deadline'], ['Lab bookings', 'Less schedule risk in the lab'], ['Back to design', 'Those constraints shape the next iteration']],
      line: [['What I expected', 'A straight line from problem to solution'], ['What happened', 'Every iteration came back to me as a change in quantities, lead times or lab bookings'], ['The lesson', 'Constraints, schedule and constructability shape a design as much as calculations do']]
    };
    var cur = 'keys', N = [[210, 54, 'DESIGN'], [356, 190, 'QUANTITIES'], [210, 326, 'LEAD TIMES'], [64, 190, 'LAB BOOKINGS']];
    function drawLoop(mode) {
      var h = '<defs><marker id="la" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#C6F432"/></marker></defs>';
      if (mode === 'line') {
        h += '<line x1="40" y1="190" x2="370" y2="190" stroke="#3A4552" stroke-width="3" stroke-dasharray="8 8"/><circle cx="40" cy="190" r="10" fill="#9AA4AF"/><circle cx="380" cy="190" r="10" fill="#9AA4AF"/>' +
          '<text x="40" y="226" fill="#9AA4AF" font-family="JetBrains Mono, monospace" font-size="11" text-anchor="middle">PROBLEM</text><text x="380" y="226" fill="#9AA4AF" font-family="JetBrains Mono, monospace" font-size="11" text-anchor="end">SOLUTION</text>' +
          '<text x="210" y="150" fill="#FF5A4E" font-family="Inter, sans-serif" font-weight="700" font-size="20" text-anchor="middle" id="xMark" opacity="0">✕ Not how it went</text>' +
          '<circle id="pulse" r="8" fill="#C6F432" cx="40" cy="190"/>';
      } else {
        h += '<circle cx="210" cy="190" r="136" fill="none" stroke="#242D38" stroke-width="26"/>';
        h += '<circle id="loopArc" cx="210" cy="190" r="136" fill="none" stroke="#C6F432" stroke-width="3" stroke-dasharray="854.5" stroke-dashoffset="854.5" transform="rotate(-90 210 190)" stroke-linecap="round"/>';
        N.forEach(function (n, i) { h += '<g class="ln" data-i="' + i + '"><rect x="' + (n[0] - 58) + '" y="' + (n[1] - 18) + '" width="116" height="36" rx="18" fill="#141A21" stroke="#33404E" stroke-width="1.5"/><text x="' + n[0] + '" y="' + (n[1] + 4) + '" fill="#EEEAE2" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1" text-anchor="middle">' + n[2] + '</text></g>'; });
        h += '<text x="210" y="184" fill="#9AA4AF" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="1.5" text-anchor="middle">EVERY ITERATION</text><text x="210" y="204" fill="#C6F432" font-family="Instrument Serif, serif" font-style="italic" font-size="22" text-anchor="middle">reached me</text>';
        h += '<circle id="pulse" r="8" fill="#C6F432" cx="210" cy="54" style="filter:drop-shadow(0 0 8px #C6F432)"/>';
      }
      ls.innerHTML = h;
      $('#lSteps').innerHTML = SC[mode].map(function (s, i) { return '<li class="' + (mode === 'line' && i === 0 ? 'bad' : '') + '"><span class="mono">' + s[0] + '</span>' + s[1] + '</li>'; }).join('');
    }
    var running = false;
    function run() {
      if (running) return; running = true;
      var items = $$('#lSteps li'), n = items.length, D = RM ? 1 : 4200, t0 = performance.now(), pulse = $('#pulse', ls), arc = $('#loopArc', ls);
      items.forEach(function (li) { li.classList.remove('on'); });
      (function f(t) {
        var k = Math.min(1, (t - t0) / D);
        if (cur === 'line') { pulse.setAttribute('cx', 40 + 340 * Math.min(1, k * 1.6)); if (k > .62) $('#xMark', ls).setAttribute('opacity', 1); }
        else {
          var ang = -Math.PI / 2 + k * Math.PI * 2; pulse.setAttribute('cx', 210 + Math.cos(ang) * 136); pulse.setAttribute('cy', 190 + Math.sin(ang) * 136);
          arc.setAttribute('stroke-dashoffset', 854.5 * (1 - k));
          $$('.ln', ls).forEach(function (g, i) { var on = k >= i / 4 - .001; $('rect', g).setAttribute('stroke', on ? '#C6F432' : '#33404E'); });
        }
        items.forEach(function (li, i) { if (k >= i / (n - (cur === 'line' ? 0.6 : 1)) - .001) li.classList.add('on'); });
        if (k < 1) requestAnimationFrame(f); else { running = false; items.forEach(function (li) { li.classList.add('on'); }); }
      })(t0);
    }
    $$('[data-lp]').forEach(function (b) { b.addEventListener('click', function () { if (running) return; cur = b.dataset.lp; $$('[data-lp]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); drawLoop(cur); run(); }); });
    $('#loopGo').addEventListener('click', function () { if (!running) { drawLoop(cur); run(); } });
    drawLoop(cur);
    var lo = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { lo.disconnect(); run(); } }, { threshold: .6 }); lo.observe(ls);
  }

  /* ---------- team hub ---------- */
  var hs = $('#hubSvg');
  if (hs) {
    var nodes = [[90, 70, 'Precast supplier'], [470, 70, 'UBCO lab techs'], [280, 262, 'Design team']], C = [280, 140];
    var HAB = [['One shared takeoff and drawing set', 'Organized'], ['Confirm before it affects another party', 'Double-checked'], ['Fast, consistent updates', 'Consistent']];
    var on = [false, false, false];
    function drawHub() {
      var n = on.filter(Boolean).length, h = '';
      nodes.forEach(function (p, i) {
        h += '<line x1="' + C[0] + '" y1="' + C[1] + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="' + (n ? '#C6F432' : '#33404E') + '" stroke-width="' + (1.5 + n) + '" stroke-dasharray="6 8" class="' + (n && !RM ? 'flowl' : '') + '" style="animation-duration:' + (2.2 - n * .5) + 's"/>';
      });
      on.forEach(function (o, hI) {
        if (!o) return;
        nodes.forEach(function (p, i) { var path = 'M' + C[0] + ' ' + C[1] + ' L' + p[0] + ' ' + p[1]; h += '<circle r="5" fill="#C6F432"><animateMotion dur="' + (1.6 + hI * .35) + 's" repeatCount="indefinite" path="' + path + '" begin="' + (i * .25 + hI * .2) + 's"/></circle>'; });
      });
      nodes.forEach(function (p) { h += '<g><rect x="' + (p[0] - 78) + '" y="' + (p[1] - 22) + '" width="156" height="44" rx="12" fill="#141A21" stroke="' + (n === 3 ? '#C6F432' : '#33404E') + '" stroke-width="1.5"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" fill="#EEEAE2" font-family="Inter, sans-serif" font-weight="600" font-size="13.5" text-anchor="middle">' + p[2] + '</text></g>'; });
      h += '<circle cx="' + C[0] + '" cy="' + C[1] + '" r="40" fill="#FF7A1A"/><text x="' + C[0] + '" y="' + (C[1] + 5) + '" fill="#160A00" font-family="Inter, sans-serif" font-weight="700" font-size="15" text-anchor="middle">Hans</text>';
      var lab = on.map(function (o, i) { return o ? HAB[i][0] : null; }).filter(Boolean);
      lab.forEach(function (t, i) { h += '<text x="' + C[0] + '" y="' + (C[1] + 64 + i * 16) + '" fill="#C6F432" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing=".5" text-anchor="middle">' + t.toUpperCase() + '</text>'; });
      hs.innerHTML = '<style>.flowl{animation:fl 1.6s linear infinite}@keyframes fl{to{stroke-dashoffset:-28}}</style>' + h;
      $('#aBar').style.width = (n / 3 * 100) + '%';
      $('#aVal').textContent = n === 0 ? 'Pick a habit' : n === 3 ? 'Moving together ✓' : n + ' of 3 habits';
    }
    $$('[data-h]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.h; on[i] = !on[i]; b.setAttribute('aria-pressed', on[i]); drawHub(); if (on.every(Boolean)) HQ.toast('Supplier, lab and design team moving in the same direction'); }); });
    drawHub();
  }

  /* ---------- strength bars ---------- */
  $$('.sb').forEach(function (b) {
    var s = $('span', b); s.setAttribute('data-v', b.dataset.w + '%');
    b.setAttribute('data-onview', ''); HQ.observe(b);
    b.addEventListener('reveal', function () { $('.t i', b).style.width = b.dataset.w + '%'; });
  });
  var ghost = $('#gGhost');
  $$('[data-g]').forEach(function (b) {
    b.addEventListener('click', function () {
      var was = b.getAttribute('aria-pressed') === 'true';
      $$('[data-g]').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      if (!was) { b.setAttribute('aria-pressed', 'true'); ghost.style.width = b.dataset.g + '%'; } else ghost.style.width = '0';
    });
  });
})();
