// Act yield (Sovereign super-loop 2026-12-12, slice A): a building you hold works for you while you act, and you collect
// it at its door. Nothing here is a new rule of production: the ledger (crates/acho-ledger, C8 signed 2026-11-08) already
// yields base(kind) × life on every step walked. This piece only
//   · keeps, per held building, what its steps earned and nobody has collected yet (the same integer formula, checked
//     against the WASM ledger by atlas/puros/act_yield_cases.mjs);
//   · shows it on the building's card: what one step yields, what waits at the door;
//   · lets the crab collect the copper and light when it stands on the building's hex or next to it (the act), into the
//     purse that summons. Biomass and oxygen stay in the ledger: they feed and heal the garrison.
// Once per act: the purse takes an act key (building and step) only once, and the ledger is debited only after the purse
// took it, so nothing is granted twice and nothing is lost. No timer, no storage, no network: the yield lives for this visit.
(function (root) {
  'use strict';
  var KINDS = ['workshop', 'lottery', 'customs', 'hostel', 'tower', 'choir', 'agora', 'doctor', 'coliseum', 'visitor-house'];
  // the ledger's base(kind): [copper, light, biomass, oxygen] per step at full life (crates/acho-ledger/src/lib.rs)
  var BASE = { workshop: [6, 0, 0, 0], lottery: [4, 1, 0, 0], customs: [3, 2, 0, 0], hostel: [0, 5, 0, 0], tower: [0, 4, 0, 1], choir: [0, 1, 0, 5],
    agora: [0, 0, 5, 0], doctor: [0, 0, 3, 2], coliseum: [2, 0, 0, 2], 'visitor-house': [1, 1, 1, 1] };
  var RES = ['copper', 'light', 'biomass', 'oxygen'];
  // Pure: perStep(kind, life) → what one step yields at this life, the ledger's integer arithmetic.
  function perStep(kind, life) { var b = BASE[kind] || [0, 0, 0, 0]; return b.map(function (x) { return Math.floor(x * life / 1000); }); }
  // Pure: accrue(waiting, lives, holdings) → the new waiting map after one step: each guarded building adds what it yielded
  // at the life it had when the step began (lives[id], else its life now: a building won since the last step).
  function accrue(waiting, lives, holdings) {
    var out = {}; Object.keys(waiting || {}).forEach(function (k) { out[k] = waiting[k].slice(); });
    (holdings || []).forEach(function (h) {
      if (!h.waves) { return; } // an unguarded building yields nothing (the ledger skips it too)
      var y = perStep(h.kind, lives && lives[h.id] != null ? lives[h.id] : h.life), w = out[h.id] || [0, 0, 0, 0];
      out[h.id] = w.map(function (v, i) { return v + y[i]; });
    });
    return out;
  }
  // Pure: hexDist(a, b) and near(walker, q, r): the act is standing on the building's hex or next to it.
  function hexDist(a, b) { var dq = a.q - b.q, dr = a.r - b.r; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; }
  function near(w, q, r) { return !!(w && w.q != null && hexDist(w, { q: q, r: r }) <= 1); }
  // Pure: take(wait, bal) → [copper, light] that can be collected: what waits here, never more than the ledger holds.
  function take(wait, bal) { var w = wait || [0, 0, 0, 0]; return [Math.max(0, Math.min(w[0], bal ? bal.copper : 0)), Math.max(0, Math.min(w[1], bal ? bal.light : 0))]; }
  // Pure: words(kind, y, wait) → the card's two lines.
  function words(y, wait) {
    var per = RES.map(function (r, i) { return y[i] ? y[i] + ' ' + r : ''; }).filter(Boolean).join(' + ') || 'nothing (its garrison is too weak)';
    var w = wait || [0, 0, 0, 0];
    return ['Each step you walk, it yields ' + per + '.', 'Waiting at its door · ' + w[0] + ' copper · ' + w[1] + ' light · biomass and oxygen go to its garrison.'];
  }
  var api = { KINDS: KINDS, BASE: BASE, perStep: perStep, accrue: accrue, near: near, hexDist: hexDist, take: take, words: words };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.AtlasActYield = api;
  var doc = root.document; if (!doc) { return; }
  var waiting = {}, lives = {}, collected = 0;
  function led() { var H = root.AtlasHoldings; return H && H.api && H.api.holdings ? H.api : null; }
  function snap() { var L = led(); lives = {}; if (L) { L.holdings().forEach(function (h) { lives[h.id] = h.life; }); } }
  function walker() { var ow = root.AtlasOpenworldView && root.AtlasOpenworldView(), c = ow && ow.controls; return c && c.walker ? c.walker() : null; }
  function step() { var HL = root.AtlasHoldingsLive; return HL && HL.step ? HL.step() : null; }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  // the card: inside the captured-building card (garrison_card.js), for the building it shows
  function paint() {
    var card = doc.getElementById('gc-card'), L = led(), HL = root.AtlasHoldingsLive, MP = root.AtlasMapPainter, V = MP && MP.view && MP.view(), sf = doc.getElementById('surface');
    var old = doc.getElementById('ay-card'); if (!card) { if (old) { old.remove(); } return; }
    var f = L && root.AtlasGarrisonCard && root.AtlasGarrisonCard.held(V && V.world && V.world.markList, sf && sf.dataset.sel, L.holdings(), HL && HL.key); if (!f) { return; }
    var box = old || el('div', 'ay-card'); box.id = 'ay-card'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Earned by acts');
    var id = f.holding.id, y = perStep(f.holding.kind, f.holding.life), w = waiting[id] || [0, 0, 0, 0], t = take(w, L.balances()), here = near(walker(), f.mark.q, f.mark.r), s = step();
    var key = 'b:' + f.mark.id + ':' + f.mark.q + ',' + f.mark.r + '@' + s;
    box.textContent = ''; box.appendChild(el('h4', null, 'Earned by acts'));
    words(y, w).forEach(function (line) { box.appendChild(el('p', null, line)); });
    var cause = s === null ? 'NO_DATA (visit step unknown)' : !here ? 'Walk to its door to collect' : t[0] + t[1] <= 0 ? 'Nothing waiting yet: walk, and it works' : '';
    var b = el('button', 'ay-act', cause || 'Collect ' + [t[0] ? t[0] + ' copper' : '', t[1] ? t[1] + ' light' : ''].filter(Boolean).join(' + ')); b.type = 'button'; b.id = 'ay-collect'; b.disabled = !!cause;
    b.dataset.wait = w.join(','); b.dataset.act = key;
    b.addEventListener('click', function () {
      if (b.disabled) { return; }
      var vp = doc.getElementById('visitor-play'), d = { act: key, copper: t[0], light: t[1] };
      if (vp) { vp.dispatchEvent(new CustomEvent('visitor:harvest', { detail: d })); }
      var say = doc.getElementById('ay-say') || el('p', 'ay-say'); say.id = 'ay-say'; say.setAttribute('role', 'status');
      if (d.state) {
        if (t[0]) { L.grant(0, -t[0], s); } if (t[1]) { L.grant(1, -t[1], s); } // the ledger gives up exactly what the purse took
        waiting[id] = [w[0] - t[0], w[1] - t[1], w[2], w[3]]; collected += t[0] + t[1];
        say.textContent = 'Collected ' + [t[0] ? t[0] + ' copper' : '', t[1] ? t[1] + ' light' : ''].filter(Boolean).join(' and ') + ' into your purse. Summon with it in Army.';
      } else { say.textContent = 'NO_DATA · the purse did not take it (' + (d.cause || 'refused') + ').'; }
      paint(); var n = doc.getElementById('ay-collect'); var host = doc.getElementById('ay-card'); if (host) { host.appendChild(say); } if (n) { n.focus(); }
    });
    box.appendChild(b);
    if (!old) { card.insertBefore(box, card.querySelector('meter') || null); }
  }
  // Places names what is yours (2026-12-13): each building type's card says how many you hold, in its text and its name.
  // a card named by aria-label keeps its name in step with the tag; a card named by its text needs nothing more
  function fix(b, t) { var a = b.getAttribute('aria-label'); if (a == null) { return; } var base = a.replace(/ · \d+ yours$/, ''); if (a !== base + t) { b.setAttribute('aria-label', base + t); } }
  function yours() {
    var L = led(), list = L ? L.holdings() : [], n = {};
    list.forEach(function (h) { if (h.waves) { n[h.kind] = (n[h.kind] || 0) + 1; } });
    [].forEach.call(doc.querySelectorAll('#building-sheet .bs-card[data-option]'), function (b) {
      var k = b.dataset.option, c = n[k] || 0, tag = b.querySelector('.ay-yours');
      if (!c) { if (tag) { tag.remove(); } fix(b, ''); return; }
      if (!tag) { tag = el('span', 'ay-yours'); b.insertBefore(tag, b.firstChild ? b.firstChild.nextSibling : null); }
      var t = ' · ' + c + ' yours'; if (tag.textContent !== t) { tag.textContent = t; } fix(b, t);
    });
  }
  function boot() {
    var vp = doc.getElementById('visitor-play'); if (!vp || vp.dataset.ay) { return !!vp; }
    vp.dataset.ay = '1'; snap();
    // after holdings_live has ticked the ledger for this step (its listener is synchronous; ours waits for the task to end)
    vp.addEventListener('visitor:advance', function () { root.setTimeout(function () { var L = led(); if (L) { waiting = accrue(waiting, lives, L.holdings()); } snap(); paint(); yours(); }, 0); });
    vp.addEventListener('visitor:battle', function () { root.setTimeout(function () { snap(); paint(); yours(); }, 0); });
    doc.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('.gc-act,.holdings-heal')) { root.setTimeout(function () { snap(); paint(); }, 0); } });
    var sheet = doc.getElementById('building-sheet'); if (sheet && root.MutationObserver) { new root.MutationObserver(function () { root.setTimeout(paint, 0); }).observe(sheet, { attributes: true, attributeFilter: ['hidden'], childList: true });
      // the Places list is drawn again on every visit to it: mark it when its cards arrive (and only then: no loop with our own tags)
      new root.MutationObserver(function (ms) { if (ms.some(function (m) { return [].some.call(m.addedNodes, function (x) { return x.querySelector && x.querySelector('.bs-card'); }); })) { root.setTimeout(yours, 0); } }).observe(sheet, { childList: true, subtree: true }); }
    return true;
  }
  api.yours = function () { yours(); };
  api.waiting = function () { return JSON.parse(JSON.stringify(waiting)); }; api.collected = function () { return collected; };
  if (!boot() && root.MutationObserver) { var mo = new root.MutationObserver(function () { if (boot()) { mo.disconnect(); } }); mo.observe(doc.body, { childList: true, subtree: true }); }
})(typeof window !== 'undefined' ? window : globalThis);
