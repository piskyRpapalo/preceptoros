// The access kit (Sovereign 2026-12-13: «optimizaciones de juegos triple A, basado en nuestras bases de accesibilidad»).
// What the best console games do, fitted to this web game and its laws (44 px targets, keyboard, spoken world, no clock):
//   · presets, as The Last of Us Part II offers them: one press sets everything recommended for vision, motor or calm
//     play, and each option can still be changed alone afterwards;
//   · offered on the first screen, before any play (Xbox Accessibility Guidelines 112: accessibility settings are the
//     first thing a player can set), and again in Settings › Access;
//   · Calm motion (XAG 117, motion settings): every animation and transition stops, and every piece of the game that asks
//     the browser «prefers reduced motion?» hears yes, so the map's own animations rest too;
//   · Bigger buttons (XAG 107, input): every control at least 56 px; Strong contrast (XAG 102): outlined controls, a
//     clearer map; the spoken world (sound_first.js) is the vision preset's voice.
// One choice per device (localStorage), shared by the landing and the map; nothing is sent. This file runs first on
// both pages, before any style or script, so the page never paints or animates once against the player's choice.
(function (root) {
  'use strict';
  var KEY = 'preceptoros.access', VOICE = 'preceptoros.audio-only';
  var OPTIONS = [['motion', 'Calm motion'], ['reach', 'Bigger buttons'], ['contrast', 'Strong contrast']];
  var PRESETS = [['vision', 'Vision', ['contrast', 'reach'], true], ['motor', 'Motor', ['reach'], false], ['calm', 'Calm', ['motion'], false]]; // [id, name, options, the spoken world]
  // Pure: read(text) → the stored choice as { motion, reach, contrast } (anything else is dropped).
  function read(t) { var o = {}; try { var v = JSON.parse(t || '{}'); OPTIONS.forEach(function (p) { o[p[0]] = v && v[p[0]] === true; }); } catch (e) { OPTIONS.forEach(function (p) { o[p[0]] = false; }); } return o; }
  // Pure: preset(state, id) → { state, voice } after pressing a preset: on when any of its options was off, else off.
  function preset(s, id) {
    var p = PRESETS.filter(function (x) { return x[0] === id; })[0], n = {}; OPTIONS.forEach(function (o) { n[o[0]] = !!s[o[0]]; });
    if (!p) { return { state: n, voice: null }; }
    var on = !p[2].every(function (k) { return n[k]; }); p[2].forEach(function (k) { n[k] = on; });
    return { state: n, voice: p[3] ? on : null };
  }
  // Pure: isOn(state, id) → a preset is on when all its options are.
  function isOn(s, id) { var p = PRESETS.filter(function (x) { return x[0] === id; })[0]; return !!p && p[2].every(function (k) { return !!s[k]; }); }
  // Pure: calmQuery(q) → the media query asks for reduced motion.
  function calmQuery(q) { return /prefers-reduced-motion\s*:\s*reduce/i.test(String(q || '')); }
  var api = { KEY: KEY, OPTIONS: OPTIONS, PRESETS: PRESETS, read: read, preset: preset, isOn: isOn, calmQuery: calmQuery };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  if (root.AtlasAccessKit) { return; }
  root.AtlasAccessKit = api;
  var doc = root.document, html = doc && doc.documentElement;
  function store() { try { return root.localStorage; } catch (e) { return null; } }
  function load() { var s = store(); try { return read(s && s.getItem(KEY)); } catch (e) { return read(''); } }
  var state = load();
  function apply() { OPTIONS.forEach(function (o) { var v = state[o[0]] ? ({ motion: 'calm', reach: 'big', contrast: 'strong' })[o[0]] : ''; if (v) { html.setAttribute('data-' + o[0], v); } else { html.removeAttribute('data-' + o[0]); } }); }
  function keep() { var s = store(); try { if (s) { s.setItem(KEY, JSON.stringify(state)); return true; } } catch (e) { /* not kept */ } return false; }
  // the browser's own answer stays for every other question; «reduced motion?» hears yes while Calm motion is on
  var mm = root.matchMedia && root.matchMedia.bind(root);
  if (mm) { root.matchMedia = function (q) { if (state.motion && calmQuery(q)) { var r = mm(q); return { matches: true, media: String(q), onchange: null, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {}, dispatchEvent: function () { return false; }, browser: r }; } return mm(q); }; }
  if (html) { apply(); var css = doc.createElement('link'); css.rel = 'stylesheet'; css.href = '/game/access_kit.css'; (doc.head || html).appendChild(css); }
  // set(id, on) / toggle(id) / press(preset) → the words for an aria-live line; the page follows at once.
  function words(id) { var o = OPTIONS.filter(function (x) { return x[0] === id; })[0], p = PRESETS.filter(function (x) { return x[0] === id; })[0];
    if (o) { return o[1] + ' · ' + (state[id] ? 'on' : 'off') + (keep.ok ? ' · kept on this device' : ' · NO_DATA · this device does not keep the choice'); }
    return p ? p[1] + ' preset · ' + (isOn(state, id) ? 'on: ' + p[2].map(function (k) { return OPTIONS.filter(function (x) { return x[0] === k; })[0][1]; }).join(', ') + (p[3] ? ', the spoken world' : '') : 'off') + (keep.ok ? ' · kept on this device' : ' · NO_DATA · this device does not keep the choice') : ''; }
  api.state = function () { return JSON.parse(JSON.stringify(state)); };
  api.toggle = function (id) { if (!OPTIONS.some(function (o) { return o[0] === id; })) { return api.press(id); } state[id] = !state[id]; keep.ok = keep(); apply(); changed(); return words(id); };
  api.press = function (id) { var r = preset(state, id); state = r.state; keep.ok = keep(); apply();
    if (r.voice !== null) { // the spoken world has its own switch (sound_first.js): pressed through it, so it speaks and shows the truth
      var sb = doc && doc.getElementById('sound-first');
      if (sb && !sb.disabled) { if ((sb.getAttribute('aria-pressed') === 'true') !== r.voice) { sb.click(); } }
      else { var s = store(); try { if (s) { s.setItem(VOICE, r.voice ? 'on' : 'off'); } } catch (e) { /* the voice keeps its own switch */ } } }
    changed(); return words(id); };
  api.isOn = function (id) { return OPTIONS.some(function (o) { return o[0] === id; }) ? !!state[id] : isOn(state, id); };
  function changed() { if (doc) { doc.dispatchEvent(new root.CustomEvent('access:change', { detail: api.state() })); } }
  // the first screen (XAG 112): a compact «Access» switch on the landing card opens the presets and the three options
  function panel() {
    var btn = doc.getElementById('access-first'); if (!btn || btn.dataset.ready) { return; } btn.dataset.ready = '1';
    var box = doc.getElementById('access-panel'), line = doc.getElementById('access-line'); if (!box || !line) { return; }
    var rows = PRESETS.map(function (p) { return [p[0], p[1] + ' preset']; }).concat(OPTIONS);
    rows.forEach(function (r) { var b = doc.createElement('button'); b.type = 'button'; b.id = 'access-' + r[0]; b.textContent = r[1]; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { line.textContent = api.toggle(r[0]); draw(); }); box.insertBefore(b, line); });
    function draw() { rows.forEach(function (r) { var b = doc.getElementById('access-' + r[0]); if (b) { b.setAttribute('aria-pressed', String(api.isOn(r[0]))); } }); }
    btn.addEventListener('click', function () { var open = box.hidden; box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) { var f = box.querySelector('button'); if (f) { f.focus(); } } });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
    draw();
  }
  if (doc) { if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', panel); } else { panel(); } }
})(typeof window !== 'undefined' ? window : globalThis);
