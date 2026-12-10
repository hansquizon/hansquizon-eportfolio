/* Capstone page interactions */
(function () {
  'use strict';
  var $ = HQ.$, $$ = HQ.$$, RM = HQ.RM, FINE = HQ.FINE;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tween(d, fn, done) { if (RM) { fn(1); done && done(); return; } var t0 = performance.now(); (function f(n) { var k = Math.min(1, (n - t0) / d); fn(ease(k)); if (k < 1) requestAnimationFrame(f); else done && done(); })(t0); }

  // palette
  var BP = '#5CC8FF', RD = '#FF5A4E', OR = '#FF7A1A', LI = '#C6F432', GN = '#3DDC97', PN = '#1C232C', PS = '#3A4552', GT = 'rgba(92,200,255,.28)', MU = '#9AA4AF', TX = '#EEEAE2';
  var M = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#EEEAE2"/></marker></defs>';
  function L(x, y, t, c, a, s, w, fam) { return '<text x="' + x + '" y="' + y + '" font-size="' + (s || 12) + '" font-weight="' + (w || 500) + '" fill="' + (c || TX) + '" text-anchor="' + (a || 'middle') + '" font-family="' + (fam || 'Inter, sans-serif') + '">' + t + '</text>'; }
  function LM(x, y, t, c, a, s) { return L(x, y, t, c || MU, a, s || 10.5, 500, 'JetBrains Mono, monospace'); }
  function hexp(cx, cy, w, h) { var t = w * .23; return [cx - w / 2 + t, cy - h, cx + w / 2 - t, cy - h, cx + w / 2, cy, cx + w / 2 - t, cy + h, cx - w / 2 + t, cy + h, cx - w / 2, cy].join(' '); }

  /* ---------- audience toggle ---------- */
  var aud = 'all'; try { aud = localStorage.getItem('hq-aud') || 'all'; } catch (e) {}
  function setAud(a) {
    aud = a; document.body.classList.remove('aud-plain', 'aud-eng'); if (a !== 'all') document.body.classList.add('aud-' + a);
    $$('[data-aud]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.aud === a ? 'true' : 'false'); });
    try { localStorage.setItem('hq-aud', a); } catch (e) {}
  }
  $$('[data-aud]').forEach(function (b) { b.addEventListener('click', function () { setAud(b.dataset.aud); HQ.toast(b.dataset.aud === 'all' ? 'Showing everything' : b.dataset.aud === 'plain' ? 'Plain-language mode' : 'Engineer mode'); }); });
  setAud(aud);

  /* =========================================================
     HERO JOINT (true scale: 1 unit = 1 mm)
     ========================================================= */
  var hj = $('#heroJoint');
  if (hj) {
    var X0 = 50, JT = 270, JB = 290; // grout bed top / bottom (20 mm)
    function recess(cx, up) { // trapezoid recess outline: w 150 at joint, flat 34.5 at depth 100
      var y0 = up ? JT : JB, y1 = up ? JT - 100 : JB + 100;
      return [cx - 75, y0, cx - 17.25, y1, cx + 17.25, y1, cx + 75, y0].join(' ');
    }
    function key(cx) { return [cx - 75, JT, cx - 17.25, JT - 100, cx + 17.25, JT - 100, cx + 75, JT, cx + 75, JB, cx + 17.25, JB + 100, cx - 17.25, JB + 100, cx - 75, JB].join(' '); }
    var k1 = X0 + 250, k2 = X0 + 850, d1 = X0 + 400, d2 = X0 + 700;
    var brk = function (y, up) { // break line
      var s = 'M' + (X0 - 10) + ' ' + y; for (var x = X0; x <= X0 + 1100; x += 50) s += ' L' + x + ' ' + (y + ((x / 50) % 2 ? -6 : 6) * (up ? 1 : -1)); return s + ' L' + (X0 + 1110) + ' ' + y;
    };
    hj.innerHTML = M + '<defs><pattern id="hatchC" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#262E38" stroke-width="2"/></pattern>' +
      '<clipPath id="cpU"><path d="' + brk(70, true) + ' L' + (X0 + 1110) + ' ' + JT + ' L' + (X0 - 10) + ' ' + JT + 'Z"/></clipPath><clipPath id="cpL"><path d="' + brk(490, false) + ' L' + (X0 + 1110) + ' ' + JB + ' L' + (X0 - 10) + ' ' + JB + 'Z"/></clipPath></defs>' +
      // upper panel
      '<g id="gU" class="hjg"><g clip-path="url(#cpU)"><polygon points="' + X0 + ',40 ' + (X0 + 1100) + ',40 ' + (X0 + 1100) + ',' + JT + ' ' + (k2 + 75) + ',' + JT + ' ' + (k2 + 17.25) + ',' + (JT - 100) + ' ' + (k2 - 17.25) + ',' + (JT - 100) + ' ' + (k2 - 75) + ',' + JT + ' ' + (k1 + 75) + ',' + JT + ' ' + (k1 + 17.25) + ',' + (JT - 100) + ' ' + (k1 - 17.25) + ',' + (JT - 100) + ' ' + (k1 - 75) + ',' + JT + ' ' + X0 + ',' + JT + '" fill="' + PN + '" stroke="' + PS + '" stroke-width="2"/>' +
      '<rect x="' + X0 + '" y="40" width="1100" height="230" fill="url(#hatchC)" opacity=".5" style="pointer-events:none"/></g>' +
      '<path d="' + brk(70, true) + '" fill="none" stroke="' + PS + '" stroke-width="2"/>' + LM(X0 + 16, 104, 'UPPER PANEL · 1100 × 945 × 140 MM · 30 MPA', MU, 'start') + '</g>' +
      // lower panel
      '<g id="gL" class="hjg"><g clip-path="url(#cpL)"><polygon points="' + X0 + ',' + JB + ' ' + (k1 - 75) + ',' + JB + ' ' + (k1 - 17.25) + ',' + (JB + 100) + ' ' + (k1 + 17.25) + ',' + (JB + 100) + ' ' + (k1 + 75) + ',' + JB + ' ' + (k2 - 75) + ',' + JB + ' ' + (k2 - 17.25) + ',' + (JB + 100) + ' ' + (k2 + 17.25) + ',' + (JB + 100) + ' ' + (k2 + 75) + ',' + JB + ' ' + (X0 + 1100) + ',' + JB + ' ' + (X0 + 1100) + ',520 ' + X0 + ',520" fill="' + PN + '" stroke="' + PS + '" stroke-width="2"/>' +
      '<rect x="' + X0 + '" y="290" width="1100" height="230" fill="url(#hatchC)" opacity=".5" style="pointer-events:none"/></g>' +
      '<path d="' + brk(490, false) + '" fill="none" stroke="' + PS + '" stroke-width="2"/>' + LM(X0 + 16, 470, 'LOWER PANEL', MU, 'start') + '</g>' +
      // grout bed + keys
      '<g id="gG" class="hjg"><rect id="bed" x="' + X0 + '" y="' + JT + '" width="1100" height="20" fill="' + GT + '"/>' +
      '<polygon class="hk" points="' + key(k1) + '" fill="' + GT + '" stroke="' + BP + '" stroke-width="2.5"/><polygon class="hk" points="' + key(k2) + '" fill="' + GT + '" stroke="' + BP + '" stroke-width="2.5"/>' +
      '<g id="cracks" opacity="0" stroke="' + RD + '" stroke-width="2.5" fill="none"><path d="M' + (k1 - 50) + ' ' + (JT - 20) + ' L' + (k1 - 14) + ' ' + (JT + 4) + ' L' + (k1 + 10) + ' ' + (JT - 8) + ' L' + (k1 + 52) + ' ' + (JB + 22) + '"/><path d="M' + (k2 - 50) + ' ' + (JT - 20) + ' L' + (k2 - 14) + ' ' + (JT + 4) + ' L' + (k2 + 10) + ' ' + (JT - 8) + ' L' + (k2 + 52) + ' ' + (JB + 22) + '"/></g></g>' +
      // dowels
      '<g id="gD" class="hjg">' + [d1, d2].map(function (x) { return '<rect x="' + (x - 20) + '" y="76" width="40" height="408" fill="rgba(92,200,255,.12)" stroke="' + BP + '" stroke-width="1" stroke-dasharray="4 4"/><path class="dw" d="M' + x + ' 82 L' + x + ' 478" stroke="' + RD + '" stroke-width="16" stroke-linecap="round" fill="none"/>'; }).join('') + '</g>' +
      // arrows + labels
      '<g id="gA" class="hjg"><line class="va" x1="1140" y1="22" x2="760" y2="22" stroke="' + TX + '" stroke-width="3" marker-end="url(#ah)"/>' + L(1160, 28, 'V', TX, 'start', 22, 700) +
      '<line class="va" x1="60" y1="540" x2="440" y2="540" stroke="' + TX + '" stroke-width="3" marker-end="url(#ah)"/>' + L(40, 546, 'V', TX, 'end', 22, 700) + '</g>' +
      '<g id="gT" class="hjg">' +
      '<path d="M' + (k1 - 75) + ' ' + (JT - 128) + ' L' + (k1 + 75) + ' ' + (JT - 128) + '" stroke="' + OR + '" stroke-width="1.5"/>' + LM(k1, JT - 136, '150', OR) +
      '<path d="M' + (k1 - 100) + ' ' + JT + ' L' + (k1 - 100) + ' ' + (JT - 100) + '" stroke="' + OR + '" stroke-width="1.5"/>' + LM(k1 - 108, JT - 46, '100', OR, 'end') +
      LM(k1 + 64, JT - 78, '60°', OR, 'start') +
      LM(k2, JB + 128, 'GROUTED HEXAGONAL KEY', BP) + LM((d1 + d2) / 2, 66, 'TWO 15M DOWELS · Ø40 GROUTED DUCTS', RD) +
      LM(X0 + 1100, JB - 26, '≈20 MM GROUT BED', MU, 'end') + '</g>';

    var G = { U: $('#gU', hj), L: $('#gL', hj), G: $('#gG', hj), D: $('#gD', hj), A: $('#gA', hj), T: $('#gT', hj) };
    Object.keys(G).forEach(function (k) { G[k].style.transition = RM ? 'none' : 'transform 1s cubic-bezier(.7,0,.2,1), opacity .8s'; });
    // assembly intro
    if (!RM) {
      G.U.style.transform = 'translateY(-220px)'; G.U.style.opacity = 0;
      G.L.style.transform = 'translateY(160px)'; G.L.style.opacity = 0;
      G.G.style.opacity = 0; G.D.style.transform = 'translateY(-520px)'; G.D.style.opacity = 0; G.A.style.opacity = 0; G.T.style.opacity = 0;
      var go = function () {
        setTimeout(function () { G.L.style.transform = ''; G.L.style.opacity = 1; }, 100);
        setTimeout(function () { G.U.style.transform = ''; G.U.style.opacity = 1; }, 450);
        setTimeout(function () { G.G.style.opacity = 1; }, 1200);
        setTimeout(function () { G.D.style.transform = ''; G.D.style.opacity = 1; }, 1500);
        setTimeout(function () { G.A.style.opacity = 1; G.T.style.opacity = 1; }, 2300);
      };
      document.body.classList.contains('ready') ? go() : setTimeout(go, 700);
    }
    var exploded = false, eb = $('#explodeBtn');
    eb.addEventListener('click', function () {
      exploded = !exploded; eb.setAttribute('aria-pressed', exploded);
      eb.textContent = exploded ? '↕ Assemble the joint' : '↕ Explode the joint';
      G.U.style.transform = exploded ? 'translateY(-90px)' : ''; G.L.style.transform = exploded ? 'translateY(90px)' : '';
      G.D.style.transform = exploded ? 'translate(0,-40px)' : ''; G.T.style.opacity = exploded ? 0 : 1; G.A.style.opacity = exploded ? 0 : 1;
      hj.setAttribute('viewBox', exploded ? '0 -100 1200 760' : '0 0 1200 560');
    });
    var shearing = false;
    $('#shearBtn').addEventListener('click', function () {
      if (shearing || exploded) return; shearing = true;
      var cr = $('#cracks', hj), dws = $$('.dw', hj);
      tween(900, function (k) {
        G.U.style.transition = 'none'; G.U.style.transform = 'translateX(' + (-14 * k) + 'px)';
        dws.forEach(function (d, i) { var x = (i ? d2 : d1); d.setAttribute('d', 'M' + (x - 14 * k) + ' 82 Q' + (x - 7 * k) + ' 280 ' + x + ' 478'); });
        cr.setAttribute('opacity', clamp((k - .35) * 2, 0, 1));
      }, function () {
        HQ.toast('Keys cracked · dowels still carrying load');
        setTimeout(function () {
          tween(700, function (k) {
            G.U.style.transform = 'translateX(' + (-14 * (1 - k)) + 'px)';
            dws.forEach(function (d, i) { var x = (i ? d2 : d1); d.setAttribute('d', 'M' + (x - 14 * (1 - k)) + ' 82 Q' + (x - 7 * (1 - k)) + ' 280 ' + x + ' 478'); });
            cr.setAttribute('opacity', 1 - k);
          }, function () { G.U.style.transition = 'transform 1s cubic-bezier(.7,0,.2,1), opacity .8s'; shearing = false; });
        }, 1400);
      });
    });
    // subtle 3D tilt
    var stage = $('#jointStage');
    if (FINE && !RM) {
      stage.addEventListener('mousemove', function (e) { var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; hj.style.transform = 'rotateX(' + (-y * 8) + 'deg) rotateY(' + (x * 10) + 'deg)'; });
      stage.addEventListener('mouseleave', function () { hj.style.transform = ''; });
    }
  }

  /* ---------- sticky TOC: track section + sit under the top bar ---------- */
  var toc = $('.ctoc'), bar = $('.topbar');
  if (toc) {
    var links = $$('a', toc), secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    function onToc() {
      var hidden = bar.classList.contains('hide') || window.scrollY < 10;
      document.documentElement.style.setProperty('--tocTop', hidden ? '0px' : bar.offsetHeight + 'px');
      var mid = innerHeight * 0.35, cur = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < mid) cur = i; });
      links.forEach(function (a, i) { var on = i === cur; if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); if (on) toc.scrollTo({ left: a.offsetLeft - 40, behavior: 'smooth' }); } });
    }
    window.addEventListener('scroll', onToc, { passive: true }); onToc();
  }

  /* ---------- targets ---------- */
  var tgs = $$('.target'), tmsg = $('#targetMsg');
  tgs.forEach(function (t) {
    t.addEventListener('click', function () {
      t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      var n = tgs.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; }).length;
      if (n === 3) { tmsg.classList.add('done'); tmsg.innerHTML = 'No existing detail combined all three. <b style="color:var(--lime)">That became our target.</b>'; }
      else { tmsg.classList.remove('done'); tmsg.innerHTML = 'No existing detail combined all three. <span class="muted">' + (3 - n) + ' to go: tick all three to set our target.</span>'; }
    });
  });

  /* =========================================================
     EVOLUTION: six stages
     ========================================================= */
  var JNT = '<rect x="30" y="40" width="340" height="85" fill="' + PN + '" stroke="' + PS + '"/><rect x="30" y="135" width="340" height="85" fill="' + PN + '" stroke="' + PS + '"/><rect x="30" y="125" width="340" height="10" fill="' + GT + '"/>';
  function DW(x) { return '<line x1="' + x + '" y1="70" x2="' + x + '" y2="190" stroke="' + RD + '" stroke-width="5" stroke-linecap="round"/>'; }
  function SV(i) { return '<svg viewBox="0 0 400 260">' + M + i + '</svg>'; }
  var S = [
    { d: 'Oct 9', t: 'Frame it', k: 'bp', kt: 'Concept', h: 'Three scopes, one client decision', p: 'We pitched a focused test of one key (A), a comparison of several geometries (B), or a design guide with one prototype (C).', dec: '<b>Decision:</b> combine A and C. Test one practical detail and link the results to transparent equations. B was dropped because Term 2 lab access is too limited.',
      f: function () { return SV(['A · Focused', 'B · Compare', 'C · Guide'].map(function (s, j) { return '<rect x="' + (20 + j * 126) + '" y="40" width="110" height="170" rx="12" fill="' + (j == 1 ? '#151A20' : '#132029') + '" stroke="' + (j == 1 ? '#2C3540' : BP) + '" stroke-width="2" ' + (j == 1 ? 'stroke-dasharray="5 4"' : '') + '/>' + L(75 + j * 126, 64, s, j == 1 ? '#5B6672' : TX, 'middle', 12, 600); }).join('') + '<polygon points="' + hexp(75, 130, 44, 26) + '" fill="' + GT + '" stroke="' + BP + '" stroke-width="2"/>' + [167, 201, 235].map(function (x) { return '<polygon points="' + hexp(x, 130, 28, 16) + '" fill="none" stroke="#3A4552"/>'; }).join('') + '<rect x="292" y="100" width="66" height="60" rx="5" fill="none" stroke="' + BP + '"/><line x1="302" y1="115" x2="348" y2="115" stroke="' + BP + '" stroke-width="4"/><line x1="302" y1="130" x2="338" y2="130" stroke="' + BP + '" stroke-width="4"/><line x1="302" y1="145" x2="344" y2="145" stroke="' + BP + '" stroke-width="4"/>' + L(201, 185, '✕ too much', RD) + L(201, 199, 'lab time', RD) + '<path d="M75 222 Q200 252 325 222" fill="none" stroke="' + GN + '" stroke-width="2.5" stroke-dasharray="5 4"/>' + L(200, 252, 'A + C selected', GN, 'middle', 12, 600)); } },
    { d: 'Oct 22–29', t: 'Constraints', k: 'or', kt: 'Constraints', h: 'The lab sets the rules', p: 'The actuator delivers 200–300 kN with no axial (clamping) load. The panel size is fixed, and every new panel must be cast by December 16.', dec: '<b>Consequence:</b> friction can\'t help, so the joint must resist shear through interlock, and the keys must fail before the panels do.',
      f: function () { return SV(JNT + '<line x1="300" y1="70" x2="215" y2="70" stroke="' + TX + '" stroke-width="2.5" marker-end="url(#ah)"/><line x1="100" y1="190" x2="185" y2="190" stroke="' + TX + '" stroke-width="2.5" marker-end="url(#ah)"/>' + L(200, 28, '✕  no axial load', RD, 'middle', 13, 600) + '<rect x="236" y="228" width="150" height="26" rx="13" fill="' + BP + '"/>' + L(311, 245, 'Actuator ≤ 200 kN', '#06121C', 'middle', 12, 700) + '<rect x="20" y="228" width="150" height="26" rx="13" fill="rgba(255,90,78,.18)"/>' + L(95, 245, 'Cast by Dec 16', RD, 'middle', 12, 600)); } },
    { d: 'Oct 30', t: 'Client input', k: 'bp', kt: 'Iteration', h: 'Four setups become three specimens', p: 'The client suggested a hexagonal key and Form Saver couplers, and warned us not to overdesign. If the specimen is too strong, the key never shows how it fails.', dec: '<b>Decision:</b> make casting and testing three specimens the priority, with the equation secondary. Design for a ductile key failure.',
      f: function () { return SV('<g opacity=".4">' + [0, 1, 2, 3].map(function (j) { return '<rect x="' + (18 + j * 44) + '" y="60" width="36" height="140" fill="' + PN + '" stroke="' + PS + '"/><rect x="' + (18 + j * 44) + '" y="126" width="36" height="8" fill="' + GT + '"/>'; }).join('') + '</g>' + L(97, 225, '4 setups', MU) + '<path d="M196 130 L226 130" stroke="' + BP + '" stroke-width="3" marker-end="url(#ah)"/><rect x="240" y="40" width="140" height="85" fill="' + PN + '" stroke="' + PS + '"/><rect x="240" y="135" width="140" height="85" fill="' + PN + '" stroke="' + PS + '"/><rect x="240" y="125" width="140" height="10" fill="' + GT + '"/><polygon points="' + hexp(305, 130, 56, 32) + '" fill="' + GT + '" stroke="' + BP + '" stroke-width="2"/><line x1="358" y1="70" x2="358" y2="190" stroke="' + RD + '" stroke-width="5"/>' + L(310, 240, 'hex key + dowels')); } },
    { d: 'Nov 2–15', t: 'Sketch & calc', k: 'or', kt: 'Low-fidelity', h: 'Three keys was too strong', p: 'Hand sketches of every failure mode, then rough capacity calcs. The first concept with three small keys reached about 171 kN in the upper-bound case, above our 160 kN limit.', dec: '<b>Decision:</b> drop to two keys. A test that can\'t reach failure tells us nothing.',
      f: function () { return SV('<line x1="40" y1="215" x2="380" y2="215" stroke="#3A4552"/><line x1="40" y1="47" x2="380" y2="47" stroke="' + RD + '" stroke-width="2" stroke-dasharray="6 4"/>' + L(378, 41, '160 kN limit', RD, 'end') + '<rect x="90" y="35" width="80" height="180" rx="4" fill="rgba(255,90,78,.3)" stroke="' + RD + '"/>' + L(130, 28, '171 kN ✕', RD, 'middle', 12, 700) + L(130, 235, '3 keys (upper bound)') + '<rect x="240" y="97" width="80" height="118" rx="4" fill="' + GT + '" stroke="' + BP + '"/>' + L(280, 90, '≈112 kN ✓', GN, 'middle', 12, 700) + L(280, 235, '2 keys + dowels')); } },
    { d: 'Nov 15–19', t: 'Rev A', k: 'bp', kt: 'Iteration', h: 'Rev A: buildable drawings', p: 'The first full drawing set used two small hexagonal keys (46 × 20 mm) with 60° sides for easy form release. Two 15M dowels sit in ducts and are grouted after the panels are placed, so nothing sticks out during lifting.', dec: '<b>Milestone:</b> the Rev A drawing set (S-001 to S-201) was issued Nov 19 for pricing and client review.',
      f: function () { return SV(JNT + '<polygon points="' + hexp(125, 130, 46, 18) + '" fill="' + GT + '" stroke="' + BP + '" stroke-width="2"/><polygon points="' + hexp(275, 130, 46, 18) + '" fill="' + GT + '" stroke="' + BP + '" stroke-width="2"/>' + DW(190) + DW(210) + L(200, 30, '15M dowels in grouted ducts', RD) + L(125, 210, '46 mm keys', MU)); } },
    { d: 'Nov 26–Dec 2', t: 'Finalize', k: 'lime', kt: 'Final', h: 'Bigger keys, fewer new specimens', p: 'After design review, the keys grew to 150 × 100 mm. An existing grout-only specimen with the same geometry became our control (S1), so we only need to cast S2 and S3. That means less concrete and less schedule risk.', dec: '<b>Next:</b> with materials ordered, we plan to build formwork and cages, cast by Dec 16, and test in January.',
      f: function () { return SV([['S1', 'control', 0], ['S2', 'keys + dowels', 1], ['S3', 'keys only', 2]].map(function (a) { var n = a[0], s = a[1], j = a[2], x = 22 + j * 128; return '<rect x="' + x + '" y="40" width="100" height="78" fill="' + PN + '" stroke="' + PS + '"/><rect x="' + x + '" y="126" width="100" height="78" fill="' + PN + '" stroke="' + PS + '"/><rect x="' + x + '" y="118" width="100" height="8" fill="' + GT + '"/>' + (j ? '<polygon points="' + hexp(x + 27, 122, 28, 16) + '" fill="' + GT + '" stroke="' + BP + '"/><polygon points="' + hexp(x + 73, 122, 28, 16) + '" fill="' + GT + '" stroke="' + BP + '"/>' : '') + (j == 1 ? '<line x1="' + (x + 47) + '" y1="80" x2="' + (x + 47) + '" y2="165" stroke="' + RD + '" stroke-width="3.5"/><line x1="' + (x + 53) + '" y1="80" x2="' + (x + 53) + '" y2="165" stroke="' + RD + '" stroke-width="3.5"/>' : '') + L(x + 50, 224, n + ' · ' + s) + L(x + 50, 246, j ? 'cast new' : 'reused', j ? BP : GN, 'middle', 11); }).join('')); } }
  ];
  var rail = $('#evRail'), steps = $('#evSteps'), evFig = $('#evFig'), evBar = $('#evBar'), evCur = -1;
  if (rail) {
    S.forEach(function (s, j) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
      b.innerHTML = '<div class="d">' + (j + 1) + ' · ' + s.d + '</div><div class="t">' + s.t + '</div>';
      b.addEventListener('click', function () { var st = steps.children[j]; var y = st.getBoundingClientRect().top + scrollY - innerHeight * 0.3; scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }); evSet(j); });
      rail.appendChild(b);
      var a = document.createElement('article'); a.className = 'evstep';
      a.innerHTML = '<div class="sfig">' + s.f() + '</div><div class="num">0' + (j + 1) + '</div><span class="mono muted" style="display:block;margin-top:10px">' + s.d + ', 2026</span><span class="tag ' + s.k + '">' + s.kt + '</span><h3>' + s.h + '</h3><p>' + s.p + '</p><div class="dec">' + s.dec + '</div>';
      steps.appendChild(a);
    });
    function evSet(j) {
      if (j === evCur) return; evCur = j;
      $$('button', rail).forEach(function (b, i) { b.setAttribute('aria-selected', i === j ? 'true' : 'false'); });
      $$('.evstep', steps).forEach(function (a, i) { a.classList.toggle('on', i === j); });
      evFig.innerHTML = '<div class="fade">' + S[j].f() + '<div style="display:flex;justify-content:space-between;margin-top:8px"><span class="mono" style="color:var(--or)">Stage ' + (j + 1) + ' / 6</span><span class="mono muted">' + S[j].d + '</span></div></div>';
      evBar.style.width = ((j + 1) / S.length * 100) + '%';
    }
    function onEv() {
      var best = 0, bd = 1e9, mid = innerHeight * 0.45;
      $$('.evstep', steps).forEach(function (a, i) { var r = a.getBoundingClientRect(), d = Math.abs(r.top + Math.min(r.height, 300) / 2 - mid); if (d < bd) { bd = d; best = i; } });
      evSet(best);
    }
    window.addEventListener('scroll', onEv, { passive: true }); evSet(0); onEv();
  }

  /* =========================================================
     KEY LAB
     ========================================================= */
  var ks = $('#keySvg');
  if (ks) {
    var kw = $('#kw'), kd = $('#kd'), kt = $('#kt');
    var PRE = { revA: [46, 20, 60], final: [150, 100, 60] };
    var areaA = (46 + (46 - 40 / Math.tan(Math.PI / 3))) / 2 * 20;
    function kdraw(fromPreset) {
      var w = +kw.value, d = +kd.value, th = +kt.value, b = w - 2 * d / Math.tan(th * Math.PI / 180);
      $('#kwo').textContent = w + ' mm'; $('#kdo').textContent = d + ' mm'; $('#kto').textContent = th + '°';
      [kw, kd, kt].forEach(HQ.fillRange);
      var ok = b > 0.5, bb = Math.max(0, b);
      $('#kb').textContent = ok ? b.toFixed(1) + ' mm' : '—';
      var area = ok ? (w + b) / 2 * d : 0;
      $('#ka').textContent = ok ? (area / 1000).toFixed(2) : '—';
      $('#kr').textContent = ok ? '×' + (area / areaA).toFixed(1) : '—';
      var warn = $('#kWarn'), match = '';
      if (w === 46 && d === 20 && th === 60) match = 'Matches Rev A (Nov 19): 46 × 20 mm, flat 22.9 mm.';
      if (w === 150 && d === 100 && th === 60) match = 'Matches the final drawing (Dec 2): 150 × 100 mm, flat 34.5 mm.';
      warn.className = 'kwarn' + (ok ? '' : ' bad');
      warn.textContent = ok ? (match || 'Custom geometry. Not a design value.') : 'The sloped sides meet before full depth, so this is not a valid hexagonal recess. Reduce d or increase θ.';
      if (!fromPreset) $$('[data-kp]').forEach(function (p) { var v = PRE[p.dataset.kp], on = v ? (v[0] === w && v[1] === d && v[2] === th) : !(match); p.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      // drawing at fixed scale (1.25 px / mm): true comparison between presets
      var s = 1.25, cx = 320, jt = 210 - 10 * s, jb = 210 + 10 * s, hw = w / 2 * s, hb = bb / 2 * s, dd = d * s;
      var dEff = ok ? dd : (w / 2) * Math.tan(th * Math.PI / 180) * s; // where sides meet
      var topY = jt - (ok ? dd : dEff), botY = jb + (ok ? dd : dEff);
      var up = (cx - hw) + ',' + jt + ' ' + (cx - hb) + ',' + topY + ' ' + (cx + hb) + ',' + topY + ' ' + (cx + hw) + ',' + jt;
      var dn = (cx - hw) + ',' + jb + ' ' + (cx - hb) + ',' + botY + ' ' + (cx + hb) + ',' + botY + ' ' + (cx + hw) + ',' + jb;
      var col = ok ? BP : RD, fill = ok ? GT : 'rgba(255,90,78,.2)';
      var ax = cx + hw, ar = 34, a0 = Math.PI, a1 = Math.PI + th * Math.PI / 180; // angle arc at the right corner, between joint line and side
      var arc = 'M' + (ax - ar) + ' ' + jt + ' A' + ar + ' ' + ar + ' 0 0 1 ' + (ax - ar * Math.cos(th * Math.PI / 180)).toFixed(1) + ' ' + (jt - ar * Math.sin(th * Math.PI / 180)).toFixed(1);
      ks.innerHTML = M +
        '<rect x="0" y="0" width="640" height="' + jt + '" fill="' + PN + '"/><rect x="0" y="' + jb + '" width="640" height="' + (420 - jb) + '" fill="' + PN + '"/>' +
        '<rect x="0" y="' + jt + '" width="640" height="' + (jb - jt) + '" fill="' + GT + '"/>' +
        '<polygon points="' + up + '" fill="' + fill + '" stroke="' + col + '" stroke-width="2.5"/><polygon points="' + dn + '" fill="' + fill + '" stroke="' + col + '" stroke-width="2.5"/>' +
        '<line x1="0" y1="' + jt + '" x2="' + (cx - hw) + '" y2="' + jt + '" stroke="' + PS + '" stroke-width="2"/><line x1="' + (cx + hw) + '" y1="' + jt + '" x2="640" y2="' + jt + '" stroke="' + PS + '" stroke-width="2"/>' +
        '<line x1="0" y1="' + jb + '" x2="' + (cx - hw) + '" y2="' + jb + '" stroke="' + PS + '" stroke-width="2"/><line x1="' + (cx + hw) + '" y1="' + jb + '" x2="640" y2="' + jb + '" stroke="' + PS + '" stroke-width="2"/>' +
        // dims
        '<line x1="' + (cx - hw) + '" y1="' + (jb + 6) + '" x2="' + (cx - hw) + '" y2="' + Math.min(404, botY + 30) + '" stroke="' + OR + '" stroke-width="1"/><line x1="' + (cx + hw) + '" y1="' + (jb + 6) + '" x2="' + (cx + hw) + '" y2="' + Math.min(404, botY + 30) + '" stroke="' + OR + '" stroke-width="1"/>' +
        '<line x1="' + (cx - hw) + '" y1="' + Math.min(398, botY + 24) + '" x2="' + (cx + hw) + '" y2="' + Math.min(398, botY + 24) + '" stroke="' + OR + '" stroke-width="1.5"/>' + LM(cx, Math.min(414, botY + 40), 'w = ' + w, OR) +
        (ok ? '<line x1="' + (cx - hb) + '" y1="' + (topY - 14) + '" x2="' + (cx + hb) + '" y2="' + (topY - 14) + '" stroke="' + OR + '" stroke-width="1.5"/>' + LM(cx, Math.max(12, topY - 20), 'b = ' + b.toFixed(1), OR) : '') +
        '<line x1="' + (cx - hw - 26) + '" y1="' + jt + '" x2="' + (cx - hw - 26) + '" y2="' + topY + '" stroke="' + OR + '" stroke-width="1.5"/>' + LM(cx - hw - 32, (jt + topY) / 2 + 4, 'd = ' + d, OR, 'end') +
        '<path d="' + arc + '" fill="none" stroke="' + LI + '" stroke-width="1.5"/>' + LM(ax - ar - 6, jt - 10, 'θ', LI, 'end', 12) +
        LM(14, 22, 'UPPER PANEL', MU, 'start') + LM(14, 410, 'LOWER PANEL', MU, 'start') + LM(626, jt + 14, '20 MM GROUT', MU, 'end', 9.5) + LM(626, 22, 'SCALE 1.25 PX = 1 MM', '#5B6672', 'end', 9.5);
    }
    $$('[data-kp]').forEach(function (p) {
      p.addEventListener('click', function () {
        var v = PRE[p.dataset.kp]; if (!v) { $$('[data-kp]').forEach(function (o) { o.setAttribute('aria-pressed', o === p ? 'true' : 'false'); }); return; }
        $$('[data-kp]').forEach(function (o) { o.setAttribute('aria-pressed', o === p ? 'true' : 'false'); });
        var from = [+kw.value, +kd.value, +kt.value];
        tween(700, function (k) { kw.value = Math.round(from[0] + (v[0] - from[0]) * k); kd.value = Math.round(from[1] + (v[1] - from[1]) * k); kt.value = Math.round(from[2] + (v[2] - from[2]) * k); kdraw(true); }, function () { kw.value = v[0]; kd.value = v[1]; kt.value = v[2]; kdraw(true); });
      });
    });
    [kw, kd, kt].forEach(function (r) { r.addEventListener('input', function () { kdraw(false); }); });
    kdraw(true);
  }

  /* =========================================================
     PANEL X-RAY (units: mm; y measured down from the top/joint face)
     ========================================================= */
  var xs = $('#xraySvg');
  if (xs) {
    var XS = 'S2', LAY = { keys: 1, ducts: 1, v1: 1, v2: 1, h1: 1, lugs: 1, dims: 1 };
    function tip(t, d) { return ' data-tip="' + t + '" data-tipd="' + d + '" tabindex="0"'; }
    function xdraw() {
      var hasK = XS !== 'S1', hasD = XS === 'S2', inner = XS !== 'S1';
      var outline = 'M0 0 ';
      if (hasK) [250, 850].forEach(function (c) { outline += 'L' + (c - 75) + ' 0 L' + (c - 17.25) + ' 100 L' + (c + 17.25) + ' 100 L' + (c + 75) + ' 0 '; });
      outline += 'L1100 0 L1100 945 L0 945 Z';
      var h = '<defs><pattern id="xh" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="#1F2731" stroke-width="3"/></pattern></defs>';
      h += '<path d="' + outline + '" fill="#161C23" stroke="' + PS + '" stroke-width="4"' + tip('Concrete panel', '1100 × 945 × 140 mm, 30 MPa, about 350 kg') + '/>';
      h += '<path d="' + outline + '" fill="url(#xh)" style="pointer-events:none"/>';
      h += LM(550, 990, XS === 'S1' ? 'S1 · EXISTING GROUT-ONLY CONTROL (REUSED)' : XS === 'S2' ? 'S2 · KEYS + DOWELS' : 'S3 · KEYS ONLY', XS === 'S1' ? GN : BP, 'middle', 26);
      h += LM(550, -64, 'JOINT FACE ↑', MU, 'middle', 22);
      if (inner) {
        // H1 hoops
        h += '<g class="lyr' + (LAY.h1 ? '' : ' off') + '" data-l="h1">';
        [40, 190, 340, 490, 640, 790].forEach(function (yb, i) { var y = 945 - yb; h += '<line x1="30" y1="' + y + '" x2="1070" y2="' + y + '" stroke="#FFB547" stroke-width="10" stroke-linecap="round"' + tip('H1 · closed 10M hoop ' + (i + 1) + ' of 6', 'At 150 mm c/c; this one is ' + yb + ' mm above the bottom') + '/>'; });
        h += '</g>';
        // V2
        h += '<g class="lyr' + (LAY.v2 ? '' : ' off') + '" data-l="v2">';
        [300.35, 550.7, 801.05].forEach(function (x) { h += '<line x1="' + x + '" y1="130" x2="' + x + '" y2="915" stroke="#FFB4A8" stroke-width="11" stroke-linecap="round"' + tip('V2 · 10M vertical bar', '6-10M total, 3 per face. This one at x = ' + x + ' mm') + '/>'; });
        h += '</g>';
        // V1
        h += '<g class="lyr' + (LAY.v1 ? '' : ' off') + '" data-l="v1">';
        [50, 1050].forEach(function (x) { h += '<line x1="' + x + '" y1="40" x2="' + x + '" y2="915" stroke="#FF8A7A" stroke-width="16" stroke-linecap="round"' + tip('V1 · 15M corner bars', '4-15M total, one at each corner. Shown at x = ' + x + ' mm') + '/>'; });
        h += '</g>';
      }
      if (hasD) {
        h += '<g class="lyr' + (LAY.ducts ? '' : ' off') + '" data-l="ducts">';
        [400, 700].forEach(function (x) { h += '<rect x="' + (x - 20) + '" y="0" width="40" height="500" rx="4" fill="rgba(255,90,78,.22)" stroke="' + RD + '" stroke-width="3" stroke-dasharray="10 6"' + tip('Dowel duct (S2 only)', 'Ø40 × 500 mm deep, at about x = ' + x + ' mm. A 15M dowel is grouted in after the panels are placed') + '/>'; });
        h += '</g>';
      }
      if (hasK) {
        h += '<g class="lyr' + (LAY.keys ? '' : ' off') + '" data-l="keys">';
        [250, 850].forEach(function (c) { h += '<polygon points="' + [c - 75, 0, c - 17.25, 100, c + 17.25, 100, c + 75, 0].join(' ') + '" fill="rgba(92,200,255,.25)" stroke="' + BP + '" stroke-width="3"' + tip('Key recess', '150 wide × 100 deep, 60° sides, centred at x = ' + c + ' mm. Filled with grout to form the key') + '/>'; });
        h += '</g>';
      }
      if (inner) {
        h += '<g class="lyr' + (LAY.lugs ? '' : ' off') + '" data-l="lugs">';
        [[220, 247.5], [880, 247.5], [220, 697.5], [880, 697.5]].forEach(function (p) { h += '<g' + tip('Lifting lug', '4 per panel, 220 mm from the ends and 247.5 mm from the top and bottom') + '><circle cx="' + p[0] + '" cy="' + p[1] + '" r="26" fill="#11160E" stroke="' + LI + '" stroke-width="5"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="' + LI + '"/></g>'; });
        h += '</g>';
      }
      // dims
      h += '<g class="lyr' + (LAY.dims ? '' : ' off') + '" data-l="dims" stroke="' + MU + '" stroke-width="2" style="pointer-events:none">';
      h += '<line x1="0" y1="1020" x2="1100" y2="1020"/><line x1="0" y1="1005" x2="0" y2="1035"/><line x1="1100" y1="1005" x2="1100" y2="1035"/>' + LM(550, 1052, '1100', MU, 'middle', 24);
      h += '<line x1="-50" y1="0" x2="-50" y2="945"/><line x1="-65" y1="0" x2="-35" y2="0"/><line x1="-65" y1="945" x2="-35" y2="945"/>' + '<text x="-62" y="472" font-size="24" fill="' + MU + '" stroke="none" font-family="JetBrains Mono, monospace" text-anchor="middle" transform="rotate(-90 -62 472)">945</text>';
      if (hasK) h += '<line x1="175" y1="-30" x2="325" y2="-30"/>' + LM(250, -38, '150', BP, 'middle', 20) + '<line x1="0" y1="-30" x2="0" y2="-10" />' + LM(850, -38, 'KEYS @ 250 / 850', BP, 'middle', 18);
      if (hasD) h += '<line x1="1150" y1="0" x2="1150" y2="500"/><line x1="1135" y1="500" x2="1165" y2="500"/>' + '<text x="1180" y="250" font-size="20" fill="' + RD + '" stroke="none" font-family="JetBrains Mono, monospace" text-anchor="middle" transform="rotate(90 1180 250)">DUCT 500 DEEP</text>';
      if (inner) h += '<line x1="0" y1="247.5" x2="194" y2="247.5" stroke-dasharray="6 6"/>' + LM(110, 238, '220', LI, 'middle', 18);
      h += '</g>';
      xs.innerHTML = h;
      $('#xNote').textContent = XS === 'S1' ? 'S1: an existing grout-only specimen with the same geometry, reused from earlier lab research as our control. No keys or dowels; internal details from that study aren\'t shown.' :
        XS === 'S2' ? 'S2: two key recesses and two Ø40 dowel ducts, 500 mm deep. 25 mm clear cover at the faces, 30 mm at the ends. Source: Figure 6.' :
        'S3: the same two key recesses with no dowel ducts, so comparing S2 with S3 isolates what the dowels add. Source: Figure 6.';
      bindTips();
    }
    var xt = $('#xTip');
    function bindTips() {
      $$('[data-tip]', xs).forEach(function (n) {
        var show = function () { xt.innerHTML = '<b>' + n.getAttribute('data-tip') + '</b>' + n.getAttribute('data-tipd'); xt.classList.add('show'); };
        n.addEventListener('mouseenter', show); n.addEventListener('focus', show); n.addEventListener('click', show);
        n.addEventListener('mouseleave', function () { xt.classList.remove('show'); }); n.addEventListener('blur', function () { xt.classList.remove('show'); });
      });
    }
    $$('[data-xs]').forEach(function (b) { b.addEventListener('click', function () { XS = b.dataset.xs; $$('[data-xs]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); xdraw(); }); });
    $$('[data-xl]').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = b.dataset.xl; LAY[l] = LAY[l] ? 0 : 1; b.setAttribute('aria-pressed', LAY[l] ? 'true' : 'false'); b.classList.toggle('on', !!LAY[l]);
        var g = $('[data-l="' + l + '"]', xs); if (g) g.classList.toggle('off', !LAY[l]);
      });
    });
    xdraw();
  }

  /* =========================================================
     JOINT BUILDER
     ========================================================= */
  var bc = $('#bChart');
  if (bc) {
    var CFG = {
      '0-0': { id: 'S1', v: 39, tag: 'Specimen S1 · control', h: 'S1: Grout only (existing)', p: 'A plain grouted joint with no keys or dowels. With no axial load, only the bond holds it together. This is the benchmark, reused from earlier lab research.', r: 'baseline', rl: 'reference for DR3' },
      '2-0': { id: 'S3', v: 64, tag: 'Specimen S3', h: 'S3: Hex keys only', p: 'The same keys without dowels. Comparing S2 with S3 isolates what the dowels add.', r: 'S2 − S3', rl: 'isolates the dowel effect' },
      '2-1': { id: 'S2', v: 112, tag: 'Specimen S2 · our design', h: 'S2: Hex keys + dowels', p: 'The keys bear across the joint for high peak capacity, and the dowels keep carrying load after the keys crack. That is our ductility target.', r: '≈ 2.9×', rl: 'S2 / S1 (DR3 needs ≥ 1.25×)' },
      '3-x': { id: 'C3', v: 171, tag: 'Early concept · dropped', h: 'Three small keys', p: 'The first concept with three small keys reached about 171 kN in the upper-bound case, above our 160 kN limit. A test that can\'t reach failure tells us nothing, so we dropped to two keys.', r: '171 > 160', rl: 'exceeds the DR2 limit' },
      '0-1': { id: null, v: null, tag: 'Not analysed', h: 'Dowels only', p: 'We didn\'t analyse a dowel-only joint. It isn\'t one of our specimens, so there\'s no prediction to show.', r: '—', rl: 'not one of our specimens' }
    };
    var BK = 2, BD = 1;
    function bjoint(keys, dow) {
      var k = '', d = '', xsK = keys === 3 ? [95, 200, 305] : keys === 2 ? [110, 290] : [];
      xsK.forEach(function (cx) { k += '<polygon points="' + hexp(cx, 130, keys === 3 ? 46 : 76, keys === 3 ? 18 : 38) + '" fill="' + GT + '" stroke="' + BP + '" stroke-width="2"/>'; });
      if (dow && keys !== 3) [190, 210].forEach(function (x) { d += '<line x1="' + x + '" y1="62" x2="' + x + '" y2="198" stroke="' + RD + '" stroke-width="6" stroke-linecap="round"/>'; });
      return M + '<rect x="30" y="20" width="340" height="104" fill="' + PN + '" stroke="' + PS + '"/><rect x="30" y="136" width="340" height="104" fill="' + PN + '" stroke="' + PS + '"/><rect x="30" y="124" width="340" height="12" fill="' + GT + '"/>' + k + d + '<line x1="350" y1="70" x2="270" y2="70" stroke="' + TX + '" stroke-width="2.5" marker-end="url(#ah)"/><line x1="50" y1="190" x2="130" y2="190" stroke="' + TX + '" stroke-width="2.5" marker-end="url(#ah)"/>';
    }
    function bchart(sel) {
      var y0 = 250, Y = function (v) { return y0 - v / 220 * 220; }, bars = [['S1', 39, 'S1'], ['S3', 64, 'S3'], ['S2', 112, 'S2'], ['C3', 171, '3 keys']];
      var h = '<defs><linearGradient id="gb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + BP + '"/><stop offset="1" stop-color="#9BE2FF"/></linearGradient><linearGradient id="gr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + RD + '"/><stop offset="1" stop-color="#FF9A8E"/></linearGradient></defs>';
      [0, 50, 100, 150, 200].forEach(function (v) { h += '<line x1="48" x2="450" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#1B232D"/>' + LM(42, Y(v) + 4, v, '#5B6672', 'end'); });
      bars.forEach(function (b, j) {
        var x = 78 + j * 94, on = b[0] === sel, over = b[1] > 160;
        h += '<rect class="bbar" x="' + x + '" y="' + Y(b[1]) + '" width="60" height="' + (y0 - Y(b[1])) + '" rx="6" fill="' + (on ? (over ? 'url(#gr)' : 'url(#gb)') : over ? 'rgba(255,90,78,.22)' : '#24303D') + '" style="transform-origin:' + (x + 30) + 'px ' + y0 + 'px"/>';
        h += L(x + 30, Y(b[1]) - 9, '≈' + b[1] + ' kN', on ? TX : MU, 'middle', 13, 700) + LM(x + 30, y0 + 18, b[2], on ? TX : MU, 'middle', 11);
      });
      h += '<line x1="48" x2="450" y1="' + Y(200) + '" y2="' + Y(200) + '" stroke="' + TX + '" stroke-width="1.3"/>' + LM(450, Y(200) - 6, 'ACTUATOR 200 KN', TX, 'end');
      h += '<line x1="48" x2="450" y1="' + Y(160) + '" y2="' + Y(160) + '" stroke="' + RD + '" stroke-width="2" stroke-dasharray="6 4"/>' + LM(450, Y(160) - 6, 'DR2 LIMIT 160 KN', RD, 'end');
      return h;
    }
    function bset() {
      var key = BK === 3 ? '3-x' : BK + '-' + BD, c = CFG[key] || CFG['0-1'];
      $$('[data-bk]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.bk === BK ? 'true' : 'false'); });
      $$('[data-bd]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.bd === BD ? 'true' : 'false'); b.disabled = BK === 3; b.style.opacity = BK === 3 ? .4 : 1; });
      $('#bJoint').innerHTML = bjoint(BK, BD);
      bc.innerHTML = bchart(c.id);
      if (!RM) $$('.bbar', bc).forEach(function (r, i) { r.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 700, delay: i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); });
      var tg = $('#bTag'); tg.textContent = c.tag; tg.className = 'tag ' + (c.id === 'C3' ? 'or' : c.id ? 'bp' : 'na');
      $('#bH').textContent = c.h; $('#bP').textContent = c.p;
      $('#bK1').textContent = c.v ? '≈ ' + c.v + ' kN' : '—';
      $('#bK2').textContent = c.r; $('#bK2l').textContent = c.rl;
      var k3 = $('#bK3'); k3.textContent = c.v == null ? '—' : c.v <= 160 ? '✓ Pass' : '✕ Fail'; k3.style.color = c.v == null ? '' : c.v <= 160 ? 'var(--green)' : 'var(--red)';
    }
    $$('[data-bk]').forEach(function (b) { b.addEventListener('click', function () { BK = +b.dataset.bk; bset(); }); });
    $$('[data-bd]').forEach(function (b) { b.addEventListener('click', function () { BD = +b.dataset.bd; bset(); }); });
    bset();
  }

  /* =========================================================
     LOAD–SLIP SIMULATOR (illustrative)
     ========================================================= */
  var simS = $('#simS');
  if (simS) {
    function typical(s) { if (s <= 0.9) return s / 0.9; if (s <= 1.3) return 1 - 0.72 * (s - 0.9) / 0.4; return Math.max(.12, .28 - .02 * (s - 1.3)); }
    function ours(s) { if (s <= 1.1) return s / 1.1; return Math.max(.55, 1 - .035 * (s - 1.1) - .016 * Math.pow(s - 1.1, 2)); }
    var X = function (x) { return 40 + x * 34; }, Y = function (y) { return 210 - y * 170; }, pt = '', po = '';
    for (var i = 0; i <= 200; i++) { var x = i / 20; pt += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(typical(x)).toFixed(1); po += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(ours(x)).toFixed(1); }
    function simdraw(v) {
      var s = v / 10;
      $('#simO').textContent = s.toFixed(1) + ' mm';
      $('#simC').innerHTML = '<line x1="40" y1="210" x2="390" y2="210" stroke="#3A4552"/><line x1="40" y1="210" x2="40" y2="25" stroke="#3A4552"/>' + LM(215, 234, 'SLIP (MM)') + '<text x="14" y="118" font-size="10.5" fill="' + MU + '" font-family="JetBrains Mono, monospace" text-anchor="middle" transform="rotate(-90 14 118)">LOAD</text>' +
        '<line x1="40" x2="390" y1="' + Y(.8) + '" y2="' + Y(.8) + '" stroke="' + RD + '" stroke-dasharray="5 4"/>' + LM(388, Y(.8) - 5, '80% OF PEAK', RD, 'end', 9.5) +
        '<line x1="' + X(5) + '" x2="' + X(5) + '" y1="210" y2="30" stroke="#3A4552" stroke-dasharray="3 4"/>' + LM(X(5), 224, '5') + LM(X(10), 224, '10') + LM(X(0), 224, '0') +
        '<path d="' + pt + '" fill="none" stroke="#64707D" stroke-width="3"/><path d="' + po + '" fill="none" stroke="' + BP + '" stroke-width="3.5"/>' +
        '<rect x="' + X(s) + '" y="25" width="' + (X(10) - X(s) + 1) + '" height="185" fill="rgba(13,18,24,.78)"/>' +
        '<line x1="' + X(s) + '" x2="' + X(s) + '" y1="25" y2="210" stroke="' + OR + '" stroke-width="1"/>' +
        '<circle cx="' + X(s) + '" cy="' + Y(typical(s)) + '" r="6" fill="#9AA4AF"/><circle cx="' + X(s) + '" cy="' + Y(ours(s)) + '" r="7" fill="' + BP + '" style="filter:drop-shadow(0 0 6px ' + BP + ')"/>' +
        LM(56, 40, 'TYPICAL KEYED (GREY) · OUR TARGET (BLUE)', MU, 'start', 9.5);
      var cracked = s > 0.9, bend = Math.min(14, Math.max(0, (s - 1) * 1.6));
      $('#simJ').innerHTML = '<g transform="translate(' + (-s * 2) + ',0)"><rect x="30" y="10" width="340" height="80" fill="' + PN + '" stroke="' + PS + '"/></g><rect x="30" y="110" width="340" height="80" fill="' + PN + '" stroke="' + PS + '"/><rect x="30" y="90" width="340" height="20" fill="' + GT + '"/>' +
        [110, 290].map(function (cx) { return '<polygon points="' + hexp(cx, 100, 70, 34) + '" fill="' + (cracked ? 'rgba(255,90,78,.18)' : GT) + '" stroke="' + (cracked ? RD : BP) + '" stroke-width="2"/>' + (cracked ? '<path d="M' + (cx - 26) + ' 90 L' + (cx - 6) + ' 104 L' + (cx + 6) + ' 94 L' + (cx + 24) + ' 110" stroke="' + RD + '" stroke-width="2" fill="none"/>' : ''); }).join('') +
        [190, 210].map(function (x) { return '<path d="M' + x + ' 30 Q' + (x - bend) + ' 100 ' + x + ' 170" stroke="' + RD + '" stroke-width="6" fill="none" stroke-linecap="round"/>'; }).join('') +
        L(200, 198, cracked ? (s > 5 ? 'Keys cracked · dowels still carrying load' : 'Keys cracking · dowels engaging') : 'Elastic: keys bearing', cracked ? '#FFA59B' : '#A9E3FF', 'middle', 11.5);
      $('#simR1').textContent = Math.round(ours(s) * 100) + '%'; $('#simR2').textContent = Math.round(typical(s) * 100) + '%';
      HQ.fillRange(simS);
    }
    simS.addEventListener('input', function () { touched = true; stopPlay(); simdraw(+simS.value); });
    var playT = null, touched = false;
    function stopPlay() { if (playT) { cancelAnimationFrame(playT); playT = null; $('#simPlay').textContent = '▶ Run the test'; } }
    function play() {
      if (playT) { stopPlay(); return; }
      if (+simS.value >= 100) simS.value = 0;
      $('#simPlay').textContent = '❚❚ Pause'; var last = performance.now();
      var pv = +simS.value; (function f(n) { pv = Math.min(100, pv + (n - last) / 40); var v = pv; last = n; simS.value = v; simdraw(v); if (v < 100) playT = requestAnimationFrame(f); else { playT = null; $('#simPlay').textContent = '↻ Run again'; } })(last);
    }
    $('#simPlay').addEventListener('click', function () { touched = true; play(); });
    $('#simReset').addEventListener('click', function () { touched = true; stopPlay(); simS.value = 0; simdraw(0); });
    simdraw(0);
    var so = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { so.disconnect(); if (!RM && !touched && !playT) play(); } }, { threshold: .5 }); so.observe($('#simC'));
  }

  /* ---------- flip cards (tap) ---------- */
  $$('button.flip').forEach(function (f) { f.addEventListener('click', function () { f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); }); });

  /* ---------- weighted criteria donut ---------- */
  var dn = $('#donut');
  if (dn) {
    var W = [['Capacity gain', 25, OR], ['Ductility', 20, BP], ['Prediction accuracy', 20, LI], ['Fabrication effort', 20, '#FFB547'], ['Material cost', 15, '#B79CFF']];
    var a = -Math.PI / 2, h = '', leg = $('#dLeg');
    W.forEach(function (w, i) {
      var a2 = a + w[1] / 100 * Math.PI * 2, R = 90, r = 58, gap = .02;
      var p = function (ang, rad) { return (100 + Math.cos(ang) * rad).toFixed(2) + ' ' + (100 + Math.sin(ang) * rad).toFixed(2); };
      var large = (a2 - a) > Math.PI ? 1 : 0;
      h += '<path data-i="' + i + '" d="M' + p(a + gap, R) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + p(a2 - gap, R) + ' L' + p(a2 - gap, r) + ' A' + r + ' ' + r + ' 0 ' + large + ' 0 ' + p(a + gap, r) + 'Z" fill="' + w[2] + '" tabindex="0" aria-label="' + w[0] + ' ' + w[1] + '%"/>';
      a = a2;
      var b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.innerHTML = '<i style="background:' + w[2] + '"></i>' + w[0] + ' · ' + w[1] + '%'; leg.appendChild(b);
    });
    dn.innerHTML = h;
    function dsel(i) {
      $$('path', dn).forEach(function (p) { p.classList.toggle('on', +p.dataset.i === i); p.style.opacity = i == null || +p.dataset.i === i ? 1 : .35; });
      $$('button', leg).forEach(function (b) { b.classList.toggle('on', +b.dataset.i === i); });
      $('#dcV').textContent = i == null ? '100%' : W[i][1] + '%'; $('#dcL').textContent = i == null ? 'Weighted score' : W[i][0];
    }
    $$('path, button', dn.parentNode.parentNode).forEach(function (n) {
      if (n.dataset.i == null) return;
      n.addEventListener('mouseenter', function () { dsel(+n.dataset.i); }); n.addEventListener('focus', function () { dsel(+n.dataset.i); }); n.addEventListener('click', function () { dsel(+n.dataset.i); });
      n.addEventListener('mouseleave', function () { dsel(null); });
    });
  }

  /* ---------- quiz ---------- */
  var qb = $('#qBody');
  if (qb) {
    var Q = [
      { q: 'Why does the final design use two keys instead of three?', o: ['Three keys cost too much grout', 'Three keys could exceed the 160 kN limit, so the actuator might not break the joint', 'The client asked for fewer keys'], a: 1, e: 'Right: the three-key concept reached about 171 kN (upper bound), above the DR2 limit of 160 kN. A test that can\'t reach failure tells us nothing.' },
      { q: 'Our test applies no axial load. What can\'t help the joint resist shear?', o: ['Key bearing (interlock)', 'Dowel action', 'Friction'], a: 2, e: 'Right: with no clamping force, friction can\'t help. Resistance has to come from key bearing and dowel action.' },
      { q: 'What does comparing S2 with S3 tell us?', o: ['What the dowels add', 'How strong plain grout is', 'Whether the panels can be lifted'], a: 0, e: 'Right: S3 has the same keys without dowels, so S2 − S3 isolates the dowel effect.' }
    ];
    var qi = 0, score = 0, answered = [];
    function qrender() {
      var q = Q[qi];
      qb.innerHTML = '<p class="qq">' + (qi + 1) + '. ' + q.q + '</p><div class="qopts">' + q.o.map(function (o, j) { return '<button type="button" data-j="' + j + '">' + o + '</button>'; }).join('') + '</div><p class="qexp" aria-live="polite"></p><div class="qnav"><button class="btn sm" type="button" id="qPrev"' + (qi ? '' : ' disabled') + '>← Back</button><button class="btn sm pri" type="button" id="qNext">' + (qi < Q.length - 1 ? 'Next →' : 'Start over ↻') + '</button></div>';
      if (answered[qi] != null) mark(answered[qi], true);
      $$('.qopts button', qb).forEach(function (b) { b.addEventListener('click', function () { if (answered[qi] != null) return; answered[qi] = +b.dataset.j; if (+b.dataset.j === q.a) score++; mark(+b.dataset.j); }); });
      $('#qPrev').addEventListener('click', function () { if (qi) { qi--; qrender(); } });
      $('#qNext').addEventListener('click', function () { if (qi < Q.length - 1) { qi++; qrender(); } else { qi = 0; score = 0; answered = []; qrender(); $('#qScore').textContent = '0 / 3'; } });
    }
    function mark(j, quiet) {
      var q = Q[qi];
      $$('.qopts button', qb).forEach(function (b) { var k = +b.dataset.j; b.disabled = true; if (k === q.a) b.classList.add('right'); else if (k === j) b.classList.add('wrong'); });
      $('.qexp', qb).innerHTML = j === q.a ? '<b style="color:var(--green)">✓</b> ' + q.e : '<b style="color:var(--red)">Not quite.</b> ' + q.e.replace(/^Right: /, '');
      $('#qScore').textContent = score + ' / 3';
      if (!quiet && answered.filter(function (x) { return x != null; }).length === Q.length) HQ.toast('You scored ' + score + ' / 3');
    }
    qrender();
  }

  /* =========================================================
     ROLE NETWORK
     ========================================================= */
  var rS = $('#rSvg');
  if (rS) {
    var T = {
      me: ['One point of contact for logistics', 'Everything needed to build the specimens goes through me.', ['Led procurement: suppliers, quotes, purchasing, delivery', 'Lead author of most of the design brief report', 'Helped build both client-meeting decks', 'Turned sketches into the Rev A drawing set']],
      sup: ['Precast supplier', 'Hardest problem so far: getting materials to UBCO in time to cast before Dec 16.', ['Searched for suppliers, got quotes and placed the order', 'Timed the delivery around the lab\'s receiving schedule and our casting window']],
      lab: ['UBCO lab technicians', 'Materials are no use if nobody can receive them or the team isn\'t cleared to work in the lab.', ['Arranged when materials could be received', 'Found out which training the lab requires and passed it on to the team', 'Planned around the Dec 23 lab closure']],
      des: ['Design team (5)', 'An accurate quantity takeoff turns drawings into a purchase order.', ['Built the material takeoff with the design team', 'Kept it in step with design changes (3 → 2 keys, reusing S1)']],
      cli: ['Client & advisors', 'Clear documentation keeps everyone aligned.', ['External Communication Lead for Client Meeting #2', 'Wrote most of the design brief report', 'Helped build the client decks']]
    };
    rS.innerHTML = '<g stroke="' + OR + '" stroke-width="2.5" fill="none">' + ['M220 150 L95 60', 'M220 150 L345 60', 'M220 150 L95 240', 'M220 150 L345 240'].map(function (d) { return '<path d="' + d + '" class="flow"/>'; }).join('') + '</g>' +
      [['sup', 20, 30, 'Precast supplier', 'materials · delivery'], ['lab', 270, 30, 'UBCO lab techs', 'receiving · training'], ['des', 20, 212, 'Design team (5)', 'drawings · quantities'], ['cli', 270, 212, 'Client & advisors', 'reports · decks']].map(function (n) {
        return '<g class="nd" data-k="' + n[0] + '" tabindex="0" role="button" aria-label="' + n[3] + '"><rect x="' + n[1] + '" y="' + n[2] + '" width="150" height="58" rx="12" fill="#11161C" stroke="#2C3540" stroke-width="1.5"/>' + L(n[1] + 75, n[2] + 25, n[3], TX, 'middle', 13, 700) + LM(n[1] + 75, n[2] + 43, n[4].toUpperCase(), MU, 'middle', 9) + '</g>';
      }).join('') +
      '<g class="nd" data-k="me" tabindex="0" role="button" aria-label="Hans, procurement lead"><circle cx="220" cy="150" r="62" fill="none" stroke="rgba(255,122,26,.25)" stroke-width="1"><animate attributeName="r" values="58;72;58" dur="3s" repeatCount="indefinite"/></circle><circle class="core" cx="220" cy="150" r="56" fill="' + OR + '"/>' + L(220, 146, 'Hans', '#160A00', 'middle', 17, 700) + L(220, 165, 'Procurement lead', '#160A00', 'middle', 10.5, 600) + '</g>';
    var ri = $('#rInfo'), nds = $$('.nd', rS);
    function rs(k) {
      var t = T[k];
      ri.innerHTML = '<div class="fade"><span class="tag ' + (k === 'me' ? 'or' : 'bp') + '">' + (k === 'me' ? 'Overview · click any node' : '← Click "Hans" for the overview') + '</span><h3>' + t[0] + '</h3><p>' + t[1] + '</p><ul>' + t[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
      nds.forEach(function (n) { n.classList.toggle('on', n.dataset.k === k); });
    }
    nds.forEach(function (n) { n.addEventListener('click', function () { rs(n.dataset.k); }); n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rs(n.dataset.k); } }); });
    rs('me');
  }

  /* =========================================================
     COUNTDOWN + LIVE MILESTONES
     ========================================================= */
  var miles = $$('#miles li');
  if (miles.length) {
    var d = new Date(), key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    miles.forEach(function (m) {
      var s = +m.dataset.s, e = +m.dataset.e, st = key > e ? 'done' : key >= s ? 'now' : 'up';
      if (st === 'up' && key > s) st = 'done';
      m.classList.add('m-' + st); m.setAttribute('data-st', st === 'done' ? '✓ Complete' : st === 'now' ? '● In progress' : '○ Upcoming');
    });
    $('#milesCap').textContent = 'Status as of ' + d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }) + '. Updates automatically with today\'s date.';
  }
  var cd = $('#countdown');
  if (cd) {
    var targets = [
      { t: new Date(2026, 11, 16, 23, 59), l: 'Casting deadline · Dec 16, 2026', s: 'Until all new panels must be cast so testing can run in January.' },
      { t: new Date(2027, 0, 1, 0, 0), l: 'Testing window opens · January 2027', s: 'Until the January lab window for testing S1, S2 and S3.' },
      { t: new Date(2027, 3, 30, 23, 59), l: 'Analysis + final report · by April 2027', s: 'Until the end of the analysis and final report phase.' }
    ];
    function cdTick() {
      var now = new Date(), T = targets.filter(function (x) { return x.t > now; })[0];
      if (!T) { $('#cdLbl').textContent = 'Capstone complete'; $('.cdnum', cd).textContent = 'Done'; $('#cdSub').textContent = 'ENGR 499 · 2026–27'; return; }
      var ms = T.t - now, D = Math.floor(ms / 864e5), H = Math.floor(ms % 864e5 / 36e5), Mi = Math.floor(ms % 36e5 / 6e4);
      $('#cdLbl').textContent = T.l; $('#cdSub').textContent = T.s;
      $('#cdD').textContent = D; $('#cdH').textContent = H; $('#cdM').textContent = String(Mi).padStart(2, '0');
    }
    cdTick(); setInterval(cdTick, 30000);
  }
})();
