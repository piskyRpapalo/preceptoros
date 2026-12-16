// node_places.js · the OpenWorld half of the node engine (split from node_trials.js on 2026-12-16 to keep each file
// under its 7,168 B gzip budget). It needs AtlasNodeTrials (node_trials.js, loaded before it by the pad) and adds:
// the nodes' Acho seals and their sound on a press, Places' list of nodes, each node's card in its building, and the
// conquest houses' links. Same contract, same names: AtlasNodeTrials.seal, .listen, .go.
(function (root) {
  'use strict';
  var tries = 0;
  function boot() {
  var api = root.AtlasNodeTrials;
  if (!api) { if (tries++ < 50) { root.setTimeout(boot, 100); } return; } // the engine loads alongside; wait for it a little
  if (api.seal) { return; } // once
  var NODES = api.NODES, node = api.node, sealPath = api.sealPath;
  // seal(doc, n, px) → the node's seal as a small SVG in the text colour; decorative (its words say the same).
  function seal(doc, n, px) {
    var NS = 'http://www.w3.org/2000/svg', svg = doc.createElementNS(NS, 'svg'), p = doc.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '-2 -2 ' + (2 * 12 + 4) + ' ' + (2 * 12 + 4)); svg.setAttribute('width', px); svg.setAttribute('height', px);
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'nt-seal'); svg.setAttribute('focusable', 'false');
    p.setAttribute('d', sealPath(n, 12)); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '2'); p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p); return svg;
  }
  // listen(n, say) → the seal's own sound, only on a press: the Acho frame of the node (state_frames.js) through
  // acho_sonify.js (loaded now) on a new AudioContext. No sound module, no audio output: NO_DATA with its cause.
  function listen(n, say) {
    var F = root.AtlasStateFrames, Ctx = root.AudioContext || root.webkitAudioContext;
    if (!F) { say('NO_DATA · the frame module is not on this page'); return; }
    if (!Ctx) { say('NO_DATA · this browser has no audio output'); return; }
    function go() {
      var S = root.AtlasSonifyAcho, fr = F.stateFrame({ id: n.id, sentence: n.name, waves: [n.wave] }), r = S.sonify(fr);
      if (!r.ok) { say(/^NO_DATA/.test(r.cause) ? r.cause : 'NO_DATA · ' + r.cause); return; }
      try { var c = new Ctx(); say('Playing the seal of ' + n.name + ': ' + S.play(r, c) + ' voice' + (r.voices.length === 1 ? '' : 's') + '.'); } catch (e) { say('NO_DATA · the audio output refused'); }
    }
    if (root.AtlasSonifyAcho) { go(); return; }
    var sc = root.document.createElement('script'); sc.src = '/game/acho_sonify.js'; sc.onload = go; sc.onerror = function () { say('NO_DATA · the sound module could not be loaded'); }; root.document.head.appendChild(sc);
  }
  api.seal = seal; api.listen = listen;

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
    b.textContent = 'Node \u00B7 ' + n.what; b.dataset.option = n.option; b.dataset.nodeId = n.id; paint(b, n.id); b.insertBefore(seal(doc, n, 20), b.firstChild);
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
  // The three houses that open with a conquest (ow_calm.js) point to the nodes once the visitor's own conquest has
  // opened them: the lock is read from the map as it is, nothing is stored, owned or promised.
  var CONQUEST = ['choir', 'customs', 'agora'];
  function lockedHere(at) {
    var MP = root.AtlasMapPainter, C = root.AtlasOwCalm, V = MP && MP.view && MP.view();
    var m = V && V.world && V.world.markList ? V.world.markList.filter(function (x) { return x.id === at && x.town && !x.fog; })[0] : null;
    return !(C && C.locked && m) || C.locked(m);
  }
  // workshop(box) → the Workshop's read-only view of the LoRAtelier register (loratelier.js): what the app projects,
  // nothing owned, nothing changed in the visit. A button opens it; Escape closes it and gives the focus back to it.
  function workshop(box) {
    var h = doc.createElement('h3'); h.id = 'bs-nodes-h'; h.className = 'bs-nodes-h'; h.textContent = 'LoRAtelier register'; box.appendChild(h);
    var p = doc.createElement('p'); p.className = 'bs-nodes-note'; p.textContent = 'The workshop of local models keeps a public register. Reading it changes nothing in your visit.'; box.appendChild(p);
    var b = doc.createElement('button'); b.type = 'button'; b.className = 'bs-card lr-open'; b.textContent = 'Read the LoRAtelier register'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'lr-region'); paint(b, 'loratelier');
    var reg = doc.createElement('div'); reg.id = 'lr-region'; reg.className = 'lr-region'; reg.setAttribute('role', 'region'); reg.setAttribute('aria-labelledby', 'bs-nodes-h'); reg.hidden = true; reg.tabIndex = -1; // a reader can be sent into it; Escape from inside returns to the button
    var st = doc.createElement('p'); st.className = 'lr-status'; st.setAttribute('role', 'status'); st.setAttribute('aria-live', 'polite');
    function shut() { reg.hidden = true; b.setAttribute('aria-expanded', 'false'); b.focus(); }
    function fill() { root.AtlasLoRAtelier.load().then(function (pr) { reg.textContent = ''; reg.appendChild(root.AtlasLoRAtelier.render(doc, pr)); st.textContent = pr.ok ? pr.entries.length + ' records read: ' + pr.entries.map(root.AtlasLoRAtelier.line).join(' ') : (pr.why || 'NO_DATA'); }); }
    b.addEventListener('click', function () {
      if (!reg.hidden) { shut(); return; }
      reg.hidden = false; b.setAttribute('aria-expanded', 'true'); reg.textContent = 'Reading the register…';
      if (root.AtlasLoRAtelier) { fill(); return; }
      var sc = doc.createElement('script'); sc.src = '/assets/loratelier.js'; sc.onload = fill; sc.onerror = function () { reg.textContent = 'NO_DATA · the register could not be read now.'; }; doc.head.appendChild(sc);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !reg.hidden) { e.preventDefault(); e.stopPropagation(); shut(); } });
    box.appendChild(b); box.appendChild(reg); box.appendChild(st);
  }
  function places() {
    var at = sheet.dataset.at, np = sheet.querySelector('.np'), list = sheet.querySelector('.bs-list'), box = sheet.querySelector('.bs-nodes');
    if (np && (!node(np.dataset.node) || node(np.dataset.node).building !== at)) { np.remove(); }
    var here = NODES.filter(function (x) { return x.building === at; })[0], won = CONQUEST.indexOf(at) >= 0;
    var want = at === '' ? 'places' : here ? at : won ? at + ':' + (lockedHere(at) ? 'locked' : 'open') : at === 'workshop' ? 'workshop:register' : '';
    if (box && box.dataset.for === want) { return; }
    if (box) { box.remove(); }
    if (!want || !list) { return; }
    box = doc.createElement('section'); box.className = 'bs-nodes'; box.dataset.for = want; box.setAttribute('aria-labelledby', 'bs-nodes-h');
    if (want === 'workshop:register') { workshop(box); list.parentNode.insertBefore(box, list.nextSibling); return; }
    var h = doc.createElement('h3'); h.id = 'bs-nodes-h'; h.className = 'bs-nodes-h'; h.textContent = here ? 'Node in this building' : won ? 'Nodes of the Capital' : 'Nodes'; box.appendChild(h);
    if (won && lockedHere(at)) {
      var p0 = doc.createElement('p'); p0.className = 'bs-nodes-note'; p0.textContent = 'This house opens with a conquest of yours. Its nodes are the Capital\'s three: Places lists them for everyone in the meantime.';
      box.appendChild(p0); list.parentNode.insertBefore(box, list.nextSibling); return;
    }
    if (won) { var p1 = doc.createElement('p'); p1.className = 'bs-nodes-note'; p1.textContent = 'Opened by your conquest on this visit. The Capital\'s nodes, one step away:'; box.appendChild(p1); }
    var ul = doc.createElement('ul'); ul.className = 'bs-nodes-list'; ul.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:6px';
    (here && !won ? [here] : NODES).forEach(function (n) {
      var li = doc.createElement('li'), b;
      if (here && !won) { b = card(n); } else {
        b = doc.createElement('button'); b.type = 'button'; b.className = 'bs-card bs-node';
        b.textContent = n.name + ' \u00B7 ' + n.place; b.dataset.nodeId = n.id; b.dataset.building = n.building; b.insertBefore(seal(doc, n, 20), b.firstChild);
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
  }
  boot();
}(window));
