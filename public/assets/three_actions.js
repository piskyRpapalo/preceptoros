// Four actions (WEB-FOUR-DOORS-01): PWA · Download App (Android / Ubuntu / Windows) · Update App · Create Companion
// (create_companion.js, its own panel). Only the four ids below exist in #four-actions.
// Every sentence is what was measured, with its date; what was not is NO_DATA with its cause. This page never says it
// sees an installed app: a browser cannot prove that (except this web, installed as a PWA: display-mode standalone).
// Nothing downloads or installs without the person's click. Reuses PreceptorPwa (pwa.js) for the browser's offer.
(function () {
  'use strict';
  var box = document.getElementById('four-actions');
  if (!box) return;
  var P = {};
  ['android', 'ubuntu', 'windows'].forEach(function (os) {
    P[os] = { name: os, get: { lines: ['Public app downloads have been retired.'] },
      update: { lines: ['Use only your existing trusted installation and retain local data.'] } };
  });
  var mode = null, os = null;
  var panel = document.getElementById('ta-panel'), out = document.getElementById('ta-out'), legend = document.getElementById('ta-legend');
  var btn = { app: document.getElementById('ta-app'), update: document.getElementById('ta-update') };
  var pwa = document.getElementById('ta-pwa'), pwaSay = document.getElementById('ta-pwa-say');

  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function paint() {
    out.replaceChildren();
    if (!os) { out.append(el('p', 'Choose your system.')); return; }
    var c = P[os][mode];
    out.append(el('h3', P[os].name + (mode === 'update' ? ' · update' : ' · get the app')));
    c.lines.forEach(function (l) { out.append(el('p', l)); });
    if (c.link) {
      var a = el('a', c.link[1], 'ta-get'); a.href = c.link[0];
      if (c.download) { a.setAttribute('download', ''); a.type = 'application/vnd.android.package-archive'; }
      out.append(el('p')); out.lastChild.append(a);
    }
    if (c.sha) { var s = el('p', 'SHA-256 ', 'ta-sha'); s.append(el('code', c.sha)); out.append(s); }
    if (c.run) { var r = el('p', 'Then run: '); r.append(el('code', c.run)); out.append(r); }
  }
  // open('get' | 'update'): the same button again closes the panel; the other switches it.
  function open(m) {
    mode = mode === m && !panel.hidden ? null : m;
    panel.hidden = !mode;
    btn.app.setAttribute('aria-expanded', String(mode === 'get'));
    btn.update.setAttribute('aria-expanded', String(mode === 'update'));
    if (!mode) return;
    legend.textContent = mode === 'get' ? 'App for which system?' : 'Update the app on which system?';
    paint();
    var first = panel.querySelector('input:checked') || panel.querySelector('input');
    if (first) first.focus();
  }
  btn.app.addEventListener('click', function () { open('get'); });
  btn.update.addEventListener('click', function () { open('update'); });
  panel.addEventListener('change', function (e) { if (e.target && e.target.name === 'ta-os') { os = e.target.value; paint(); } });

  function pwaState() {
    var W = window.PreceptorPwa;
    if (W && W.instalada()) { pwa.disabled = true; pwaSay.textContent = 'You are using it installed now.'; return; }
    if (W && W.instalable()) { pwa.disabled = false; pwaSay.textContent = 'Your browser offers to install it. Nothing installs until you confirm.'; return; }
    pwa.disabled = true;
    pwaSay.textContent = navigator.standalone === false
      ? 'On iPhone or iPad: Share › Add to Home Screen.'
      : 'Your browser has not offered to install it here (NO_DATA). Its menu may have “Install app”.';
  }
  pwa.addEventListener('click', function () {
    if (!window.PreceptorPwa) return;
    window.PreceptorPwa.instala().then(function (ok) { pwaSay.textContent = ok ? 'Installed by your browser.' : 'Not installed: you said no, or the browser did not ask.'; });
  });
  addEventListener('pwa-oferta', pwaState);
  pwaState();
  box.hidden = false;
})();
