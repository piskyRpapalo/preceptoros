// solar_scene.js · the full-screen scene behind the cover and Business (Sovereign 2026-12-16): a horizon, three rows of
// solar panel silhouettes in depth, and a light that crosses the scene as the page is read. It is a picture, not a
// gauge: it says nothing about how much the panels produce. As the page scrolls the sun crosses its arc, its glint runs
// over the plates and the three rows part slightly by depth (parallax). Colours come from the page's text colour and the house bands
// (house_bands.js); the scene is aria-hidden and sits behind the text. Reduced motion: the light stays still at its
// resting place and nothing moves. Only transform moves. No clock, no network, no randomness.
(function (root) {
  'use strict';
  var doc = root.document, NS = 'http://www.w3.org/2000/svg';
  if (!doc || doc.querySelector('.solar-scene')) { return; }
  function el(name, attrs, parent) {
    var e = doc.createElementNS(NS, name);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) { parent.appendChild(e); }
    return e;
  }
  // One panel: a tilted plate on a short post, with its cell lines only in the nearest row.
  function panel(g, x, y, s, cells) {
    var w = 120 * s, h = 54 * s, lean = 26 * s;
    el('polygon', { points: [x, y, x + w, y, x + w + lean, y - h, x + lean, y - h].join(' '), class: 'ss-plate' }, g);
    if (cells) {
      for (var i = 1; i < 4; i++) { var f = i / 4; el('line', { x1: x + w * f, y1: y, x2: x + w * f + lean, y2: y - h, class: 'ss-cell' }, g); }
      el('line', { x1: x + lean / 2, y1: y - h / 2, x2: x + w + lean / 2, y2: y - h / 2, class: 'ss-cell' }, g);
    }
    el('line', { x1: x + w / 2 + lean / 2, y1: y - h / 2, x2: x + w / 2 + lean / 2, y2: y + 30 * s, class: 'ss-post' }, g);
  }
  var wrap = doc.createElement('div');
  wrap.className = 'solar-scene'; wrap.setAttribute('aria-hidden', 'true');
  var svg = el('svg', { viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMax slice', focusable: 'false' });
  var defs = el('defs', {}, svg), grad = el('radialGradient', { id: 'ss-glow' }, defs);
  el('stop', { offset: '0', class: 'ss-glow-in' }, grad); el('stop', { offset: '.45', class: 'ss-glow-mid' }, grad); el('stop', { offset: '1', class: 'ss-glow-out' }, grad);
  var dawn = el('linearGradient', { id: 'ss-dawn', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: '0', class: 'ss-glow-out' }, dawn); el('stop', { offset: '.62', class: 'ss-dawn-mid' }, dawn); el('stop', { offset: '.66', class: 'ss-glow-out' }, dawn);
  var shine = el('linearGradient', { id: 'ss-shine', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
  el('stop', { offset: '0', class: 'ss-glow-out' }, shine); el('stop', { offset: '.5', class: 'ss-shine-in' }, shine); el('stop', { offset: '1', class: 'ss-glow-out' }, shine);
  el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'url(#ss-dawn)', class: 'ss-sky' }, svg);
  var light = el('g', { class: 'ss-light' }, svg);
  el('circle', { cx: 0, cy: 300, r: 420, fill: 'url(#ss-glow)' }, light);
  el('circle', { cx: 0, cy: 300, r: 46, class: 'ss-disc' }, light);
  // The horizon: two ridges, the farther one paler, and the line where land meets sky.
  var back = el('g', { class: 'ss-back' }, svg);
  el('path', { d: 'M0 540 C 220 500 360 530 560 508 S 900 470 1120 500 S 1420 520 1600 492 L1600 600 L0 600 Z', class: 'ss-ridge ss-ridge-far' }, back);
  el('path', { d: 'M0 560 C 180 520 300 548 470 530 S 820 500 980 522 S 1320 540 1600 512 L1600 900 L0 900 Z', class: 'ss-ridge' }, svg);
  el('line', { x1: 0, y1: 586, x2: 1600, y2: 586, class: 'ss-horizon' }, svg);
  // Three rows, far to near: smaller, fainter and denser in the distance.
  // Three rows, far to near: smaller, fainter and denser in the distance; each drifts at its own depth as you scroll.
  var clip = el('clipPath', { id: 'ss-plates' }, defs), rows = [];
  [{ y: 618, s: 0.42, gap: 74, cls: 'ss-far', depth: 0.015 }, { y: 700, s: 0.7, gap: 118, cls: 'ss-mid', depth: 0.035 }, { y: 830, s: 1.15, gap: 196, cls: 'ss-near', depth: 0.07 }].forEach(function (row, r) {
    var g = el('g', { class: 'ss-row ' + row.cls }, svg); rows.push([g, row.depth]);
    for (var x = -60 + r * 37; x < 1640; x += row.gap) {
      panel(g, x, row.y, row.s, r === 2);
      if (r) { var w = 120 * row.s, h = 54 * row.s, lean = 26 * row.s; el('polygon', { points: [x, row.y, x + w, row.y, x + w + lean, row.y - h, x + lean, row.y - h].join(' ') }, clip); }
    }
  });
  // The glint: a band of the same light, seen only on the plates of the two nearer rows, crossing them with the sun.
  var glint = el('g', { 'clip-path': 'url(#ss-plates)', class: 'ss-glint' }, svg), sheen = el('g', {}, glint);
  el('rect', { x: -160, y: 560, width: 320, height: 340, fill: 'url(#ss-shine)', transform: 'skewX(-24)' }, sheen);
  var haze = el('g', { class: 'ss-sheen' }, svg);
  el('ellipse', { cx: 0, cy: 700, rx: 300, ry: 170, fill: 'url(#ss-glow)', class: 'ss-band' }, haze);
  wrap.appendChild(svg);
  doc.body.insertBefore(wrap, doc.body.firstChild);

  var door = doc.querySelector('.home-business .home-door-link');
  var mq = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null, queued = false, REST = 0.62;
  // place(k, y) → the sun at fraction k of its arc (0 left, 1 right); rows shifted by their depth for a scroll of y px.
  function place(k, y) {
    var x = 160 + k * 1280, h = 300 - Math.sin(k * Math.PI) * 140, t = 'translate(' + x.toFixed(1) + ' 0)';
    if (door) {
      door.style.setProperty('--door-sun-x', (k * 100).toFixed(1) + '%');
      door.style.setProperty('--door-dusk', (k * 23).toFixed(1) + '%');
    }
    light.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (h - 300).toFixed(1) + ')');
    sheen.setAttribute('transform', t); haze.setAttribute('transform', t);
    rows.forEach(function (r) { r[0].setAttribute('transform', 'translate(0 ' + (-Math.min(60, (y || 0) * r[1])).toFixed(1) + ')'); });
    back.setAttribute('transform', 'translate(0 ' + (-Math.min(20, (y || 0) * 0.006)).toFixed(1) + ')');
  }
  function frame() {
    queued = false;
    if (mq && mq.matches) { place(REST); return; }
    var max = Math.max(1, doc.documentElement.scrollHeight - root.innerHeight);
    place(Math.min(1, Math.max(0, root.scrollY / max)) * 0.85 + 0.05, root.scrollY);
  }
  function ask() { if (!queued) { queued = true; root.requestAnimationFrame(frame); } }
  root.addEventListener('scroll', ask, { passive: true });
  root.addEventListener('resize', ask);
  if (mq && mq.addEventListener) { mq.addEventListener('change', ask); }
  place(REST); wrap.dataset.ready = '1'; frame();
  // Cover films: play once, silently; on blocked decode or reduced motion the drawn cards stay intact.
  if (mq && !mq.matches) {
    doc.querySelectorAll('.home-motion').forEach(function (film) {
      if (!film.canPlayType('video/webm; codecs="vp9"')) { return; }
      film.addEventListener('ended', function () { film.hidden = true; }, { once: true });
      mq.addEventListener('change', function (event) {
        if (event.matches && film.hasAttribute('src')) {
          film.hidden = true; film.pause(); film.removeAttribute('src'); film.load();
        }
      });
      film.muted = true;
      film.src = film.dataset.motion;
      film.play().then(function () { if (!mq.matches) { film.hidden = false; } }, function () {});
    });
  }
  root.AtlasSolarScene = { place: place, REST: REST };
}(window));
