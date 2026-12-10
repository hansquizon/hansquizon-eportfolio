/* About page interactions */
(function () {
  'use strict';
  var $ = HQ.$, $$ = HQ.$$, RM = HQ.RM, FINE = HQ.FINE;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tween(d, fn, done) {
    if (RM) { fn(1); done && done(); return; }
    var t0 = performance.now();
    (function f(n) { var k = Math.min(1, (n - t0) / d); fn(ease(k)); if (k < 1) requestAnimationFrame(f); else done && done(); })(t0);
  }
  // simple seeded random so the skyline is the same each visit
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* =========================================================
     HERO: crane at dusk
     ========================================================= */
  var svg = $('#crane-svg'), hero = $('.hero');
  if (svg) {
    // narrow screens: frame the crane and panels
    var narrow = window.matchMedia('(max-width: 700px)');
    function frame() { svg.setAttribute('viewBox', narrow.matches ? '800 140 700 860' : '0 0 1600 1000'); }
    frame(); narrow.addEventListener && narrow.addEventListener('change', frame);

    // stars
    var stars = $('#stars');
    for (var i = 0; i < 110; i++) {
      var s = el('circle', { cx: (rnd() * 1600).toFixed(1), cy: (rnd() * 470).toFixed(1), r: (0.4 + rnd() * 1.1).toFixed(2), opacity: (0.2 + rnd() * 0.7).toFixed(2) }, stars);
      if (i % 9 === 0 && !RM) { var an = el('animate', { attributeName: 'opacity', values: '0.9;0.15;0.9', dur: (2 + rnd() * 3).toFixed(1) + 's', repeatCount: 'indefinite' }, s); }
    }
    // skyline with lit windows
    var sky = $('#skyline'), x = 0;
    while (x < 1600) {
      var w = 34 + rnd() * 70, h = 50 + rnd() * 150, y = 880 - h;
      el('rect', { x: x.toFixed(1), y: y.toFixed(1), width: w.toFixed(1), height: h.toFixed(1) }, sky);
      for (var wy = y + 10; wy < 870; wy += 14) for (var wx = x + 6; wx < x + w - 8; wx += 11) if (rnd() < 0.13) el('rect', { x: wx.toFixed(1), y: wy.toFixed(1), width: 4, height: 6, fill: rnd() < .7 ? '#FFB547' : '#FFE2B0', opacity: (0.35 + rnd() * 0.5).toFixed(2) }, sky);
      x += w + 4 + rnd() * 26;
    }

    var trolley = $('#trolley'), cable = $('#cable'), hook = $('#hook'), lower = $('#lowerPanel');
    // wrap cable + hook in a swing group that rotates about the trolley
    var swing = el('g', {}); trolley.insertBefore(swing, cable); swing.appendChild(cable); swing.appendChild(hook);
    var lockTxt = el('text', { x: 1050, y: 616, 'text-anchor': 'middle', fill: '#C6F432', 'font-family': 'JetBrains Mono, monospace', 'font-size': 15, 'letter-spacing': 2, opacity: 0 }, lower.parentNode);
    lockTxt.textContent = 'JOINT LOCKED · SHEAR KEYS ENGAGED';

    var pars = $$('.par', svg).map(function (g) { return { g: g, d: +g.getAttribute('data-depth'), x: 0, y: 0 }; });
    var crLayer = pars[pars.length - 1];
    var S = { tx: 700, target: 700, hookY: 520, ang: 0, av: 0, lastTx: 700, lastV: 0, state: 'free', px: 0.5, py: 0.5, cpx: .5, cpy: .5, mouse: false };
    var dropBtn = $('#dropBtn'), hint = $('#craneHint'), visible = true;

    function svgX(clientX, clientY) {
      var m = svg.getScreenCTM(); if (!m) return null;
      var p = svg.createSVGPoint(); p.x = clientX; p.y = clientY;
      return p.matrixTransform(m.inverse());
    }
    function visRange() {
      var r = svg.getBoundingClientRect(), a = svgX(r.left, r.top), b = svgX(r.right, r.top);
      return a && b ? [a.x, b.x] : [0, 1600];
    }
    function setTarget(clientX, clientY) {
      if (S.state !== 'free') return;
      var p = svgX(clientX, clientY); if (!p) return;
      var vr = visRange();
      S.target = clamp(p.x - crLayer.x, Math.max(340, vr[0] + 40), Math.min(1240, vr[1] - 40));
    }
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      S.px = (e.clientX - r.left) / r.width; S.py = (e.clientY - r.top) / r.height; S.mouse = true;
      setTarget(e.clientX, e.clientY);
      if (hint && !hint.classList.contains('gone')) hint.classList.add('gone');
    });
    hero.addEventListener('touchmove', function (e) { var t = e.touches[0]; S.mouse = true; setTarget(t.clientX, t.clientY); }, { passive: true });
    setTimeout(function () { hint && hint.classList.add('gone'); }, 7000);

    function render() {
      trolley.setAttribute('transform', 'translate(' + S.tx.toFixed(2) + ' 0)');
      swing.setAttribute('transform', 'rotate(' + S.ang.toFixed(3) + ' 0 250)');
      cable.setAttribute('y2', S.hookY.toFixed(1));
      hook.setAttribute('transform', 'translate(0 ' + S.hookY.toFixed(1) + ')');
    }
    var t0 = performance.now();
    function loop(now) {
      if (visible) {
        if (S.state === 'free') {
          if (!S.mouse) S.target = 700 + Math.sin((now - t0) / 2600) * (narrow.matches ? 120 : 280) + (narrow.matches ? 360 : 0);
          S.tx += (S.target - S.tx) * 0.06;
        }
        // pendulum: driven by trolley acceleration
        var v = S.tx - S.lastTx, acc = v - S.lastV; S.lastTx = S.tx; S.lastV = v;
        S.av += -0.010 * S.ang - acc * 0.9; S.av *= 0.955; S.ang = clamp(S.ang + S.av, -14, 14);
        if (S.state === 'locked' || S.state === 'lowering') { S.ang *= 0.8; S.av = 0; }
        // parallax
        S.cpx += (S.px - S.cpx) * 0.05; S.cpy += (S.py - S.cpy) * 0.05;
        pars.forEach(function (p) {
          p.x = (S.cpx - 0.5) * -p.d * 1.2; p.y = (S.cpy - 0.5) * -p.d * 0.35;
          p.g.style.transform = 'translate(' + p.x.toFixed(2) + 'px,' + p.y.toFixed(2) + 'px)';
        });
        render();
        dust(now);
      }
      requestAnimationFrame(loop);
    }

    // dust / ember particles on canvas
    var cv = $('#dust'), ctx = cv.getContext('2d'), P = [], dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() { cv.width = hero.clientWidth * dpr; cv.height = hero.clientHeight * dpr; }
    size(); window.addEventListener('resize', size);
    for (var k = 0; k < 46; k++) P.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, v: Math.random() * 0.00025 + 0.00008, a: Math.random() * 0.5 + 0.15, burst: false });
    function dust() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i];
        if (p.burst) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.00012; p.life -= 0.016;
          if (p.life <= 0) { P.splice(i, 1); continue; }
          ctx.fillStyle = 'rgba(' + p.c + ',' + (p.life * 0.9).toFixed(3) + ')';
        } else {
          p.y -= p.v; p.x += Math.sin((p.y + p.r) * 20) * 0.0002;
          if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
          ctx.fillStyle = 'rgba(255,181,71,' + p.a + ')';
        }
        ctx.beginPath(); ctx.arc(p.x * cv.width, p.y * cv.height, p.r * dpr, 0, 6.283); ctx.fill();
      }
    }
    function burst(clientX, clientY) {
      var r = cv.getBoundingClientRect();
      var bx = (clientX - r.left) / r.width, by = (clientY - r.top) / r.height;
      for (var i = 0; i < 70; i++) {
        var a = Math.random() * Math.PI, sp = 0.002 + Math.random() * 0.007;
        P.push({ burst: true, x: bx + (Math.random() - .5) * 0.12, y: by, vx: Math.cos(a) * sp * (Math.random() < .5 ? -1 : 1) * 0.6, vy: -Math.sin(a) * sp, r: Math.random() * 2 + 0.6, life: 1, c: Math.random() < .6 ? '200,200,205' : '255,160,60' });
      }
    }
    function screenOf(x, y) { // svg point (crane layer) -> client coords
      var m = svg.getScreenCTM(), p = svg.createSVGPoint(); p.x = x + crLayer.x; p.y = y + crLayer.y; return p.matrixTransform(m);
    }

    function lock() {
      S.state = 'moving'; dropBtn.disabled = true;
      var from = S.tx;
      tween(900, function (k) { S.tx = from + (1050 - from) * k; }, function () {
        S.state = 'lowering';
        var h0 = S.hookY;
        tween(1300, function (k) { S.hookY = h0 + (596 - h0) * k; }, function () {
          S.state = 'locked'; dropBtn.disabled = false;
          dropBtn.setAttribute('aria-pressed', 'true'); dropBtn.innerHTML = '▲ Lift it again';
          var pt = screenOf(1050, 760); burst(pt.x, pt.y);
          lockTxt.style.transition = 'opacity .6s'; lockTxt.setAttribute('opacity', 1);
          if (!RM) { svg.style.transition = 'transform .08s'; var n = 0; var shk = setInterval(function () { svg.style.transform = n % 2 ? 'translate(0,0)' : 'translate(0,3px)'; if (++n > 5) { clearInterval(shk); svg.style.transform = ''; } }, 60); }
          HQ.toast('Joint locked: shear keys engaged');
        });
      });
    }
    function lift() {
      S.state = 'lowering'; dropBtn.disabled = true; lockTxt.setAttribute('opacity', 0);
      var h0 = S.hookY;
      tween(1000, function (k) { S.hookY = h0 + (520 - h0) * k; }, function () {
        S.state = 'free'; dropBtn.disabled = false; S.target = S.tx;
        dropBtn.setAttribute('aria-pressed', 'false'); dropBtn.innerHTML = '▼ Lock the joint';
      });
    }
    dropBtn.setAttribute('aria-pressed', 'false');
    dropBtn.addEventListener('click', function () { if (S.state === 'free') lock(); else if (S.state === 'locked') lift(); });

    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    render();
    if (RM) { /* static scene; drop still works instantly */ requestAnimationFrame(function f() { render(); requestAnimationFrame(f); }); }
    else requestAnimationFrame(loop);
  }

  /* =========================================================
     Portrait: typed roles + survey crosshair
     ========================================================= */
  var typed = $('#typed');
  if (typed) {
    var words = ['Civil Engineering · UBC Okanagan', 'Procurement & logistics lead, ENGR 499', 'Future transportation EIT'], wi = 0, ci = 0, del = false;
    if (RM) typed.textContent = words[0];
    else (function tick() {
      var w = words[wi]; typed.textContent = w.slice(0, ci);
      if (!del && ci < w.length) { ci++; setTimeout(tick, 55); }
      else if (!del) { del = true; setTimeout(tick, 1800); }
      else if (ci > 0) { ci--; setTimeout(tick, 24); }
      else { del = false; wi = (wi + 1) % words.length; setTimeout(tick, 300); }
    })();
  }
  var frameEl = $('.portrait .frame'), ch = $('.crosshair');
  if (frameEl && ch) {
    var lab = document.createElement('span'); ch.appendChild(lab);
    frameEl.addEventListener('mousemove', function (e) {
      var r = frameEl.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      ch.style.setProperty('--cx', x + 'px'); ch.style.setProperty('--cy', y + 'px');
      lab.textContent = 'E ' + (x * 2.5).toFixed(0) + ' · N ' + ((r.height - y) * 2.5).toFixed(0) + ' mm';
    });
  }

  /* =========================================================
     Journey: pinned horizontal "alignment"
     ========================================================= */
  var journey = $('#journey'), track = $('#roadTrack'), vp = $('.road-viewport'), car = $('#roadCar'), jbar = $('#jbar'), jsta = $('#jsta');
  if (journey && track) {
    var stas = $$('.sta', track), dist = 0, pinH = 0;
    function layoutJ() {
      dist = Math.max(0, track.scrollWidth - vp.clientWidth);
      pinH = $('.pin', journey).offsetHeight;
      journey.style.height = (pinH + dist) + 'px';
      onJ();
    }
    function onJ() {
      var top = journey.getBoundingClientRect().top;
      var k = dist ? clamp(-top / dist, 0, 1) : 0;
      track.style.transform = 'translate3d(' + (-k * dist).toFixed(1) + 'px,0,0)';
      var vw = vp.clientWidth, f = 0.06 + 0.5 * k;
      car.style.transform = 'translate3d(' + (k * dist + f * vw).toFixed(1) + 'px,0,0)';
      jbar.style.width = (k * 100) + '%';
      var sta = Math.round(k * 1500);
      jsta.textContent = 'STA ' + Math.floor(sta / 1000) + '+' + String(sta % 1000).padStart(3, '0');
      var bs = $('#bigSta'); if (bs) bs.textContent = Math.floor(sta / 1000) + '+' + String(sta % 1000).padStart(3, '0');
      var cx = vw * (0.06 + 0.5 * k) + 32, best = null, bd = 1e9;
      stas.forEach(function (s) { var r = s.getBoundingClientRect(), vr = vp.getBoundingClientRect(), d = Math.abs((r.left - vr.left + 28) - cx); if (d < bd) { bd = d; best = s; } });
      stas.forEach(function (s) { s.classList.toggle('act', s === best); });
    }
    window.addEventListener('scroll', onJ, { passive: true });
    window.addEventListener('resize', layoutJ);
    window.addEventListener('load', layoutJ);
    layoutJ();
  }

  /* =========================================================
     Project atlas
     ========================================================= */
  var C = { ae: '#5CC8FF', vpd: '#FF7A1A', ubco: '#C6F432' };
  var FIRM = { ae: 'Associated Engineering', vpd: 'Vancouver Pile Driving', ubco: 'UBCO / personal' };
  var PROJ = [
    { id: 'lajoie', f: 'ae', n: 'La Joie Dam Camp & Access Study', d: 'Sep – Nov 2025', pl: 'Lillooet to Gold Bridge (Road 40)', p: [567.4, 695], lm: false,
      b: ['Stitched 107 km of dashcam footage along Road 40 to show the project scope from a driver’s view', 'Built Civil 3D surfaces and orthographic reference drawings from client LiDAR data', 'Ran a visibility study of the Gun Lake airstrip to estimate how many days a year flights could operate', 'Simulated WB-20, WB-19 and WB-15 turning paths, then modelled a widening corridor and took off pavement quantities', 'Quantified signs and delineators, prepared conceptual drawings and documented my work in the feasibility report'] },
    { id: 'fvh1', f: 'ae', n: 'Fraser Valley Highway 1 Corridor Improvement Program', d: 'May – Dec 2025', pl: 'Abbotsford (McCallum & Clearbrook)', p: [589.2, 786.4], lm: true,
      b: ['Modelled sample lines, section views and pole bases for electrical and guide sign poles to BC MoTI standards', 'Produced complete soundwall drawing sets at the McCallum and Clearbrook interchanges', 'Calculated 2D quantities and updated linework to support cost estimates and material planning', 'Helped clean up CAD files and organize the Highway 1 Mainline East tender package'] },
    { id: 'h37', f: 'ae', n: 'Highway 37 Burrage Passing Lanes', d: 'Sep – Dec 2025', pl: 'Stewart–Cassiar Highway, northern BC', p: [353.7, 383.8], lm: false,
      b: ['Created a best-fit alignment and profile, assessed sightlines and completed the design criteria sheet', 'Modelled a corridor to locate the northbound and southbound passing lanes to the BC Supplement to TAC', 'Prepared conceptual design drawings'] },
    { id: 'no3', f: 'ae', n: 'Highway 1 at No. 3 Road Overheight Detection', d: 'Nov – Dec 2025', pl: 'Highway 1, Fraser Valley', p: [595.3, 783], lm: true,
      b: ['Prepared conceptual and detailed design drawings showing every pole base location', 'Created stripping corridors and surfaces'] },
    { id: 'foss', f: 'ae', n: 'Foss Bridge Replacement, Driftwood Road', d: 'May – Sep 2025', pl: 'Driftwood Road, northern BC', p: [436.2, 495.6], lm: false,
      b: ['Prepared detour and mainline detailed design drawings, including a WB-20 vehicle-tracking drawing', 'Designed and modelled barrier flares and a proposed ditch with an alignment, profile and corridor'] },
    { id: 'nautley', f: 'ae', n: 'Nautley River Bridge Rehabilitation', d: 'Jul – Aug 2025', pl: 'Nautley River, central BC', p: [508.3, 536.4], lm: false,
      b: ['Prepared detour detailed design drawings, including property acquisition plans'] },
    { id: 'mclennan', f: 'ae', n: 'McLennan River Bridge Replacement', d: 'Jun 2025', pl: 'Old Tête Jaune Cache Road', p: [668.7, 580.9], lm: false,
      b: ['Prepared detour drawings with vehicle-tracking paths for an intercity bus and an L5 logging truck', 'Created a surveyed original ground surface by stitching COGO points together'] },
    { id: 'iona', f: 'ae', n: 'Iona Island & NW Langley Wastewater Treatment Plants', d: 'May 2025', pl: 'Metro Vancouver', p: [559.2, 779.4], lm: true,
      b: ['Simulated MSU and pickup truck turning paths in Vehicle Tracking', 'Plotted vehicle-tracking drawings for stakeholder and design team review'] },
    { id: 'hwy3', f: 'ae', n: 'Highway 3 Emergency Response', d: 'Dec 2025', pl: 'Highway 3', p: null,
      b: ['Prepared emergency response drawings after a highway segment failure'] },
    { id: 'h97c', f: 'ae', n: 'Highway 97C Overpass Detour', d: 'Aug – Sep 2025', pl: 'Highway 97C', p: null,
      b: ['Built a Civil 3D survey base file and surface from client survey data', 'Prepared detour conceptual and detailed design drawings', 'Designed approach and opposing barrier flares to the BC MoT TAC supplement'] },
    { id: 'ave2', f: 'ae', n: '2nd Ave Off Ramp Widening', d: 'Aug 2025', pl: 'Off-ramp widening', p: null,
      b: ['Built an alignment and profile of the southbound off-ramp, including the bike lane and sidewalk, to complete the design criteria sheet'] },
    { id: 'fraser', f: 'vpd', n: 'Fraser River Bank Stabilization, Phase 1', d: 'Jan – Mar 2026', pl: 'City of Abbotsford', p: [586.5, 779], lm: true,
      b: ['Supervised the crew on site full time and coordinated daily tasks', 'Wrote daily reports, including issues and standbys', 'Processed RFQs and purchase orders with vendors and subcontractors', 'Tracked rock placed by calculating scow displacement before and after placement', 'Wrote the job history report for closeout'] },
    { id: 'drydock', f: 'vpd', n: 'Dry Dock Project', d: 'Apr – Aug 2026', pl: 'North Vancouver office', p: [563.3, 774.4], lm: true,
      b: ['Prepared job hazard analyses (JHAs) and safe job procedures (SJPs)', 'Supported incident investigations', 'Coordinated equipment communication'] },
    { id: 'cap', f: 'ubco', n: 'ENGR 499 Capstone: precast shear keys', d: 'Sep 2026 – Apr 2027', pl: 'UBC Okanagan, Kelowna', p: [681.9, 734.3], lm: false, link: 'capstone.html',
      b: ['Procurement and logistics lead on a six-person team, for Kassian Dyck & Associates', 'Final design issued Dec 2; specimens being cast by Dec 16, 2026', 'Shear testing planned for January 2027'] },
    { id: 'ids', f: 'ubco', n: 'IDS Retrofit House', d: 'Sep 2024 – Apr 2025', pl: 'Kelowna (UBCO student club)', p: [676, 741], lm: false,
      b: ['Structural Director for a net-zero, wildfire-resistant house retrofit', 'Ran gravity and wind load takedowns to the BC Building Code', 'Led the risk and hazard assessment; designed a deck and accessibility ramp'] },
    { id: 'bim', f: 'ubco', n: 'Home BIM Project', d: 'May – Aug 2024', pl: 'Burnaby (independent)', p: [566.8, 777.3], lm: true,
      b: ['Built a full Revit model of a house, including structural and architectural elements', 'Measured on site to draw floor plans and elevations from scratch', 'Produced a video walkthrough of the model'] }
  ];
  var pinsSvg = $('#mapPins'), plist = $('#plist'), det = $('#atlasDetail'), zoomBox = $('#mapZoom'), zoomBtn = $('#zoomBtn');
  if (pinsSvg) {
    var Z = { on: false, z: 1 }, filt = 'all', cur = null, pinG = {}, rows = {};
    PROJ.forEach(function (p) {
      if (p.p) {
        var g = el('g', { class: 'pin', tabindex: '0', role: 'button', 'aria-label': p.n + ', ' + p.pl }, pinsSvg);
        el('circle', { class: 'ring', r: 12, stroke: C[p.f] }, g);
        el('circle', { class: 'dot', r: 7, fill: C[p.f] }, g);
        var t = el('text', { x: 12, y: -10 }, g); t.textContent = p.n.length > 34 ? p.n.slice(0, 32) + '…' : p.n;
        g.style.transition = RM ? 'none' : 'transform 1.1s cubic-bezier(.7,0,.2,1), opacity .4s';
        g.addEventListener('click', function () { select(p.id); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(p.id); } });
        pinG[p.id] = g;
      }
      var li = document.createElement('li'); li.dataset.f = p.f;
      li.innerHTML = '<button type="button"><span class="sw" style="background:' + C[p.f] + '"></span><span>' + p.n + (p.p ? '' : ' <span class="yr">· not mapped</span>') + '</span><span class="yr">' + p.d.replace(/ – /, '–').replace(/(\w{3}) (\d{4})–(\w{3}) (\d{4})/, '$1 $2–$3 $4') + '</span></button>';
      li.firstChild.addEventListener('click', function () { select(p.id, true); });
      plist.appendChild(li); rows[p.id] = li;
    });
    function placePins() {
      PROJ.forEach(function (p) { if (pinG[p.id]) pinG[p.id].style.transform = 'translate(' + p.p[0] + 'px,' + p.p[1] + 'px) scale(' + (1 / Z.z).toFixed(4) + ')'; });
    }
    function zoom(on) {
      Z.on = on; Z.z = on ? 7 : 1;
      var W = zoomBox.clientWidth, H = zoomBox.clientHeight, cx = 576 / 900 * W, cy = 780 / 1000 * H;
      zoomBox.style.transform = on ? 'translate(' + (W / 2 - cx * Z.z) + 'px,' + (H / 2 - cy * Z.z) + 'px) scale(' + Z.z + ')' : '';
      zoomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      zoomBtn.textContent = on ? '⤢ Show all of BC' : '⌕ Zoom to Lower Mainland';
      placePins();
    }
    zoomBtn.addEventListener('click', function () { zoom(!Z.on); });
    window.addEventListener('resize', function () { if (Z.on) zoom(true); });
    function visibleList() { return PROJ.filter(function (p) { return filt === 'all' || p.f === filt; }); }
    function select(id, fromList) {
      var p = PROJ.filter(function (q) { return q.id === id; })[0]; if (!p) return; cur = id;
      if (p.p && p.lm && !Z.on) zoom(true); else if (p.p && !p.lm && Z.on) zoom(false);
      Object.keys(pinG).forEach(function (k) { pinG[k].classList.toggle('on', k === id); });
      Object.keys(rows).forEach(function (k) { rows[k].firstChild.setAttribute('aria-current', k === id ? 'true' : 'false'); });
      var tagc = p.f === 'ae' ? 'bp' : p.f === 'vpd' ? 'or' : 'lime';
      det.innerHTML = '<span class="tag ' + tagc + '">' + FIRM[p.f] + '</span><h3>' + p.n + '</h3><div class="meta"><span>' + p.d + '</span><span>' + p.pl + (p.p ? '' : ' · not mapped') + '</span></div><ul>' +
        p.b.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><div class="dnav"><button class="btn sm" type="button" data-step="-1" aria-label="Previous project">←</button><button class="btn sm" type="button" data-step="1" aria-label="Next project">→</button>' +
        (p.link ? '<a class="btn sm pri" href="' + p.link + '" data-label="Capstone">Open project <span class="ar">↗</span></a>' : '') + '</div>';
      $$('[data-step]', det).forEach(function (b) {
        b.addEventListener('click', function () {
          var L = visibleList(), i = L.map(function (q) { return q.id; }).indexOf(cur);
          select(L[(i + +b.dataset.step + L.length) % L.length].id, true);
        });
      });
      if (fromList && rows[id]) { var row = rows[id], box = plist; box.scrollTop = row.offsetTop - box.clientHeight / 2 + row.offsetHeight / 2; }
    }
    $$('.atlas [data-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        filt = b.dataset.f;
        $$('.atlas [data-f]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        PROJ.forEach(function (p) {
          var show = filt === 'all' || p.f === filt;
          rows[p.id].classList.toggle('hidden', !show);
          if (pinG[p.id]) pinG[p.id].classList.toggle('dim', !show);
        });
        var L = visibleList(); if (L.length && L.map(function (q) { return q.id; }).indexOf(cur) < 0) select(L[0].id, true);
      });
    });
    placePins(); select('lajoie');
  }

  /* =========================================================
     What I bring: draggable card slider
     ========================================================= */
  var bvp = $('#bringVp'), btr = $('#bringTrack');
  if (bvp && btr) {
    var cards = $$('.bcard', btr), bx = 0, bIdx = 0, drag = null;
    function maxShift() { return Math.max(0, btr.scrollWidth - bvp.clientWidth); }
    function setX(x, anim) { bx = clamp(x, -maxShift(), 0); btr.style.transition = anim && !RM ? 'transform .7s cubic-bezier(.2,.8,.2,1)' : 'none'; btr.style.transform = 'translate3d(' + bx + 'px,0,0)'; upd(); }
    function upd() {
      var pad = cards[0].offsetLeft, best = 0, bd = 1e9;
      cards.forEach(function (c, i) { var d = Math.abs(-(c.offsetLeft - pad) - bx); if (d < bd) { bd = d; best = i; } });
      if (Math.abs(bx + maxShift()) < 4) best = cards.length - 1;
      bIdx = best; $('#bCount').textContent = String(best + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
      var pr = $('#bProg'); pr.style.width = (100 / cards.length) + '%'; pr.style.left = (best * 100 / cards.length) + '%';
    }
    function go(i) { i = clamp(i, 0, cards.length - 1); var pad = cards[0].offsetLeft; setX(-(cards[i].offsetLeft - pad), true); bIdx = i; }
    $('#bPrev').addEventListener('click', function () { go(bIdx - 1); });
    $('#bNext').addEventListener('click', function () { go(bIdx >= cards.length - 1 || Math.abs(bx + maxShift()) < 4 ? 0 : bIdx + 1); });
    bvp.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(bIdx + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(bIdx - 1); } });
    bvp.addEventListener('pointerdown', function (e) { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, bx: bx, id: e.pointerId, moved: false }; });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) { drag.moved = true; try { bvp.setPointerCapture(drag.id); } catch (er) {} }
      if (drag.moved) setX(drag.bx + dx, false);
    });
    function endDrag() { if (!drag) return; var moved = drag.moved; drag = null; if (moved) go(bIdx); }
    window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
    bvp.addEventListener('dragstart', function (e) { e.preventDefault(); });
    window.addEventListener('resize', function () { go(bIdx); });
    upd();
  }

  /* =========================================================
     Curve lab: R = V^2 / 127(e + f)
     ========================================================= */
  var cs = $('#curveSvg');
  if (cs) {
    var FV = { 30: .20, 40: .18, 50: .16, 60: .15, 70: .14, 80: .14, 90: .13, 100: .12, 110: .11, 120: .09 };
    var cV = $('#cV'), cE = $('#cE'), K = 0.29, X0 = 70, Y0 = 420;
    // grid
    var grid = el('g', { stroke: '#1B232D', 'stroke-width': 1 }, cs);
    for (var gx = X0; gx <= 600; gx += 100 * K) el('line', { x1: gx, y1: 0, x2: gx, y2: 460 }, grid);
    for (var gy = Y0; gy >= 0; gy -= 100 * K) el('line', { x1: 0, y1: gy, x2: 600, y2: gy }, grid);
    var roadBase = el('path', { fill: 'none', stroke: '#2A333F', 'stroke-width': 18, 'stroke-linecap': 'round' }, cs);
    var roadMid = el('path', { fill: 'none', stroke: '#FFB547', 'stroke-width': 1.6, 'stroke-dasharray': '7 7' }, cs);
    var radLine = el('line', { stroke: '#FF7A1A', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, cs);
    var cen = el('circle', { r: 4, fill: '#FF7A1A' }, cs);
    var radTxt = el('text', { fill: '#EEEAE2', 'font-family': 'JetBrains Mono, monospace', 'font-size': 13 }, cs);
    var pcTxt = el('text', { fill: '#9AA4AF', 'font-family': 'JetBrains Mono, monospace', 'font-size': 10.5, 'letter-spacing': 1 }, cs);
    var carG = el('g', {}, cs); el('rect', { x: -9, y: -5, width: 18, height: 10, rx: 3, fill: '#FF7A1A', stroke: '#0B0E12', 'stroke-width': 1.5 }, carG); el('rect', { x: 5, y: -3, width: 3, height: 6, fill: '#FFF6D6' }, carG);
    var sb = el('g', { 'font-family': 'JetBrains Mono, monospace', 'font-size': 10, fill: '#9AA4AF' }, cs);
    el('line', { x1: 430, y1: 440, x2: 430 + 100 * K, y2: 440, stroke: '#EEEAE2', 'stroke-width': 2 }, sb);
    var sbt = el('text', { x: 430 + 100 * K + 8, y: 444 }, sb); sbt.textContent = '100 m · grid 100 m';
    el('text', { x: 16, y: 26, fill: '#9AA4AF', 'font-family': 'JetBrains Mono, monospace', 'font-size': 10.5, 'letter-spacing': 1.5 }, cs).textContent = 'PLAN VIEW · DRAWN TO SCALE';
    var arcLen = 0, R = 0, V = 100, carT = 0, lastN = performance.now();
    function calc() {
      V = +cV.value; var e = +cE.value / 100, f = FV[V];
      R = V * V / (127 * (e + f));
      $('#oV').textContent = V + ' km/h'; $('#oE').textContent = cE.value + '%';
      $('#kR').textContent = Math.round(R) + ' m'; $('#kF').textContent = f.toFixed(2);
      var arc = Math.PI * R / 2, tt = arc / (V / 3.6);
      $('#kT').textContent = tt.toFixed(1) + ' s';
      var r = R * K, cx = X0, cy = Y0 - r;
      var d = 'M0 ' + Y0 + ' L' + X0 + ' ' + Y0 + ' A' + r + ' ' + r + ' 0 0 0 ' + (X0 + r) + ' ' + (Y0 - r) + ' L' + (X0 + r) + ' -20';
      // arc goes from bottom (heading east) curving up (heading north): centre is above start
      d = 'M0 ' + Y0 + ' L' + X0 + ' ' + Y0 + ' A' + r + ' ' + r + ' 0 0 0 ' + (X0 + r) + ' ' + (Y0 - r) + ' L' + (X0 + r) + ' -20';
      roadBase.setAttribute('d', d); roadMid.setAttribute('d', d);
      cen.setAttribute('cx', cx); cen.setAttribute('cy', cy);
      var mx = cx + r * Math.cos(Math.PI / 4), my = cy + r * Math.sin(Math.PI / 4);
      radLine.setAttribute('x1', cx); radLine.setAttribute('y1', cy); radLine.setAttribute('x2', mx); radLine.setAttribute('y2', my);
      radTxt.setAttribute('x', Math.min(cx + 10, 470)); radTxt.setAttribute('y', Math.max(cy - 10, 44));
      radTxt.textContent = 'R = ' + Math.round(R) + ' m';
      pcTxt.setAttribute('x', X0 - 8); pcTxt.setAttribute('y', Y0 + 26); pcTxt.textContent = 'BC';
      arcLen = roadMid.getTotalLength();
    }
    function carLoop(n) {
      var dt = Math.min(0.05, (n - lastN) / 1000); lastN = n;
      if (arcLen) {
        // time-lapse: 1 px of path per (V/3.6)/K... scaled so speed is visible
        carT = (carT + dt * (V / 3.6) * K * 1.6) % arcLen;
        var p = roadMid.getPointAtLength(carT), p2 = roadMid.getPointAtLength(Math.min(arcLen, carT + 1));
        var a = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI;
        carG.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + a.toFixed(1) + ')');
      }
      requestAnimationFrame(carLoop);
    }
    cV.addEventListener('input', calc); cE.addEventListener('input', calc);
    calc(); if (!RM) requestAnimationFrame(carLoop); else { var p0 = roadMid.getPointAtLength(arcLen / 2); carG.setAttribute('transform', 'translate(' + p0.x + ' ' + p0.y + ')'); }
  }

  /* =========================================================
     Toolkit filter
     ========================================================= */
  $$('.toolkit [data-t]').forEach(function (b) {
    if (b.tagName !== 'BUTTON') return;
    b.addEventListener('click', function () {
      var t = b.dataset.t;
      $$('.toolkit button[data-t]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      $$('#chips .chip').forEach(function (c, i) {
        var on = t === 'all' || c.dataset.t === t;
        c.classList.toggle('off', !on); c.classList.toggle('hit', on && t !== 'all');
        c.style.transitionDelay = RM ? '0s' : (i * 0.015) + 's';
      });
    });
  });

  /* =========================================================
     Career route: drive along with scroll
     ========================================================= */
  var route = $('#route');
  if (route) {
    var rp = $('#routeDone'), rcar = $('#routeCar'), L = rp.getTotalLength(), steps = $$('.steps li', route);
    rp.style.strokeDasharray = L; rp.style.strokeDashoffset = L;
    function onR() {
      var r = route.getBoundingClientRect(), k = clamp((innerHeight * 0.85 - r.top) / (innerHeight * 0.6), 0, 1);
      rp.style.strokeDashoffset = L * (1 - k);
      var p = rp.getPointAtLength(L * k); rcar.setAttribute('cx', p.x); rcar.setAttribute('cy', p.y);
      steps.forEach(function (s, i) { s.classList.toggle('on', k >= i / (steps.length - 1) - 0.02); });
    }
    window.addEventListener('scroll', onR, { passive: true }); onR();
  }

  /* =========================================================
     Off the clock
     ========================================================= */
  // hiking
  var hp = $('#hikePath'), hd = $('#hikeDone'), hiker = $('#hiker'), hb = $('#hikeBtn');
  if (hp) {
    var HL = hp.getTotalLength(), summit = 0, hk = 0, best = 1e9;
    for (var s2 = 0; s2 <= HL; s2 += 1) { var q = hp.getPointAtLength(s2); if (q.y < best) { best = q.y; summit = s2; } }
    hd.style.strokeDasharray = HL;
    function setHike(k) { hk = k; hd.style.strokeDashoffset = HL - HL * k; var q = hp.getPointAtLength(HL * k); hiker.setAttribute('cx', q.x); hiker.setAttribute('cy', q.y); }
    setHike(0);
    hb.addEventListener('click', function () {
      if (hk > 0.99) { tween(900, function (k) { setHike(1 - k); }, function () { hb.textContent = 'Climb ↗'; }); return; }
      hb.disabled = true;
      var from = hk;
      tween(2600, function (k) { setHike(from + (1 - from) * k); }, function () { hb.disabled = false; hb.textContent = 'Head back ↙'; HQ.toast('Trail complete. Time to reset'); });
    });
  }
  // weightlifting
  var pb = $('#plateBtn');
  if (pb) {
    var PL = [{ kg: 20, h: 56, w: 12, c: '#5CC8FF' }, { kg: 20, h: 56, w: 12, c: '#5CC8FF' }, { kg: 15, h: 48, w: 10, c: '#FFB547' }, { kg: 10, h: 40, w: 9, c: '#3DDC97' }, { kg: 5, h: 30, w: 7, c: '#EEEAE2' }];
    var nP = 0, gl = $('#platesL'), gr = $('#platesR');
    function drawPlates() {
      gl.innerHTML = gr.innerHTML = ''; var xl = 60, xr = 240, kg = 20;
      for (var i = 0; i < nP; i++) {
        var p = PL[i]; kg += 2 * p.kg;
        xl -= p.w + 1; el('rect', { x: xl, y: 60 - p.h / 2, width: p.w, height: p.h, rx: 2, fill: p.c }, gl);
        el('rect', { x: xr + 8 + 1, y: 60 - p.h / 2, width: p.w, height: p.h, rx: 2, fill: p.c }, gr); xr += p.w + 1;
      }
      $('#liftKg').textContent = kg + ' kg';
      pb.textContent = nP >= PL.length ? '↺ Reset' : '+ Add plates';
    }
    pb.addEventListener('click', function () {
      if (nP >= PL.length) { nP = 0; drawPlates(); return; }
      nP++; drawPlates();
      if (nP === PL.length) HQ.toast($('#liftKg').textContent + '. Small, consistent gains');
    });
    drawPlates();
  }
  // finance: compounding vs. contributions
  var fy = $('#finY');
  if (fy) {
    function fin() {
      var Y = +fy.value, r = 0.06 / 12, n = Y * 12, Wd = 300, Ht = 110, pts = [], base = [];
      var fvMax = (Math.pow(1 + r, n) - 1) / r;
      for (var m = 0; m <= n; m += Math.max(1, Math.floor(n / 80))) {
        var fv = (Math.pow(1 + r, m) - 1) / r, x2 = m / n * Wd;
        pts.push(x2.toFixed(1) + ',' + (Ht - fv / fvMax * (Ht - 6)).toFixed(1));
        base.push(x2.toFixed(1) + ',' + (Ht - m / fvMax * (Ht - 6)).toFixed(1));
      }
      pts.push(Wd + ',' + (6).toFixed(1)); base.push(Wd + ',' + (Ht - n / fvMax * (Ht - 6)).toFixed(1));
      $('#finLine').setAttribute('d', 'M' + pts.join(' L'));
      $('#finArea').setAttribute('d', 'M' + pts.join(' L') + ' L' + Wd + ',' + Ht + ' L0,' + Ht + 'Z');
      $('#finBase').setAttribute('d', 'M' + base.join(' L'));
      $('#finO').textContent = Y + (Y === 1 ? ' yr' : ' yrs') + ' · ×' + (fvMax / n).toFixed(2);
    }
    fy.addEventListener('input', fin); fin();
  }
})();
