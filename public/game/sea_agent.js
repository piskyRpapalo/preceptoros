// The sea for an AI player (2026-12-12): window.AtlasSea lets a program play the same game a person plays, through the
// same buttons, with the same information. It is not a second engine and holds no rule: look() reads what the page
// shows, press(id) presses a button that is on screen now, walk(dir) sends the arrow key a keyboard sends.
//   look()      → { v, place, said, tide, lights, song, quest, conch, crab, story, next, access, choices: [{ id, label, pressed? }] }
//                 (sea/2, 2026-12-14) crab: the class you lead, its skills with their status and its formation; story: the
//                 story path's chapter (story_path.js) when its card shows; next: the id of the one control the tutorial or
//                 the story points to now; access: this device's access choice (access_kit.js); pressed: a toggle's state.
//                 presence (2026-12-14): the open node desk's owner presence and live-game capsules, states kept (presence.js).
//                 hatch: while a hatch shows, its wave's role and the words that say it (summon_reveal.js; the Echo
//                 Conch's puzzle retired 2026-12-14); known: the last role the reef path heard (crab:know).
//   press(id)   → presses the choice with that id, then resolves to look() a moment later; an id that is not on
//                 screen resolves to { error: 'not_a_choice', id } and presses nothing.
//   walk(dir)   → 'up' | 'down' | 'left' | 'right': one arrow key on the walking stick, then look().
//   lobes(ring) → a helper any player may use: how many times an outline swells (its local maxima).
// No credential, no network: signing a visit is the Sign button, pressed like any other choice.
(function (root) {
  'use strict';
  // Pure: lobes(radii) → the number of local maxima around the closed outline (a plateau counts once).
  function lobes(r) {
    var n = r.length, c = 0; if (n < 3) { return 0; }
    for (var i = 0; i < n; i++) { var a = r[(i - 1 + n) % n], b = r[i], d = r[(i + 1) % n]; if (b > a && b >= d) { c++; } }
    return c;
  }
  var api = { v: 'preceptoros.sea/2', lobes: lobes };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  var doc = root.document; if (!doc) { return; }
  var SCOPE = ['#preceptor-talk', '#map-communication', '#gamepad', '#voices', '#building-sheet', '#settings-sheet', '#online-panels', '#fa', '#sp', '#stage > .tb-menu', '.sh-panel', '#sheet-welcome'];
  function shown(e) { return !!(e && e.getClientRects().length && !e.disabled && !e.closest('[hidden],[inert]')); }
  function label(b) { return (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120); }
  function slug(t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }
  function idOf(b) { return b.id || (b.dataset.pick ? 'conch-' + b.dataset.pick : b.dataset.cat ? 'cat-' + b.dataset.cat : b.closest('#preceptor-talk') ? 'talk-' + slug(label(b)) : ''); }
  function choices() {
    var out = [], seen = {};
    SCOPE.forEach(function (s) { [].forEach.call(doc.querySelectorAll(s), function (box) { [].forEach.call(box.querySelectorAll('button'), function (b) { var id = idOf(b); if (id && !seen[id] && shown(b)) { seen[id] = b; var c = { id: id, label: label(b) }; if (b.hasAttribute('aria-pressed')) { c.pressed = b.getAttribute('aria-pressed') === 'true'; } out.push(c); } }); }); });
    return { list: out, by: seen };
  }
  function text(id) { var e = doc.getElementById(id); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }
  function look() {
    var GC = root.AtlasGuardianChallenges, T = root.AtlasSilentTide, S = root.AtlasSeaLog, keys = GC && GC.keys ? GC.keys() : [];
    var h1 = doc.querySelector('#stage h1, h1'), talk = doc.querySelector('#preceptor-talk .pt-line') || doc.querySelector('#preceptor-talk p');
    return {
      v: api.v,
      place: h1 ? h1.textContent.trim() : null,
      said: talk ? [].map.call(talk.childNodes, function (c) { return c.nodeType === 1 && c.tagName === 'BUTTON' ? '' : c.textContent; }).join(' ').replace(/\s+/g, ' ').trim().slice(0, 280) : null,
      tide: T ? T.state(keys.length) : null,
      lights: T && T.lit ? T.lit(keys.length) : null,
      song: S ? S.song(keys).line : null,
      quest: text('state'),
      hatch: hatch(), known: known,
      crab: crab(), story: story(), next: next(),
      access: root.AtlasAccessKit && root.AtlasAccessKit.state ? root.AtlasAccessKit.state() : null,
      presence: root.AtlasPresence && root.AtlasPresence.now ? root.AtlasPresence.now() : null,
      choices: choices().list
    };
  }
  var known = null; if (doc && doc.addEventListener) { doc.addEventListener('crab:know', function (e) { known = e.detail && e.detail.role || null; }); }
  function hatch() { var r = doc.querySelector('.revela'), w = r && r.querySelector('.revela-rol'); return r ? { role: r.dataset.role || null, words: w && !w.hidden ? w.textContent : null } : null; }
  function crab() { var C = root.AtlasCrabClass, c = C && C.chosen && C.chosen(); return c ? { id: c.id, name: c.name, kin: c.kin, echo: c.echo, role: c.role, formation: c.formation, skills: C.skills(c.id).map(function (k) { return { kind: k.kind, name: k.name, status: k.status }; }) } : null; }
  function story() { var c = doc.getElementById('sp'); if (!shown(c)) { return null; } var l = c.querySelector('.sp-line'), n = c.querySelector('.sp-count'); return { chapter: c.dataset.step, of: n ? n.textContent.trim() : null, line: l ? l.textContent.trim() : null }; }
  function next() { var e = doc.querySelector('[data-sp-next="1"]') || doc.querySelector('[data-fa-next="1"]'); return e && shown(e) ? idOf(e) || null : null; }
  function later(ms) { return new Promise(function (r) { root.setTimeout(function () { r(look()); }, ms); }); }
  api.look = look;
  api.press = function (id) { var b = choices().by[id]; if (!b) { return Promise.resolve({ error: 'not_a_choice', id: id }); } b.click(); return later(350); };
  api.walk = function (dir) {
    // the arrow goes to the walking stick (map_view_joystick.js character-joystick), as a keyboard player's does (2026-12-14:
    // the map surface itself takes no arrows; measured, the crab did not move)
    var key = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[dir], sf = doc.querySelector('#character-joystick .view-stick') || doc.getElementById('surface');
    if (!key || !sf) { return Promise.resolve({ error: key ? 'no_map' : 'not_a_direction', dir: dir }); }
    sf.focus(); sf.dispatchEvent(new root.KeyboardEvent('keydown', { key: key, bubbles: true })); sf.dispatchEvent(new root.KeyboardEvent('keyup', { key: key, bubbles: true }));
    return later(450);
  };
  root.AtlasSea = api;
})(typeof window !== 'undefined' ? window : globalThis);
