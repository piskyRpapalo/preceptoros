// node_panel.js · the three nodes inside their buildings (Sovereign 2026-12-16): Innkeeper Mossback's front desk in the
// Hostel (bounded tasks for the Map guide, a comparative test model), Captain Ringtail's harbour manifest in the
// Coliseum and the Lab's Tide riddles at the Doctor on duty (two games: decision, result, rematch). Cases, scoring and the model come from node_trials.js,
// the same engine as the Business test. The panel opens inside the building sheet; its heading takes the focus and one
// polite status line says every change. SOLAR-D3: every model step is a span of the page's timeline (timeline.js),
// and each result can be read aloud with a voice of this device. Rounds live in page memory only: no progress, no reward, nothing stored or sent.
(function (root) {
  'use strict';
  var games = {}; // per game: { i: case index, rounds: [] } for this page only
  function T() { return root.AtlasNodeTrials; }
  function el(doc, tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function btn(doc, text, cls) { var b = el(doc, 'button', 'np-b' + (cls ? ' ' + cls : ''), text); b.type = 'button'; return b; }
  // tl(name) → a measured span in the page's timeline (timeline.js, loaded with the panel); a no-op until it is there.
  function tl(name) { var T0 = root.AtlasTimeline; return T0 ? T0.start(name, 'OpenWorld node') : { end: function () {} }; }
  function speakBtn(doc, text) {
    var b = btn(doc, 'Read aloud');
    b.addEventListener('click', function () { if (root.AtlasTimeline) { root.AtlasTimeline.speak(text()); } });
    return b;
  }
  function css(doc) { if (!doc.getElementById('np-css')) { var l = doc.createElement('link'); l.id = 'np-css'; l.rel = 'stylesheet'; l.href = '/game/node_trials.css'; doc.head.appendChild(l); } }

  // engineBlock → the honest state of the model on this device, with the one consent button when it can run.
  function engineBlock(doc, win, status, then) {
    var box = el(doc, 'div', 'np-engine'), NT = T(), causes = NT.compat(win);
    if (NT.ready(win)) { box.appendChild(el(doc, 'p', null, 'The guide is loaded on this device.')); return box; }
    if (causes.length) { box.appendChild(el(doc, 'p', null, 'This device cannot run the guide (' + causes.join('; ') + '). The model’s side stays NOT RUN here.')); box.dataset.state = 'incompatible'; return box; }
    var p = el(doc, 'p', null, 'The model’s side is NOT RUN: the guide is not on this device yet.'); box.appendChild(p);
    var go = btn(doc, 'Download the guide and run it here', 'np-consent'); go.disabled = true; box.appendChild(go);
    var fine = el(doc, 'p', 'np-fine', 'Reading its size…'); box.appendChild(fine);
    NT.manifest(win).then(function (m) {
      var total = NT.mb(NT.weight(m));
      go.textContent = 'Download the guide (' + total + ') and run it here'; go.disabled = false; go.dataset.bytes = String(NT.weight(m));
      fine.textContent = m.model + ' · ' + total + ' in ' + m.chunks.length + ' pieces, each checked by SHA-256, kept on this device. Nothing downloads until you press the button; nothing you choose or the guide says leaves this device.';
    }, function () { fine.textContent = 'NO_DATA · the model list could not be read, so nothing can be downloaded now.'; });
    go.addEventListener('click', function () {
      go.disabled = true; status('Downloading and checking the guide…');
      NT.install(win, function (t) { status(t); }).then(function () { status('The guide is ready on this device.'); then(); },
        function (e) { go.disabled = false; status('NO_DATA · ' + (e.cause || 'model_unavailable') + ' · ' + e.message); });
    });
    return box;
  }

  function game(doc, win, n, body, status) {
    var NT = T(), G = NT.GAMES[n.game], st = games[n.game] || (games[n.game] = { i: 0, rounds: [] });
    function round(again) {
      body.textContent = '';
      var c = G.cases[st.i % G.cases.length], fs = el(doc, 'fieldset', 'np-case'), lg = el(doc, 'legend', null, G.ask);
      fs.appendChild(lg); fs.appendChild(el(doc, 'p', 'np-clue', c.clue));
      var name = 'np-' + n.game + '-' + c.id, lock = btn(doc, 'Lock in my answer', 'np-lock'); lock.disabled = true;
      c.options.forEach(function (o, i) {
        var lab = el(doc, 'label', 'np-opt'), r = doc.createElement('input'); r.type = 'radio'; r.name = name; r.value = String(i);
        r.addEventListener('change', function () { lock.disabled = false; });
        lab.appendChild(r); lab.appendChild(doc.createTextNode(' ' + NT.LETTERS[i] + ') ' + o)); fs.appendChild(lab);
      });
      body.appendChild(el(doc, 'p', 'np-step', 'Case ' + (st.i % G.cases.length + 1) + ' of ' + G.cases.length + (again ? ' · rematch' : '') + ' · you answer first, then the model gets the same case.'));
      body.appendChild(fs); body.appendChild(lock);
      status('Case ' + (st.i % G.cases.length + 1) + ': ' + c.clue);
      lock.addEventListener('click', function () {
        var pick = fs.querySelector('input:checked'); if (!pick) { return; }
        var human = +pick.value; [].forEach.call(fs.querySelectorAll('input'), function (r) { r.disabled = true; }); lock.disabled = true;
        if (!NT.ready(win)) { tl('Model answers ' + n.game + ' case ' + c.id).end('NOT RUN', 'model not on this device'); show(c, human, null); return; }
        status('Your answer is locked. The model reads the same case…');
        var sp = tl('Model answers ' + n.game + ' case ' + c.id);
        NT.ask(win, NT.prompt(c, G.ask), n.name).then(function (a) { sp.end('done'); show(c, human, a); }, function (e) { sp.end('NO_DATA', e.cause || 'model_unavailable'); status('NO_DATA · ' + (e.cause || 'model_unavailable')); show(c, human, null); });
      });
    }
    function show(c, human, a) {
      var s = NT.score(c, human, a), res = el(doc, 'div', 'np-result'); res.dataset.model = s.model.status;
      st.rounds.push(s); var t = NT.tally(st.rounds);
      res.appendChild(el(doc, 'p', 'np-line', s.line));
      if (a) { res.appendChild(el(doc, 'p', 'np-raw', 'The model wrote: “' + a.text + '” · ' + (a.source === 'model' ? 'from the model' : 'from the page, not the model') + ' · ' + a.ms + ' ms on this device')); }
      res.appendChild(el(doc, 'p', 'np-tally', 'This visit: you ' + t.you + ' · model ' + t.model + ' over ' + t.rounds + ' round' + (t.rounds === 1 ? '' : 's') + ' (model asked in ' + t.asked + '). Nothing is kept after you leave.'));
      var row = el(doc, 'p', 'np-row'), again = btn(doc, 'Rematch: the same case'), next = btn(doc, 'Next case');
      again.addEventListener('click', function () { round(true); focusFirst(); });
      next.addEventListener('click', function () { st.i++; round(false); focusFirst(); });
      row.appendChild(again); row.appendChild(next); row.appendChild(speakBtn(doc, function () { return c.clue + ' ' + s.line; })); res.appendChild(row);
      if (!a) { res.appendChild(engineBlock(doc, win, status, function () { st.rounds.pop(); res.remove(); status('The model reads the same case…'); NT.ask(win, NT.prompt(c, G.ask), n.name).then(function (x) { show(c, human, x); }, function () { show(c, human, null); }); })); }
      body.appendChild(res); status(s.line);
    }
    function focusFirst() { var f = body.querySelector('input:not([disabled]), button:not([disabled])'); if (f) { f.focus(); } }
    round(false);
  }

  // The guide's bounded tasks: a place to locate, or a clue to explain. Chosen from lists, never free text.
  function guide(doc, win, n, body, status) {
    var NT = T(), places = ['Hostel', 'Customs of three keys', 'Choir', 'Workshop', 'Coliseum', 'Agora', 'Visitor house', 'Doctor on duty'];
    var clues = NT.GAMES.manifest.cases.concat(NT.GAMES.riddle.cases).map(function (c) { return c.clue; });
    var fs = el(doc, 'fieldset', 'np-case'); fs.appendChild(el(doc, 'legend', null, 'Choose a bounded task'));
    var kind = 'locate', sel = doc.createElement('select'); sel.id = 'np-target'; sel.className = 'np-select';
    var lab = el(doc, 'label', 'np-field', 'Place'); lab.htmlFor = 'np-target';
    function fill() { sel.textContent = ''; (kind === 'locate' ? places : clues).forEach(function (t, i) { var o = el(doc, 'option', null, t); o.value = String(i); sel.appendChild(o); }); lab.textContent = kind === 'locate' ? 'Place' : 'Clue'; }
    [['locate', 'Locate a place and say what it is for'], ['explain', 'Explain a clue in one sentence']].forEach(function (k, i) {
      var l = el(doc, 'label', 'np-opt'), r = doc.createElement('input'); r.type = 'radio'; r.name = 'np-guide-kind'; r.value = k[0]; r.checked = !i;
      r.addEventListener('change', function () { kind = k[0]; fill(); }); l.appendChild(r); l.appendChild(doc.createTextNode(' ' + k[1])); fs.appendChild(l);
    });
    fill(); fs.appendChild(lab); fs.appendChild(sel); body.appendChild(fs);
    var go = btn(doc, 'Ask the guide', 'np-ask'), out = el(doc, 'div', 'np-result'); body.appendChild(go); body.appendChild(out);
    function run() {
      var t = sel.options[sel.selectedIndex].textContent, q = kind === 'locate' ? 'Where in the Capital is the ' + t + ' and what is it for? One sentence.' : 'Explain this clue in one sentence: ' + t;
      out.textContent = ''; go.disabled = true; status('The guide reads: ' + q);
      var sp = tl('Map guide: ' + (kind === 'locate' ? 'locate a place' : 'explain a clue'));
      NT.ask(win, q, 'The Capital').then(function (a) {
        sp.end('done');
        out.dataset.model = a.source === 'model' ? 'answered' : 'page';
        out.appendChild(el(doc, 'p', 'np-line', a.text));
        out.appendChild(el(doc, 'p', 'np-raw', (a.source === 'model' ? 'From the model' : 'From the page, not the model') + ' · ' + a.ms + ' ms on this device · answer SHA-256 ' + a.sha.slice(0, 12) + '… · it can be wrong: Places shows the real buildings.'));
        out.appendChild(speakBtn(doc, function () { return a.text; }));
        go.disabled = false; status(a.text);
      }, function (e) { sp.end('NO_DATA', e.cause || 'model_unavailable'); go.disabled = false; out.dataset.model = 'failed'; status('NO_DATA · ' + (e.cause || 'model_unavailable')); });
    }
    go.addEventListener('click', function () {
      if (NT.ready(win)) { run(); return; }
      out.textContent = ''; out.dataset.model = 'not_run'; out.appendChild(engineBlock(doc, win, status, run)); status('The guide is not on this device yet: NOT RUN.');
    });
  }

  // open(id, sheet, say) → the node's panel inside the building sheet, its heading focused.
  function open(id, sheet, say) {
    var NT = T(), n = NT && NT.node(id), doc = sheet.ownerDocument, win = doc.defaultView;
    if (!n) { say('NO_DATA · node_unknown'); return null; }
    css(doc); var old = sheet.querySelector('.np'); if (old) { old.remove(); }
    var sec = el(doc, 'section', 'np'); sec.id = 'np-' + n.id; sec.dataset.node = n.id; sec.setAttribute('aria-labelledby', 'np-h');
    var h = el(doc, 'h3', 'np-h', n.name); h.id = 'np-h'; h.tabIndex = -1;
    var what = el(doc, 'p', 'np-what', 'Node ' + n.id + ' · ' + n.what + '.'), body = el(doc, 'div', 'np-body');
    // The node's Acho seal (node_trials.js: one harmonic table, drawn here and heard on a press) and what the model is.
    h.insertBefore(NT.seal(doc, n, 28), h.firstChild);
    var sealRow = el(doc, 'p', 'np-row'), hear = btn(doc, 'Listen to its seal');
    hear.addEventListener('click', function () { NT.listen(n, status); }); sealRow.appendChild(hear);
    var note = el(doc, 'p', 'np-note', 'The Map guide here is a small comparative test model, not a guide: in our evaluation (2026-12-16) it chose A every time it answered and got 2 of 12 right. The rules score it as it is.');
    var st = el(doc, 'p', 'np-status'); st.setAttribute('role', 'status'); st.setAttribute('aria-live', 'polite');
    sec.appendChild(h); sec.appendChild(what); sec.appendChild(note); sec.appendChild(sealRow); sec.appendChild(body); sec.appendChild(st);
    var line = sheet.querySelector('.bs-line'); sheet.insertBefore(sec, line || null);
    function status(t) { st.textContent = t; }
    if (n.kind === 'game') { game(doc, win, n, body, status); } else { guide(doc, win, n, body, status); }
    var tlBox = el(doc, 'div', 'np-tl'); sec.appendChild(tlBox);
    function mountTl() { if (root.AtlasTimeline && !tlBox.firstChild) { root.AtlasTimeline.mount(tlBox); } }
    if (root.AtlasTimeline) { mountTl(); } else { var ts = doc.createElement('script'); ts.src = '/assets/timeline.js'; ts.onload = mountTl; doc.head.appendChild(ts); }
    h.focus(); say(n.name + ' · open');
    return sec;
  }
  root.AtlasNodePanel = { open: open };
})(typeof window !== 'undefined' ? window : globalThis);
