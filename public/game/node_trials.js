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
    { id: 'node-hostel-guide', building: 'hostel', place: 'Hostel', option: 'guide-node', kind: 'guide', name: 'Innkeeper Mossback\'s front desk', what: 'ask the Map guide a bounded task' },
    { id: 'node-coliseum-manifest', building: 'coliseum', place: 'Coliseum', option: 'manifest', kind: 'game', game: 'manifest', name: 'Captain Ringtail\'s harbour manifest', what: 'name the house a supply crate is going to, from its harbour clues' },
    { id: 'node-doctor-riddle', building: 'doctor', place: 'Doctor on duty', option: 'riddle', kind: 'game', game: 'riddle', name: 'The Lab\'s Tide riddles', what: 'answer a riddle from the notes of The Silent Tide, kept in the Lab' }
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
  var api = { NODES: NODES, GAMES: GAMES, node: node, prompt: prompt, parse: parse, score: score, tally: tally, weight: weight, mb: mb, compat: compat, LETTERS: L };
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

  // ── OpenWorld: Places lists the nodes; each goes to its building, the same sheet a tap on that building opens ──
  // building_sheet.js marks the place it shows (data-at: '' for Places, else the building id). On Places the three
  // nodes are listed after the buildings; a node's panel leaves when its building does.
  var doc = root.document, sheet = null, waits = 0;
  function go(id) {
    var n = node(id), BS = root.AtlasBuildingSheet; if (!n || !BS || !BS.open(n.building)) { return false; }
    var tries = 0, from = doc.activeElement;
    // focus the node's card once it is drawn, unless the person has already moved the focus elsewhere
    (function focus() {
      var moved = doc.activeElement && doc.activeElement !== from && doc.activeElement !== doc.body && sheet.contains(doc.activeElement) && !doc.activeElement.classList.contains('bs-card');
      if (moved) { return; }
      var o = sheet.dataset.at === n.building && sheet.querySelector('[data-option="' + n.option + '"]'); if (o) { o.focus(); } else if (tries++ < 40) { root.setTimeout(focus, 50); }
    }());
    return true;
  }
  function paint(b, name) { var G = root.AtlasGamepad; if (G && G.paint) { G.paint(b, name); } }
  // card(n) → the node's own card; pressing it opens the panel (node_panel.js, loaded on the first press).
  function card(n) {
    var b = doc.createElement('button'); b.type = 'button'; b.className = 'bs-card bs-node-card';
    b.textContent = 'Node \u00B7 ' + n.what; b.dataset.option = n.option; b.dataset.nodeId = n.id; paint(b, n.id);
    b.addEventListener('click', function () {
      var say = function (t) { var l = sheet.querySelector('.bs-line'); if (l) { l.textContent = t; } };
      if (root.AtlasNodePanel) { root.AtlasNodePanel.open(n.id, sheet, say); return; }
      var s = doc.createElement('script'); s.src = '/game/node_panel.js'; s.onload = function () { root.AtlasNodePanel.open(n.id, sheet, say); };
      s.onerror = function () { say('NO_DATA \u00B7 piece_not_loaded'); }; doc.head.appendChild(s);
    });
    return b;
  }
  // places() → after the sheet's own list (never inside it: the list is the signed contract's): on Places the three
  // nodes, each going to its building; inside a node's building, that node's card.
  function places() {
    var at = sheet.dataset.at, np = sheet.querySelector('.np'), list = sheet.querySelector('.bs-list'), box = sheet.querySelector('.bs-nodes');
    if (np && (!node(np.dataset.node) || node(np.dataset.node).building !== at)) { np.remove(); }
    var here = NODES.filter(function (x) { return x.building === at; })[0], want = at === '' ? 'places' : here ? at : '';
    if (box && box.dataset.for === want) { return; }
    if (box) { box.remove(); }
    if (!want || !list) { return; }
    box = doc.createElement('section'); box.className = 'bs-nodes'; box.dataset.for = want; box.setAttribute('aria-labelledby', 'bs-nodes-h');
    var h = doc.createElement('h3'); h.id = 'bs-nodes-h'; h.className = 'bs-nodes-h'; h.textContent = here ? 'Node in this building' : 'Nodes'; box.appendChild(h);
    var ul = doc.createElement('ul'); ul.className = 'bs-nodes-list'; ul.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:6px';
    (here ? [here] : NODES).forEach(function (n) {
      var li = doc.createElement('li'), b;
      if (here) { b = card(n); } else {
        b = doc.createElement('button'); b.type = 'button'; b.className = 'bs-card bs-node';
        b.textContent = n.name + ' \u00B7 ' + n.place; b.dataset.nodeId = n.id; b.dataset.building = n.building;
        b.setAttribute('aria-description', 'Node ' + n.id + ': ' + n.what);
        paint(b, n.id); b.addEventListener('click', function () { go(n.id); });
      }
      li.appendChild(b); ul.appendChild(li);
    });
    box.appendChild(ul); list.parentNode.insertBefore(box, list.nextSibling);
  }
  // The sheet is mounted by building_sheet.js, which the pad loads alongside this file: wait for it a little.
  (function watch() {
    sheet = doc && doc.getElementById('building-sheet');
    if (sheet && root.MutationObserver) { new root.MutationObserver(places).observe(sheet, { attributes: true, attributeFilter: ['data-at'], childList: true }); places(); }
    else if (doc && waits++ < 100) { root.setTimeout(watch, 200); }
  }());
  api.go = go;
})(typeof window !== 'undefined' ? window : globalThis);
