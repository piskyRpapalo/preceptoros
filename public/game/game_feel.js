// Game feel (Sovereign 2026-12-14, «FTUE linear RPG + game feel»: «On move success, hit, seal gain, summon hatch: a
// short audio sting, a readable number pop without layout shift, an optional one-frame flash, never under Calm»).
// It reads what the game already says (visitor_play.js renders its state; the map's marks; the guardian seals) and
// answers each real gain once:
//   · a pop over the map, «+20 copper», «+1 troop», «Building freed», «+1 note · 2 of 5», «First step»: fixed in
//     place (no layout moves), aria-hidden, with the same words once in a polite live line for screen readers;
//   · a short sting, two or three FM notes rising, only while the spoken world is on (sound_first.js) and never
//     during Calm motion (access_kit.js answers «reduced motion» then);
//   · a one-frame outline on the map, never under reduced motion, never repeated faster than twice a second.
// Tiers (small action, small feedback; Sovereign's brief «hierarchy of juiciness»): move and copper are small (a ring
// on the crab's hex, a tick), a troop is medium (crack, eight motes), a freed building and a note are large (chord, a
// note that flies to the Tide button, «Seal won. Notes n of 5.» for screen readers). Under Calm or reduced motion every
// motion becomes one still state (the ring at its final size, no flight, no motes): the words and the live line stay.
// Stings are one-shots, ducked under a speaking voice, silent while the spoken world is off.
// And while the first adventure is in its first beats, the chrome it does not need yet rests (dimmed, never moved);
// at the conquest beat the nearest guardian is named for screen readers; at the last beat the horizon lights once.
// Nothing is invented: no gain is said that the state did not show. Nothing is stored or sent.
(function (root) {
  'use strict';
  var NOTE = { move: [880, 1320], copper: [523, 659, 784], troop: [392, 523, 659], win: [330, 494, 659, 988], note: [587, 880, 1175], horizon: [440, 554, 659, 880] };
  var TIER = { move: 'small', copper: 'small', troop: 'medium', win: 'large', note: 'large', horizon: 'large' };
  // Pure: gains(a, b) → what grew from snapshot a to snapshot b: [{ what, n }]. A first snapshot (a null) says nothing.
  function gains(a, b) {
    if (!a || !b) { return []; }
    var out = [];
    if (b.copper > a.copper) { out.push({ what: 'copper', n: b.copper - a.copper }); }
    if (b.troops > a.troops) { out.push({ what: 'troop', n: b.troops - a.troops }); }
    if (b.wins > a.wins) { out.push({ what: 'win', n: b.wins - a.wins }); }
    if (b.seals > a.seals) { out.push({ what: 'note', n: b.seals - a.seals, of: b.seals }); }
    return out;
  }
  // Pure: words(g) → the pop's words.
  function words(g) {
    if (g.what === 'copper') { return '+' + g.n + ' copper'; }
    if (g.what === 'troop') { return '+' + g.n + (g.n === 1 ? ' troop' : ' troops'); }
    if (g.what === 'win') { return g.n === 1 ? 'Building freed' : g.n + ' buildings freed'; }
    if (g.what === 'note') { return '+' + g.n + (g.n === 1 ? ' note' : ' notes') + ' · ' + Math.min(5, g.of) + ' of 5'; }
    if (g.what === 'move') { return 'First step'; }
    if (g.what === 'horizon') { return '3 notes light the Lab'; }
    return '';
  }
  // Pure: score(what) → the sting's notes as [hz, start s, stop s] (a case reads it without an AudioContext).
  function score(what) { var d = what === 'move' ? 0.05 : 0.09; return (NOTE[what] || []).map(function (hz, i) { return [hz, i * (what === 'move' ? 0.03 : 0.06), i * (what === 'move' ? 0.03 : 0.06) + d]; }); }
  // Pure: tier(what) → small, medium or large: how much the body answers.
  function tier(what) { return TIER[what] || 'small'; }
  // Pure: hexes(a, b) → hex distance (axial).
  function hexes(a, b) { var dq = a.q - b.q, dr = a.r - b.r; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; }
  // Pure: quiet(step) → the first adventure's beats before the first fight, when the chrome it does not need rests.
  function quiet(step) { return step === 'meet' || step === 'beacon' || step === 'summon'; }
  var api = { gains: gains, words: words, score: score, quiet: quiet, tier: tier, hexes: hexes };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  if (root.AtlasGameFeel) { return; }
  root.AtlasGameFeel = api;
  var doc = root.document, stage = doc && doc.getElementById('stage'); if (!stage) { return; }
  var css = doc.createElement('link'); css.rel = 'stylesheet'; css.href = '/game/game_feel.css'; doc.head.appendChild(css);
  var pop = doc.createElement('div'); pop.id = 'gf-pop'; pop.setAttribute('aria-hidden', 'true'); stage.appendChild(pop);
  var live = doc.createElement('p'); live.id = 'gf-live'; live.className = 'gf-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
  var ctx = null, lastFlash = 0, prev = null, hold = 0, log = [], heard = [];
  function say(t) { live.textContent = t; heard.push(t); if (heard.length > 30) { heard.shift(); } }
  function calm() { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function voiced() { try { return root.localStorage.getItem('preceptoros.audio-only') === 'on'; } catch (e) { return false; } }
  function sting(what) {
    if (!voiced() || calm()) { return 'quiet'; }
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) { return 'NO_DATA: Web Audio not available'; }
    try {
      ctx = ctx || new AC(); if (ctx.state === 'suspended' && ctx.resume) { ctx.resume(); }
      var t0 = ctx.currentTime + 0.01, out = ctx.createGain(); out.gain.setValueAtTime(0.0001, t0); out.gain.exponentialRampToValueAtTime(root.speechSynthesis && root.speechSynthesis.speaking ? 0.04 : 0.12, t0 + 0.02); // ducked under a voice out.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4); out.connect(ctx.destination);
      score(what).forEach(function (n) { var c = ctx.createOscillator(), t = t0 + n[1]; c.type = 'triangle'; c.frequency.setValueAtTime(n[0], t); c.connect(out); c.start(t); c.stop(t0 + n[2]); });
      return 'played';
    } catch (e) { return 'NO_DATA: Web Audio failed: ' + (e && e.name || 'unknown'); }
  }
  function flash() {
    var s = doc.getElementById('surface'), t = Date.now(); if (!s || calm() || t - lastFlash < 500) { return false; }
    lastFlash = t; s.classList.add('gf-flash'); root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { s.classList.remove('gf-flash'); }); }); return true;
  }
  function show(g) {
    var w = words(g); if (!w) { return; }
    var b = doc.createElement('span'); b.className = 'gf-chip gf-' + g.what; b.textContent = w; pop.appendChild(b);
    while (pop.children.length > 3) { pop.removeChild(pop.firstChild); }
    root.setTimeout(function () { if (b.parentNode) { b.parentNode.removeChild(b); } }, calm() ? 2200 : 1400);
    var t = tier(g.what), still = calm(), body = { ring: false, motes: 0, flight: false };
    if (g.what === 'move' || g.what === 'win') { body.ring = ring(still); }
    if (t !== 'small' && !still) { body.motes = motes(b, t === 'large' ? 8 : 6); }
    if (g.what === 'note') { body.flight = fly(b, still); }
    say(g.what === 'note' ? 'Seal won. Notes ' + Math.min(5, g.of) + ' of 5.' : w);
    log.push({ what: g.what, words: w, tier: t, still: still, sound: sting(g.what), flash: t === 'small' ? false : flash(), ring: body.ring, motes: body.motes, flight: body.flight }); if (log.length > 30) { log.shift(); }
  }
  // the crab's place on the screen, as the painter draws it (map_painter view: G, P, turn, height)
  function crabAt() {
    var MP = root.AtlasMapPainter, V = MP && MP.view && MP.view(), ow = root.AtlasOpenworldView && root.AtlasOpenworldView(), w = ow && ow.controls && ow.controls.walker && ow.controls.walker(), sf = doc.getElementById('surface');
    if (!V || !w || !sf || !sf.width) { return null; }
    var G = V.G, p0 = V.P(w.q, w.r), p = V.turn(p0.x, p0.y), r = sf.getBoundingClientRect(), sx = r.width / sf.width, sy = r.height / sf.height;
    return { x: r.left + (G.cx + p.x * G.k) * sx, y: r.top + (G.cy + p.y * G.k - V.height([w.q, w.r]) * V.HSTEP * G.k) * sy, k: G.k * sx };
  }
  function ring(still) { // a lantern ring on the crab's hex: grows once; under Calm it stands at its final size
    var at = crabAt(); if (!at) { return false; }
    var e = doc.createElement('span'), d = Math.max(36, Math.round(56 * at.k)); e.className = 'gf-ring' + (still ? ' gf-still' : ''); e.setAttribute('aria-hidden', 'true');
    e.style.left = Math.round(at.x - d / 2) + 'px'; e.style.top = Math.round(at.y - d * 0.3) + 'px'; e.style.width = d + 'px'; e.style.height = Math.round(d * 0.6) + 'px';
    doc.body.appendChild(e); root.setTimeout(function () { e.remove(); }, still ? 900 : 420); return true;
  }
  var pool = []; // motes: at most 8 at once, reused
  function motes(from, n) {
    var r = from.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < n; i++) { var m = pool[i]; if (!m) { m = doc.createElement('span'); m.className = 'gf-mote'; m.setAttribute('aria-hidden', 'true'); pool[i] = m; }
      var a = i / n * 2 * Math.PI; m.style.left = Math.round(cx) + 'px'; m.style.top = Math.round(cy) + 'px'; m.style.setProperty('--dx', Math.round(Math.cos(a) * 34) + 'px'); m.style.setProperty('--dy', Math.round(Math.sin(a) * 22) + 'px');
      m.classList.remove('go'); doc.body.appendChild(m); void m.offsetWidth; m.classList.add('go'); }
    root.setTimeout(function () { pool.forEach(function (m) { if (m.parentNode) { m.remove(); } }); }, 700); return n;
  }
  function fly(from, still) { // a note flies to the Tide button and fills it once; under Calm the Tide button just fills
    var to = doc.getElementById('tb-lore'); if (!to) { return false; }
    to.classList.add('gf-filled'); root.setTimeout(function () { to.classList.remove('gf-filled'); }, 1600);
    if (still) { return 'still'; }
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), n = doc.createElement('span'); n.className = 'gf-note'; n.setAttribute('aria-hidden', 'true'); n.textContent = '♪';
    n.style.left = Math.round(a.left + a.width / 2) + 'px'; n.style.top = Math.round(a.top) + 'px'; doc.body.appendChild(n);
    n.style.setProperty('--tx', Math.round(b.left + b.width / 2 - a.left - a.width / 2) + 'px'); n.style.setProperty('--ty', Math.round(b.top + b.height / 2 - a.top) + 'px');
    void n.offsetWidth; n.classList.add('go'); root.setTimeout(function () { n.remove(); }, 520); return true;
  }
  function snap(s) {
    var V = root.AtlasMapPainter && root.AtlasMapPainter.view && root.AtlasMapPainter.view(), list = V && V.world && V.world.markList || [], GC = root.AtlasGuardianChallenges;
    return { copper: s ? s.copper || 0 : prev ? prev.copper : 0, troops: s ? (s.troops || []).length : prev ? prev.troops : 0,
      wins: list.filter(function (m) { return m.won; }).length, seals: GC && GC.count ? GC.count() : 0 };
  }
  var last = null;
  // a fresh visit (step 0) is counted from nothing: the beacon's first copper, claimed as the visit starts, is a gain
  function look(s) { if (s !== undefined) { last = s; } var n = snap(last); if (!prev && s && s.step === 0 && s.claimed) { prev = { copper: 0, troops: 0, wins: n.wins, seals: n.seals }; } gains(prev, n).forEach(show); prev = n; }
  var play = doc.getElementById('visitor-play');
  var game = null; // the visit's own game: its state is read live (an egg hatches without a render)
  if (play) { play.addEventListener('visitor:render', function (e) { if (e.detail && e.detail.game) { game = e.detail.game; } if (e.detail && e.detail.state) { look(e.detail.state); } }); }
  doc.addEventListener('tour:win', function (e) { if (e.detail && e.detail.what === 'move') { show({ what: 'move' }); } });
  root.setInterval(function () { var g = null; try { g = game && game.state ? game.state() : null; } catch (e) { g = null; } look(g || undefined); chrome(); }, 700); // wins and seals are written by other pieces
  // the chrome the first beats do not need rests (dimmed, in place: nothing jumps, every control still works)
  var told = '';
  // the welcome tour teaches on the map (Sovereign 2026-12-14: «world highlight + short line», «Skip every beat»): while
  // it runs, its card stays on the stage with Skip in its row, not in the Preceptor's panel (ow_shell.js reads «stay»)
  function stage1() {
    var fa = doc.getElementById('fa'), FA = root.AtlasFirstAdventure, t = ''; if (!fa || !FA) { return; }
    try { t = root.localStorage.getItem('preceptoros.tour') || ''; } catch (e) { t = ''; }
    var pre = doc.getElementById('sh-pre'), on = t !== 'skipped' && t !== 'done' && !fa.hidden && fa.dataset.step && fa.dataset.step !== 'play' && !(pre && !pre.hidden); // his panel open: the card speaks there
    if (on) { fa.dataset.stay = '1'; if (fa.parentNode !== stage) { stage.appendChild(fa); if (FA.draw) { root.setTimeout(FA.draw, 0); } } /* marked again where it now stands */ var row = fa.querySelector('.fa-row'), sk = doc.getElementById('fa-skip'); if (row && sk && sk.parentNode !== row) { row.appendChild(sk); } if (sk) { sk.hidden = false; } }
    else if (fa.dataset.stay) { delete fa.dataset.stay; }
  }
  function chrome() {
    stage1();
    var fa = doc.getElementById('fa'), st = fa && !fa.hidden ? fa.dataset.step : ''; hold = 0;
    if (quiet(st)) { doc.documentElement.dataset.tourQuiet = '1'; } else { delete doc.documentElement.dataset.tourQuiet; }
    if (st === told) { return; } told = st;
    if (st === 'conquest') { var g = nearest(); if (g) { say('Nearest guardian: ' + g.name + ', ' + g.n + (g.n === 1 ? ' hex.' : ' hexes.')); } }
    if (st === 'explore') { show({ what: 'horizon' }); var q = doc.getElementById('tb-quest'); if (q) { q.classList.add('gf-next'); root.setTimeout(function () { q.classList.remove('gf-next'); }, 2400); } }
  }
  function nearest() { // the nearest grey building's guardian, for screen readers (the card's Go walks the fair one)
    var V = root.AtlasMapPainter && root.AtlasMapPainter.view && root.AtlasMapPainter.view(), ow = root.AtlasOpenworldView && root.AtlasOpenworldView(), w = ow && ow.controls && ow.controls.walker && ow.controls.walker();
    if (!V || !w) { return null; } var best = null, RH = root.AtlasReefHalls;
    (V.world.markList || []).forEach(function (m) { if (m.fog && !m.won) { var n = hexes(w, m); if (!best || n < best.n) { best = { n: n, name: (RH && RH.KINDS[m.id]) || m.id }; } } });
    return best;
  }
  new root.MutationObserver(function () { if (!hold) { hold = root.setTimeout(chrome, 30); } }).observe(stage, { subtree: true, attributes: true, attributeFilter: ['data-step', 'hidden'] });
  api.log = function () { return log.slice(); };
  api.heard = function () { return heard.slice(); }; // what the live line said, in order (screen readers hear the same)
  chrome();
})(typeof window !== 'undefined' ? window : globalThis);
