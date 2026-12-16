// business.js · draws the Loratelier catalog by function from the one public contract (model_card.js reads
// /models/catalog.json) and runs the page's instruments (Sovereign 2026-12-16, IDENTITY MOTION PASS: «motion =
// instrumentation, not theatre»). Every effect is once or tied to scroll, dry-eased, transform/opacity/clip-path only:
//   · tones: one IntersectionObserver writes the section's tone on <body> (business.css mixes the house bands);
//   · field: a 1 px dot field drifts at 12 % of scroll speed; a 2 px reading bar scales with the page's progress;
//   · hero: when you leave it, the title settles to 0.85 and 0.98 scale, once;
//   · cards are scanned once as they enter (a thin line crosses them; no word or figure is ever hidden); their evidence bars grow to the exact shares already in the
//     card (878/881 and 881/881); the digest is revealed left to right from its real characters, never invented ones;
//   · «How to read a card» lights the state at the reading line and dims the others by opacity only;
//   · the pillar numerals drift a little against their text; the solar section warms with its visibility; the
//     telemetry section draws one hairline tick when it first enters.
// With reduced motion none of this runs: the background stays paper, the field and the bar stay still, cards and bars
// are drawn at rest, and every word is readable. Nothing is fetched beyond the catalog.
(function (root) {
  'use strict';
  var doc = root.document, MC = root.AtlasModelCard;
  if (!doc) { return; }
  var still = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var calm = function () { return !!still.matches; };
  var IO = root.IntersectionObserver;
  // cards: print once, bars once, digest reveal once (business only; Community draws the same cards at rest). A clipped
  // card is invisible to IntersectionObserver, so the watch is on its slot (never clipped) and, once printed, on its
  // evidence block.
  function instrument(slot) {
    var cards = [].slice.call(slot.querySelectorAll('.mc'));
    if (calm() || !IO || !cards.length) { return; }
    cards.forEach(function (c) { c.dataset.printCount = '0'; c.classList.add('mc-pending'); var ev = c.querySelector('.mc-evidence'); if (ev) { ev.dataset.bars = 'rest'; } });
    var bars = new IO(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || e.target.dataset.bars !== 'rest') { return; }
        var ev = e.target; ev.dataset.bars = 'go'; bars.unobserve(ev);
        root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { ev.querySelectorAll('.mc-fill').forEach(function (f) { f.style.transform = 'scaleX(' + f.dataset.share + ')'; }); }); });
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    var seen = new IO(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; } seen.unobserve(e.target);
        cards.forEach(function (c) {
          if (c.dataset.printCount !== '0') { return; }
          c.dataset.printCount = '1'; c.style.setProperty('--mc-h', c.offsetHeight + 'px'); c.classList.remove('mc-pending'); c.classList.add('mc-printed'); reveal(c);
          var ev = c.querySelector('.mc-evidence'); if (ev) { bars.observe(ev); }
        });
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    seen.observe(slot);
  }
  // the digest's real characters appear left to right in ~150 ms; the final text is exactly the truncated hash
  function reveal(card) {
    var code = card.querySelector('.mc-hash code'); if (!code) { return; }
    var real = code.textContent, n = 0, steps = Math.min(real.length, 15), per = Math.ceil(real.length / steps);
    code.dataset.final = real;
    (function tick() { n = Math.min(real.length, n + per); code.textContent = real.slice(0, n) + real.slice(n).replace(/[^…]/g, '·'); if (n < real.length) { root.setTimeout(tick, 10); } }());
  }
  if (MC) {
    [].forEach.call(doc.querySelectorAll('.biz-cards[data-function]'), function (slot) {
      var fn = slot.dataset.function;
      MC.mount(slot, function (m) { return m.function === fn; }, { level: 4 }).then(function () { instrument(slot); });
    });
  }
  var links = {}; [].forEach.call(doc.querySelectorAll('.biz-index a[href^="#"]'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
  function show(sec) {
    doc.body.dataset.tone = calm() ? 'paper' : (sec.dataset.tone || 'paper');
    Object.keys(links).forEach(function (id) { if (id === sec.id) { links[id].setAttribute('aria-current', 'true'); } else { links[id].removeAttribute('aria-current'); } });
  }
  var secs = [].slice.call(doc.querySelectorAll('main [data-tone]'));
  if (IO && secs.length) {
    var io = new IO(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); } }); }, { rootMargin: '-40% 0px -59% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }
  if (still.addEventListener) { still.addEventListener('change', function () { if (calm()) { doc.body.dataset.tone = 'paper'; reset(); } }); }
  // The direct model test (SOLAR-D3) loads when its section comes near, or when focus or a link reaches it: a visitor
  // who reads only the story pays nothing for it (web_shell_browser.mjs initial-load budget). In order, once.
  var trial = doc.getElementById('trial');
  if (trial && trial.dataset.load) {
    var srcs = trial.dataset.load.split(' '), started = false;
    var go = function () {
      if (started) { return; } started = true;
      (function next(k) { if (k >= srcs.length) { var w = trial.querySelector('.tr-wait'); if (w) { w.remove(); } return; } var sc = doc.createElement('script'); sc.src = srcs[k]; sc.onload = function () { next(k + 1); }; sc.onerror = function () { var w = trial.querySelector('.tr-wait'); if (w) { w.textContent = 'NO_DATA · the test could not load (' + srcs[k] + ').'; } }; doc.head.appendChild(sc); }(0));
    };
    root.AtlasTrialLoad = go; // help.js opens the test in its window and starts the same loader
    if (IO) { var near = new IO(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { near.disconnect(); go(); } }, { rootMargin: '600px 0px' }); near.observe(trial); } else { go(); }
    doc.getElementById('try').addEventListener('focusin', go);
    if (root.location.hash === '#try') { go(); }
    root.addEventListener('hashchange', function () { if (root.location.hash === '#try') { go(); } });
  }
  if (calm() || !IO) { return; }
  doc.body.classList.add('biz-live');
  // hero: settle once when you leave it
  var hero = doc.querySelector('.biz-hero');
  if (hero) { var ho = new IO(function (es) { es.forEach(function (e) { if (!e.isIntersecting && e.boundingClientRect.top < 0) { hero.classList.add('is-past'); ho.disconnect(); } }); }); ho.observe(hero); }
  // How to read a card: the state at the reading line is lit
  var dts = [].slice.call(doc.querySelectorAll('.biz-legend dt'));
  if (dts.length) {
    doc.querySelector('.biz-legend').classList.add('is-spy');
    var lo = new IO(function (es) { es.forEach(function (e) { if (!e.isIntersecting) { return; } dts.forEach(function (dt) { var on = dt === e.target; dt.classList.toggle('is-on', on); dt.nextElementSibling.classList.toggle('is-on', on); }); }); }, { rootMargin: '-45% 0px -50% 0px' });
    dts.forEach(function (dt) { lo.observe(dt); }); dts[0].classList.add('is-on'); dts[0].nextElementSibling.classList.add('is-on');
  }
  // solar warmth follows its visibility; telemetry ticks once
  var solar = doc.getElementById('solar'), tele = doc.getElementById('telemetry');
  if (solar) { var steps = []; for (var i = 0; i <= 10; i++) { steps.push(i / 10); } new IO(function (es) { es.forEach(function (e) { solar.style.setProperty('--glow', String(Math.round(e.intersectionRatio * 100) / 100)); }); }, { threshold: steps }).observe(solar); }
  if (tele) { var to = new IO(function (es) { es.forEach(function (e) { if (e.isIntersecting) { tele.classList.add('is-ticked'); to.disconnect(); } }); }, { threshold: 0.35 }); to.observe(tele); }
  // one passive scroll loop: the field drifts at 12 %, the reading bar scales, the numerals drift against their text
  var field = doc.querySelector('.biz-field'), bar = doc.querySelector('.biz-progress'), nums = [].slice.call(doc.querySelectorAll('.biz-num')), queued = false;
  function frame() {
    queued = false; if (calm()) { return; }
    var y = root.scrollY || 0, max = Math.max(1, doc.documentElement.scrollHeight - root.innerHeight), vh = root.innerHeight;
    if (field) { field.style.transform = 'translate3d(0,' + (-((y * 0.12) % 24)).toFixed(2) + 'px,0)'; }
    if (bar) { bar.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')'; }
    nums.forEach(function (n) { var r = n.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) { return; } n.style.transform = 'translate3d(0,' + Math.max(-8, Math.min(8, (r.top - vh / 2) * -0.04)).toFixed(1) + 'px,0)'; });
  }
  function reset() { [field, bar].concat(nums).forEach(function (x) { if (x) { x.style.transform = ''; } }); doc.body.classList.remove('biz-live'); }
  root.addEventListener('scroll', function () { if (!queued) { queued = true; root.requestAnimationFrame(frame); } }, { passive: true });
  frame();
}(window));
