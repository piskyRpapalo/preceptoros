// brand.js · the «Volume» button beside the PreceptorOS mark (SOLAR-D2-WEB-SHELL-01, 2026-12-16). Nothing happens until
// the person presses it: then the crab with volume (crab-volume.svg, same origin) replaces the flat one and its parts
// part slightly by depth under the pointer, with a small tilt. Pressing again brings the flat crab back. With reduced
// motion the button does nothing and stays hidden (brand.css): the flat crab is the only crab. No loop, no clock.
(function (root) {
  'use strict';
  var doc = root.document, btn = doc.querySelector('.ps-volume'), slot = doc.querySelector('.ps-brand .ps-crab');
  if (!btn || !slot) { return; }
  var mq = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null, flat = slot.innerHTML, vol = null, svg = null;
  function calm() { return !!(mq && mq.matches); }
  function set(on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (!on || !vol) { slot.innerHTML = flat; svg = null; return; }
    slot.innerHTML = vol; svg = slot.querySelector('svg'); svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('role');
  }
  // tilt(x, y) → x, y in -1..1 from the crab's centre: the svg turns at most 12°, each layer moves by its depth.
  function tilt(x, y) {
    if (!svg) { return; }
    svg.style.transform = 'perspective(160px) rotateY(' + (x * 12).toFixed(1) + 'deg) rotateX(' + (-y * 12).toFixed(1) + 'deg)';
    [].forEach.call(svg.querySelectorAll('[data-depth]'), function (g) { var d = +g.getAttribute('data-depth'); g.style.transform = 'translate(' + (x * d * 1.6).toFixed(2) + 'px,' + (y * d * 1.6).toFixed(2) + 'px)'; });
  }
  btn.addEventListener('click', function () {
    if (calm()) { set(false); return; }
    if (btn.getAttribute('aria-pressed') === 'true') { set(false); return; }
    if (vol) { set(true); return; }
    btn.disabled = true;
    root.fetch('/assets/crab-volume.svg', { credentials: 'omit' }).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.text(); }).then(function (t) {
      if (!/^<svg[\s\S]*<\/svg>\s*$/.test(t) || /<script|\son\w+=/i.test(t)) { throw new Error('unexpected'); }
      vol = t; btn.disabled = false; set(true);
    }, function () { btn.disabled = false; btn.setAttribute('aria-pressed', 'false'); btn.title = 'The crab with volume could not be loaded'; });
  });
  doc.addEventListener('pointermove', function (e) {
    if (!svg || calm()) { return; }
    var r = slot.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    tilt(Math.max(-1, Math.min(1, (e.clientX - cx) / 240)), Math.max(-1, Math.min(1, (e.clientY - cy) / 240)));
  }, { passive: true });
  if (mq && mq.addEventListener) { mq.addEventListener('change', function () { if (calm()) { set(false); } }); }
  root.AtlasBrand = { tilt: tilt, set: set };
}(window));
