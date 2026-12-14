// Crab classes (Sovereign 2026-12-13: «new game · choose among five crabs, different colours and shapes, keeping our
// original crab; skills like Diablo's barbarian, druid, necromancer, paladin…; squads like Warhammer and Warcraft»).
// Five crabs, one per reef role the combat already knows (reef_roles.js: Shell, Pincer, Current, Ink, Singer), so a class
// is a doctrine on the existing rules, never a second engine. Each class has three skills:
//   · signature · the role's own skill, already in the battle rules (IMPLEMENTED: reef-roles/1);
//   · squad     · the formation its waves take on the field (battle_choreography.js FORMAS; how they look, not new numbers);
//   · passive   · the class's doctrine for its whole squad (IMPLEMENTED since 2026-12-13: reef-roles/2, reef_roles.js DOCTRINES).
// Colours are house bands only (comic_tokens.js, comic_accents.js) or a mix of two of them: no new colour is invented.
// The choice lives for this visit only (memory and the address): nothing is stored, nothing is sent.
(function (root) {
  'use strict';
  var CLASSES = [
    { id: 'lantern', name: 'Lantern', kin: 'the Tidecaster', echo: 'sorcerer', role: 'current', formation: 'flanqueo', squad: 'Flanking wings',
      line: 'The first blue crab of the sea, who still hears the song. Quick, curious, never where the Undertow expects.',
      body: { colour: ['cyan', 'FIRMADO.base', 0.35], lobes: 6, claw: 1, dome: 0.78, mark: 'lamp' },
      passive: 'Spark trail: a wave that swam this round strikes a second enemy in reach for half' },
    { id: 'ironclaw', name: 'Ironclaw', kin: 'the Breaker', echo: 'barbarian', role: 'pincer', formation: 'agresiva', squad: 'Spear head',
      line: 'Red as a warning and twice as wide. It breaks guard lines and laughs at the Undertow.',
      body: { colour: ['vermilion.base', 'ink', 0.12], lobes: 4, claw: 1.45, dome: 0.7, mark: 'scars' },
      passive: 'Battle cry: while the squad holds under half its life, its hits land a quarter harder' },
    { id: 'shellwarden', name: 'Shellwarden', kin: 'the Warden', echo: 'paladin', role: 'shell', formation: 'defensiva', squad: 'Shield ring',
      line: 'A golden dome that never steps back. Where it stands, the squad holds.',
      body: { colour: ['comic yellow.base', 'paper', 0.18], lobes: 8, claw: 0.9, dome: 1, mark: 'rim' },
      passive: 'Holy shell: the first hit on each wave of the squad is halved' },
    { id: 'tidecaller', name: 'Tidecaller', kin: 'the Kelp Keeper', echo: 'druid', role: 'singer', formation: 'normal', squad: 'Kelp circle',
      line: 'Moss on the back, kelp in the claws. It sings the wounded back to the line.',
      body: { colour: ['NEUTRAL.cyan', 'comic yellow.base', 0.45], lobes: 5, claw: 0.85, dome: 0.85, mark: 'kelp' },
      passive: 'Rooted song: its Singers reach one place further and sing one point stronger' },
    { id: 'hermit', name: 'Hollow Hermit', kin: 'the Shell Caller', echo: 'necromancer', role: 'ink', formation: 'normal', squad: 'Echo host',
      line: 'It lives in a borrowed spiral and talks to empty shells. Sometimes they answer.',
      body: { colour: ['vermilion.base', 'FIRMADO.base', 0.55], lobes: 3, claw: 0.95, dome: 0.9, mark: 'spiral' },
      passive: 'Echo shells: a wave that falls leaves an ink shell on its nearest ally; the next hit finds only ink' }
  ];
  var ROLE_SKILL = { shell: ['Shell wall', 'its armour counts whole against every hit'], pincer: ['Pincer snap', 'every third round its hit lands twice as hard'],
    current: ['Undertow', 'swims further and strikes the weakest enemy in reach'], ink: ['Ink cloud', 'the first hit aimed at it finds only ink'], singer: ['Tide song', 'heals the most hurt ally in reach'] };
  var DEFAULT = 'lantern';
  function byId(id) { for (var i = 0; i < CLASSES.length; i++) { if (CLASSES[i].id === id) { return CLASSES[i]; } } return null; }
  // Pure: skills(id) → the three skills of a class, each with its honest status.
  function skills(id) {
    var c = byId(id); if (!c) { return []; }
    var r = ROLE_SKILL[c.role];
    return [
      { kind: 'signature', name: r[0], line: r[1], status: 'IMPLEMENTED' },
      { kind: 'squad', name: c.squad, line: c.formation === 'normal' ? 'its waves keep the open line' : 'its waves take the ' + ({ agresiva: 'spear', defensiva: 'ring', flanqueo: 'wings' })[c.formation] + ' formation on the field', status: 'IMPLEMENTED' },
      { kind: 'passive', name: c.passive.split(':')[0], line: c.passive.split(': ')[1], status: 'IMPLEMENTED' }
    ];
  }
  // Pure: colour(id, T, A) → the class's shell colour [r, g, b] from two house bands (T = comic_tokens, A = comic_accents
  // ACCENTS): «cyan», «ink», «paper» and the seals' «X.base» from the front door, or an accent's base. A band that does not
  // exist falls back to the original crab's cyan, never to a new colour.
  function hex(v) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(v || ''); return m ? [1, 2, 3].map(function (i) { return parseInt(m[i], 16); }) : null; }
  function band(name, T, A) {
    var F = (T && T.FRONT_DOOR) || {}, N = (T && T.NEUTRAL) || {}, m = /^(.+)\.base$/.exec(name), a = m && A && A[m[1]];
    if (/^NEUTRAL\./.test(name)) { return hex(N[name.slice(8)]) || hex(F.cyan) || [127, 209, 232]; }
    return hex(F[name]) || hex(N[name]) || (a && a.bands && hex(a.bands.base)) || hex(F.cyan) || [127, 209, 232];
  }
  function colour(id, T, A) { var c = byId(id) || byId(DEFAULT), b = c.body.colour, x = band(b[0], T, A), y = band(b[1], T, A); return x.map(function (v, j) { return Math.round(v + (y[j] - v) * b[2]); }); }
  function css(c) { return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
  // Pure: outline(id, cx, cy, R) → the shell's path (the same harmonic the map draws: lobes and dome), as SVG «d».
  function outline(id, cx, cy, R) {
    var b = (byId(id) || byId(DEFAULT)).body, d = '';
    for (var i = 0; i <= 48; i++) { var a = i / 48 * 2 * Math.PI, rr = R * (1 + 0.09 * Math.cos(b.lobes * a)); d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a) * 1.08).toFixed(1) + ' ' + (cy + rr * Math.sin(a) * (Math.sin(a) < 0 ? b.dome : 0.5)).toFixed(1); }
    return d + 'Z';
  }
  // Pure: svg(id, T, A) → a small picture of the class for the landing (shell, claws, eyes, legs), house bands only.
  function svg(id, T, A) {
    var c = byId(id) || byId(DEFAULT), b = c.body, sea = colour(c.id, T, A), F = (T && T.FRONT_DOOR) || {}, ink = css(band('ink', T, A)), paper = css(hex((T && T.NEUTRAL && T.NEUTRAL.paper)) || band('paper', T, A));
    var shade = css(sea.map(function (v) { return Math.round(v * 0.78); })), k = b.claw, o = '<svg viewBox="0 0 96 64" aria-hidden="true" focusable="false">';
    [-1, 1].forEach(function (s) { [0, 1, 2].forEach(function (j) { o += '<path d="M' + (48 + s * (14 + j * 5)) + ' 40l' + s * 8 + ' ' + (8 + j * 2) + '" stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>'; }); });
    [-1, 1].forEach(function (s) { var hx = 48 + s * 30, hy = 26; o += '<path d="M' + (48 + s * 18) + ' 34Q' + (48 + s * 26) + ' 34 ' + hx + ' ' + (hy + 4) + '" stroke="' + ink + '" stroke-width="2.6" fill="none"/><circle cx="' + hx + '" cy="' + hy + '" r="' + (7 * k).toFixed(1) + '" fill="' + shade + '" stroke="' + ink + '" stroke-width="2"/>'; });
    o += '<path d="' + outline(c.id, 48, 38, 22) + '" fill="' + css(sea) + '" stroke="' + ink + '" stroke-width="2.4"/>';
    o += '<circle cx="41" cy="22" r="3.2" fill="' + paper + '" stroke="' + ink + '" stroke-width="1.6"/><circle cx="55" cy="22" r="3.2" fill="' + paper + '" stroke="' + ink + '" stroke-width="1.6"/>';
    var mk = { lamp: '<circle cx="56" cy="34" r="4" fill="' + css(hex(F['PROPUESTA.base']) || sea) + '"/>', scars: '<path d="M42 26l-4 10M54 26l4 10" stroke="' + paper + '" stroke-width="2.2" fill="none"/>',
      rim: '<path d="M27 40Q48 52 69 40" stroke="' + paper + '" stroke-width="2.6" fill="none"/>', kelp: '<path d="M40 34q4-8 0-14M48 34q4-9 0-16M56 34q4-8 0-14" stroke="' + shade + '" stroke-width="2.2" fill="none"/>',
      spiral: '<path d="M49 34a3 3 0 1 1 3-3a6 6 0 1 1-6-6a9 9 0 1 1 9 9" stroke="' + paper + '" stroke-width="2" fill="none"/>' };
    return o + (mk[b.mark] || '') + '</svg>';
  }
  // Pure: card(id) → one line a screen reader reads for the choice.
  function card(id) { var c = byId(id); return c ? c.name + ', ' + c.kin + ' (' + c.echo + '). ' + skills(id).map(function (s) { return s.name + (s.status === 'DESIGNED' ? ' (coming)' : ''); }).join(', ') + '.' : ''; }
  // Pure: fromQuery(search) → the class named in the address (?crab=id), else null.
  function fromQuery(q) { var m = /[?&]crab=([a-z]+)/.exec(q || ''); return m && byId(m[1]) ? m[1] : null; }
  var api = { CLASSES: CLASSES, ROLE_SKILL: ROLE_SKILL, DEFAULT: DEFAULT, byId: byId, skills: skills, card: card, fromQuery: fromQuery, colour: colour, outline: outline, svg: svg };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  if (root.AtlasCrabClass) { return; } // loaded twice (the body's loader and the landing's hand-over): the first one stays
  var chosen = fromQuery(root.location && root.location.search) || (byId(root.AtlasCrabWanted) ? root.AtlasCrabWanted : null);
  // the visit's crab: chosen on the landing (choose(id), the same document through its frame) or in the address
  api.choose = function (id) { if (!byId(id)) { return null; } chosen = id; var d = root.document && root.document.documentElement; if (d) { d.dataset.crab = id; } if (root.document) { root.document.dispatchEvent(new root.CustomEvent('crab:class', { detail: { id: id } })); } return byId(id); };
  api.chosen = function () { return chosen ? byId(chosen) : null; };
  // look() → what crab_body.js draws for your own crab: the chosen class's body, or null for the original crab
  // formation() → the squad formation your crab's waves take on the field (battle_choreography FORMAS), or null for the open line
  api.formation = function () { var c = api.chosen(); return c && c.formation !== 'normal' ? c.formation : null; };
  api.look = function () { var c = api.chosen(); return c ? c.body : null; };
  // the Army panel says which crab you lead, and which of its skills are in battle today
  function badge() {
    var d = root.document, box = d && d.getElementById('visitor-play'), c = api.chosen(); if (!box || !c) { return; }
    var p = d.getElementById('crab-class-line'); if (!p) { p = d.createElement('p'); p.id = 'crab-class-line'; }
    // under the panel's own title, never inside a folded part (measured 2026-12-13: an h2 inside <details class=tech> hid it)
    var h = box.querySelector(':scope > h2'), at = h ? h.nextSibling : box.firstChild; if (p.parentNode !== box || (h && p.previousSibling !== h)) { box.insertBefore(p, at); }
    var t = 'Your crab: ' + c.name + ', ' + c.kin + ' (' + c.echo + '). ' + skills(c.id).map(function (s) { return s.name + (s.status === 'DESIGNED' ? ' (coming)' : ''); }).join(' · ') + '.';
    if (p.textContent !== t) { p.textContent = t; }
  }
  api.badge = badge;
  if (root.document) {
    // the story path (story_path.js) is the crab's story: it comes with the crab, on the map only
    // and the reef city's halls (reef_halls.js) stand around it: both on the map only, each asked for once
    [['story-path', 'story_path.js', 'AtlasStoryPath'], ['reef-halls', 'reef_halls.js', 'AtlasReefHalls'], ['game-feel', 'game_feel.js', 'AtlasGameFeel'], ['old-whelk', 'old_whelk.js', 'AtlasOldWhelk']].forEach(function (x) { var d = root.document; if (d.getElementById('stage') && !root[x[2]] && !d.getElementById(x[0])) { var sp = d.createElement('script'); sp.id = x[0]; sp.src = '/game/' + x[1]; d.head.appendChild(sp); } });
    root.document.addEventListener('crab:class', badge);
    var hook = function () { badge(); var box = root.document.getElementById('visitor-play'); if (box && !box.dataset.crabHook) { box.dataset.crabHook = '1'; box.addEventListener('visitor:render', badge); } };
    if (root.document.readyState === 'loading') { root.document.addEventListener('DOMContentLoaded', hook); } else { hook(); }
  }
  root.AtlasCrabClass = api;
  if (chosen && root.document && root.document.documentElement) { root.document.documentElement.dataset.crab = chosen; }
})(typeof window !== 'undefined' ? window : globalThis);
