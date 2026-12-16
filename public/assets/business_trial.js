// business_trial.js · "Try our locally crafted models" (Sovereign 2026-12-16): a direct, professional test of the
// model that also lives in OpenWorld, without entering the game. Same engine and same cases (node_trials.js), another
// interface: one routing task, real inference on this device after an explicit consent that names the download size,
// the reply as written, how the rule read it, the expected answer, the time measured here and the receipt (the pinned
// manifest). A device that cannot run the model is told so; nothing is simulated. Nothing is sent anywhere.
(function (root) {
  'use strict';
  var doc = root.document, host = doc.getElementById('trial');
  if (!host) { return; }
  var NT = root.AtlasNodeTrials;
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  if (!NT) { host.appendChild(el('p', 'tr-note', 'NO_DATA · the test engine did not load on this page.')); return; }
  var G = NT.GAMES.manifest, causes = NT.compat(root);
  var status = el('p', 'tr-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  function say(t) { status.textContent = t; }

  var lab = el('label', 'tr-label', 'Request to route'); lab.htmlFor = 'tr-case';
  var sel = el('select', 'tr-select'); sel.id = 'tr-case';
  G.cases.forEach(function (c, i) { var o = el('option', null, (i + 1) + '. ' + c.clue); o.value = String(i); sel.appendChild(o); });
  var opts = el('ol', 'tr-opts'); opts.setAttribute('aria-label', 'Destinations the model must choose from');
  function showOptions() { var c = G.cases[+sel.value]; opts.textContent = ''; c.options.forEach(function (o, i) { opts.appendChild(el('li', null, NT.LETTERS[i] + ') ' + o)); }); }
  sel.addEventListener('change', function () { showOptions(); out.textContent = ''; out.removeAttribute('data-result'); });
  var run = el('button', 'biz-primary tr-run', 'Run the model on this request'); run.type = 'button';
  var engine = el('div', 'tr-engine'), out = el('dl', 'tr-out');
  host.append(lab, sel, opts, run, engine, status, out);
  showOptions();

  function row(k, v, cls) { out.appendChild(el('dt', null, k)); var d = el('dd', cls || null, v); out.appendChild(d); return d; }
  function ask() {
    var c = G.cases[+sel.value]; run.disabled = true; out.textContent = ''; say('Running on this device…');
    NT.ask(root, NT.prompt(c, 'Route this request to one destination.'), 'A routing test').then(function (a) {
      var s = NT.score(c, c.key, a), m = s.model, read = m.status === 'answered' ? NT.LETTERS[m.pick] + ') ' + c.options[m.pick] : 'no choice (abstained: ' + ({ page: 'the page answered, not the model', no_data: 'it said NO_DATA', none: 'no destination in its reply', several: 'it named several' }[m.how] || m.how) + ')';
      out.dataset.result = m.status === 'answered' ? (m.correct ? 'correct' : 'wrong') : 'abstained';
      row('Model reply, as written', '“' + a.text + '”', 'tr-raw');
      row('Read by the rule as', read);
      row('Expected', NT.LETTERS[c.key] + ') ' + c.options[c.key] + ' · ' + c.why);
      row('Result', m.status === 'answered' ? (m.correct ? 'Correct' : 'Not correct') : 'Abstained: not counted as correct');
      row('Time on this device', a.ms + ' ms (measured here, for this one request)');
      row('Answer SHA-256', a.sha, 'tr-mono');
      var rc = row('Receipt', ''); var link = el('a', null, 'Pinned manifest: every byte that ran, with its SHA-256'); link.href = NT.MANIFEST; rc.appendChild(link);
      say('Done: ' + (out.dataset.result === 'correct' ? 'correct' : out.dataset.result === 'wrong' ? 'not correct' : 'abstained') + ', ' + a.ms + ' ms on this device.');
      run.disabled = false;
    }, function (e) { run.disabled = false; out.dataset.result = 'failed'; say('NO_DATA · ' + (e.cause || 'model_unavailable') + ' · ' + e.message); });
  }

  if (causes.length) {
    run.disabled = true; run.hidden = true; host.dataset.device = 'incompatible';
    engine.appendChild(el('p', 'tr-note', 'This device cannot run the model (' + causes.join('; ') + '). Nothing is shown in its place: try from a recent desktop or phone browser.'));
    return;
  }
  var note = el('p', 'tr-note', 'Reading the model\'s size…'); engine.appendChild(note);
  NT.manifest(root).then(function (m) {
    var total = NT.mb(NT.weight(m)); run.dataset.bytes = String(NT.weight(m));
    note.textContent = 'The first run downloads ' + total + ' (' + m.model + ', runtime and ' + m.chunks.length + ' pieces, each checked by SHA-256) and keeps it on this device. Nothing is downloaded before you press the button, and the request and the reply never leave your device.';
    var src = el('p', 'tr-note', 'Provenance: ' + m.source + '.'); engine.appendChild(src);
  }, function () { note.textContent = 'NO_DATA · the model list could not be read, so the test cannot start now.'; run.disabled = true; });
  run.addEventListener('click', function () {
    if (NT.ready(root)) { ask(); return; }
    run.disabled = true; say('Downloading and checking the model…');
    NT.install(root, function (t) { say(t); }).then(ask, function (e) { run.disabled = false; say('NO_DATA · ' + (e.cause || 'model_unavailable') + ' · ' + e.message); });
  });
}(window));
