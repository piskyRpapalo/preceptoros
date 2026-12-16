// node_trials.js · the nodes of OpenWorld and the Business test share one engine (Sovereign 2026-12-16): one set of
// cases, one way to ask the model, one rule that scores. The model is the web node brain (web_node_brain.js): the same
// pinned weights on both faces, downloaded only after an explicit consent that names their total size, run on this
// device. Nothing typed or answered is sent anywhere.
// A round is decision → result → rematch: the person locks an answer first, then the model gets the same case. The rule
// scores both and says why. A model that is not loaded is NOT RUN (no points, no guess); a reply with no option in it,
// NO_DATA, or an answer the page gave instead of the model is ABSTAINED (no points). Points are never invented.
// The pure part (cases, prompt, parse, score) has no clock, no randomness and no network.
(function (root) {
  'use strict';
  // The three stand in the Capital buildings that are open from the first visit (ow_calm.js OPEN: hostel, coliseum,
  // doctor), so a tap on the map reaches them as Places does; the other houses stay locked until conquests, as before.
  var NODES = [
    { id: 'node-hostel-guide', building: 'hostel', place: 'Hostel', option: 'guide-node', kind: 'guide', wave: [[1, 10, 10, 0], [3, 3, 2, 0]], name: 'Innkeeper Mossback\'s front desk', what: 'put a bounded task to the Map guide, a small test model' },
    { id: 'node-coliseum-manifest', building: 'coliseum', place: 'Coliseum', option: 'manifest', kind: 'game', game: 'manifest', wave: [[1, 10, 10, 0], [5, 4, 3, 8]], name: 'Captain Ringtail\'s harbour manifest', what: 'name the house a supply crate is going to, from its harbour clues' },
    { id: 'node-doctor-riddle', building: 'doctor', place: 'Doctor on duty', option: 'riddle', kind: 'game', game: 'riddle', wave: [[1, 10, 10, 0], [7, 3, 4, 16]], name: 'The Lab\'s Tide riddles', what: 'answer a riddle from the notes of The Silent Tide, kept in the Lab' }
  ];
  // Every clue and every key comes from text already served: the guardians of silent_tide.js and the buildings of
  // building_interiors.json. The why line names that source.
  var GAMES = {
    manifest: { title: 'Harbour manifest', ask: 'Which house is this crate going to?', cases: [
      { id: 'm1', clue: 'Earplugs, labelled: for the one who hears a wrong note from three hexes away.', options: ['Choir', 'Coliseum', 'Hostel', 'Workshop'], key: 0, why: 'Madame Conch of the Choir hears a wrong note from three hexes away.' },
      { id: 'm2', clue: 'Small slippers, with a note: do not wake the guests.', options: ['Agora', 'Hostel', 'Doctor on duty', 'Customs'], key: 1, why: 'Innkeeper Mossback of the Hostel never wakes a sleeping guest.' },
      { id: 'm3', clue: 'A stethoscope, for a pulse taken before the duel and again after.', options: ['Coliseum', 'Workshop', 'Doctor on duty', 'Visitor house'], key: 2, why: 'Doctor Pinchwell takes your pulse before the duel, and again after.' },
      { id: 'm4', clue: 'A tuning fork for a smith who hums off-key: he lost a note.', options: ['Choir', 'Agora', 'Hostel', 'Workshop'], key: 3, why: 'Smith Coppertoe of the Workshop hums off-key; the wrong note is the one he lost.' },
      { id: 'm5', clue: 'Yarn spun from fog, for a cottage whose fog belongs to the one who knits it.', options: ['Visitor house', 'Customs', 'Choir', 'Coliseum'], key: 0, why: 'Granny Kelp knits nets out of fog at her cottage, the Visitor house.' },
      { id: 'm6', clue: 'A whistle for a captain who salutes before every round, and after losing one.', options: ['Doctor on duty', 'Coliseum', 'Agora', 'Hostel'], key: 1, why: 'Captain Ringtail of the Coliseum salutes before every round, and after losing one.' }
    ] },
    riddle: { title: 'Tide riddles', ask: 'Which answer fits the riddle?', cases: [
      { id: 'r1', clue: 'Three notes hum together and a glass dome glows again. What wakes?', options: ['The Lab', 'Babel', 'The Coral Ring', 'The Hostel'], key: 0, why: 'The Silent Tide, Act II: three notes wake the Lab.' },
      { id: 'r2', clue: 'Five notes, one chord. Which tower sings over the Capital?', options: ['The Lab', 'The Coliseum', 'Babel', 'The Choir'], key: 2, why: 'The Silent Tide, Act III: five notes make Babel sing.' },
      { id: 'r3', clue: 'One note rings inside your shell and you hear further: one more hex of fog opens around each step. What is it called?', options: ['Echo', 'Sonar', 'Radar', 'Sight'], key: 1, why: 'The Silent Tide, Act I: one note teaches Sonar.' },
      { id: 'r4', clue: 'Who takes the notes back to the deep when a visit ends?', options: ['Granny Kelp', 'Captain Ringtail', 'The Undertow', 'Lamplighter Wick'], key: 2, why: 'The Silent Tide: the Undertow is the voice of the visit\'s end and keeps what you leave behind.' },
      { id: 'r5', clue: 'Before the song stopped, what turned every tide\'s note into light for every crab?', options: ['The lantern on Babel', 'The Lab\'s glass dome', 'The Coral Ring', 'The Hostel fire'], key: 0, why: 'The Silent Tide, Prologue: the lantern on top of Babel turned the notes into light.' },
      { id: 'r6', clue: 'After the first note, something hums back very softly. Under what?', options: ['The Agora', 'The Coral Ring', 'The Workshop', 'Babel'], key: 1, why: 'The Silent Tide, Act I: under the Coral Ring something hums back.' }
    ] }
  };
  var L = ['A', 'B', 'C', 'D'];
  function node(id) { return NODES.filter(function (n) { return n.id === id; })[0] || null; }
  // sealPath(n, r) → the SVG path of the node's Acho seal: its harmonic table drawn as acho_bestiary.js draws a wave
  // (x = Σ ax·cos(k·u + ph·π/32), y = Σ ay·sin(…)), scaled to radius r. The same table is the seal's sound
  // (acho_sonify.js): one table, seen and heard.
  function sealPath(n, r) {
    var h = n.wave, lim = h.reduce(function (s, x) { return s + Math.max(Math.abs(x[1]), Math.abs(x[2])); }, 0), pts = [];
    for (var i = 0; i <= 96; i++) {
      var u = i / 96 * 2 * Math.PI, x = 0, y = 0;
      h.forEach(function (q) { var f = q[0] * u + q[3] * Math.PI / 32; x += q[1] * Math.cos(f); y += q[2] * Math.sin(f); });
      pts.push((x / lim * r + r).toFixed(1) + ' ' + (y / lim * r + r).toFixed(1));
    }
    return 'M' + pts.join('L') + 'Z';
  }
  // prompt(c) → the text the model reads: the clue, the four options with letters, and the one form of reply asked.
  function prompt(c, ask) {
    return ask + ' ' + c.clue + ' Options: ' + c.options.map(function (o, i) { return L[i] + ') ' + o; }).join('; ') + '. Reply with one letter.';
  }
  // parse(c, text) → { pick, how }: a lone letter A-D, or a letter after answer/option/choose/pick/select, else exactly
// one option named; anything else is no pick. A letter it names counts even when it is wrong: abstaining never hides a miss.
  function parse(c, text) {
    var t = String(text || '').trim();
    if (!t || /\bNO_DATA\b/.test(t)) { return { pick: null, how: 'no_data' }; }
    var m = /^\(?([ABCD])\)?(?:[).:\s]|$)/.exec(t) || /\b(?:[Aa]nswer|[Oo]ption|[Cc]hoose|[Cc]hose|[Pp]ick|[Ss]elect)(?: is)?:?\s*\(?([ABCD])\b/.exec(t);
    if (m) { return { pick: L.indexOf(m[1].toUpperCase()), how: 'letter' }; }
    var low = t.toLowerCase(), hits = c.options.map(function (o, i) { return low.indexOf(o.toLowerCase().replace(/^the /, '')) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
    return hits.length === 1 ? { pick: hits[0], how: 'name' } : { pick: null, how: hits.length ? 'several' : 'none' };
  }
  // score(c, human, model) → both sides with points and the sentence that explains the result.
  // model: null (not run) | { text, source }.
  function score(c, human, model) {
    var h = { pick: human, correct: human === c.key, points: human === c.key ? 1 : 0 }, m;
    if (!model) { m = { status: 'not_run', pick: null, correct: false, points: 0 }; }
    else if (model.source && model.source !== 'model') { m = { status: 'abstained', how: 'page', pick: null, correct: false, points: 0, text: model.text }; }
    else {
      var p = parse(c, model.text);
      m = p.pick === null ? { status: 'abstained', how: p.how, pick: null, correct: false, points: 0, text: model.text }
        : { status: 'answered', how: p.how, pick: p.pick, correct: p.pick === c.key, points: p.pick === c.key ? 1 : 0, text: model.text };
    }
    var name = function (i) { return L[i] + ') ' + c.options[i]; };
    var hs = 'You chose ' + name(h.pick) + (h.correct ? ': right, 1 point.' : ': not this one, 0 points.');
    var ms = m.status === 'not_run' ? 'The model did not run on this device: NOT RUN, no points.'
      : m.status === 'abstained' ? 'The model abstained (' + ({ page: 'the page answered, not the model', no_data: 'it said NO_DATA', none: 'no option in its reply', several: 'it named several options' }[m.how] || m.how) + '): 0 points.'
      : 'The model chose ' + name(m.pick) + (m.correct ? ': right, 1 point.' : ': not this one, 0 points.');
    var verdict = m.status === 'not_run' ? 'Only your answer is scored this round.'
      : h.points > m.points ? 'You win this round.' : m.points > h.points ? 'The model wins this round.' : h.points ? 'Both right: a tie.' : 'Neither scores: a tie at 0.';
    return { human: h, model: m, key: c.key, line: hs + ' ' + ms + ' ' + verdict + ' The answer is ' + name(c.key) + '. ' + c.why };
  }
  // tally(rounds) → the visit's totals; NOT RUN rounds count for the person only.
  function tally(rounds) {
    return rounds.reduce(function (t, r) { t.you += r.human.points; t.model += r.model.points; t.rounds++; if (r.model.status !== 'not_run') { t.asked++; } return t; }, { you: 0, model: 0, rounds: 0, asked: 0 });
  }
  // weight(manifest) → bytes of everything consent will download: runtime and every chunk.
  function weight(m) { return (m.runtime || []).concat(m.chunks || []).reduce(function (s, e) { return s + e.bytes; }, 0); }
  function mb(bytes) { return (bytes / 1e6).toFixed(1) + ' MB'; }
  // compat(win) → the causes that stop this device from running the model; [] when it can.
  function compat(win) {
    var out = [];
    if (typeof win.WebAssembly !== 'object') { out.push('no WebAssembly'); }
    if (!win.crypto || !win.crypto.subtle) { out.push('no SHA-256 here (needs a secure page)'); }
    if (typeof win.fetch !== 'function' || typeof win.Blob !== 'function') { out.push('no fetch or Blob'); }
    return out;
  }
  var api = { NODES: NODES, GAMES: GAMES, node: node, sealPath: sealPath, prompt: prompt, parse: parse, score: score, tally: tally, weight: weight, mb: mb, compat: compat, LETTERS: L };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // ── browser: the brain, shared by every face ──
  var MANIFEST = '/models/web-node/manifest.json', man = null;
  function brain(win) {
    if (win.AtlasWebNodeBrain) { return Promise.resolve(win.AtlasWebNodeBrain); }
    return new Promise(function (ok, no) { var s = win.document.createElement('script'); s.src = '/game/web_node_brain.js'; s.onload = function () { ok(win.AtlasWebNodeBrain); }; s.onerror = function () { no(new Error('engine script not loaded')); }; win.document.head.appendChild(s); });
  }
  // manifest() → the pinned list (a small text file: names, sizes, SHA-256). Reading it downloads no weights.
  function manifest(win) {
    if (man) { return Promise.resolve(man); }
    return win.fetch(MANIFEST, { credentials: 'omit' }).then(function (r) { if (!r.ok) { throw new Error('manifest HTTP ' + r.status); } return r.json(); }).then(function (m) { man = m; return m; });
  }
  function ready(win) { return !!(win.AtlasWebNodeBrain && win.AtlasWebNodeBrain.status && /ready|busy/.test(win.AtlasWebNodeBrain.status())); }
  // install(win, say) → loads after the consent click that called it; say narrates every verified step.
  function install(win, say) { return brain(win).then(function (B) { return B.load({ consent: true, say: say }); }); }
  // ask(win, text, context) → { text, source, sha, ms } measured on this device.
  function ask(win, text, context) {
    var t0 = win.performance.now();
    return win.AtlasWebNodeBrain.reply(text, context).then(function (a) { a.ms = Math.round(win.performance.now() - t0); return a; });
  }
  api.brain = brain; api.manifest = manifest; api.ready = ready; api.install = install; api.ask = ask; api.MANIFEST = MANIFEST;
  root.AtlasNodeTrials = api;
  // OpenWorld's half (node_places.js: seals, Places' list, the cards in the buildings) loads the first time the building
  // sheet opens, so the map's first load does not carry it (web_shell_browser's initial-load budget).
  (function wait(k) {
    var d = root.document, sh = d && d.getElementById('building-sheet');
    if (!sh || !root.MutationObserver) { if (d && d.getElementById('map') && k < 100) { root.setTimeout(function () { wait(k + 1); }, 200); } return; }
    var mo = new root.MutationObserver(function () { if (sh.hidden) { return; } mo.disconnect(); var sc = d.createElement('script'); sc.src = '/game/node_places.js'; d.head.appendChild(sc); });
    mo.observe(sh, { attributes: true, attributeFilter: ['data-at', 'hidden'] }); // the first time the sheet is shown
  }(0));

})(typeof window !== 'undefined' ? window : globalThis);
