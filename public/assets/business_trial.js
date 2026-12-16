// business_trial.js · "Try our locally crafted models" (Sovereign 2026-12-16): a direct, professional test of the
// model that also lives in OpenWorld, without entering the game. Same engine and same cases (node_trials.js), another
// interface: one routing task, real inference on this device after an explicit consent that names the download size,
// the reply as written, how the rule read it, the expected answer, the time measured here and the receipt (the pinned
// manifest). A device that cannot run the model is told so; nothing is simulated. Nothing is sent anywhere.
// SOLAR-D3 (2026-12-16) adds, all on request and all measured here:
//   · the timeline (timeline.js): every step with its start and length, by sight, by ear and as JSON;
//   · «Check the stored model»: the bytes kept on this device hashed again against the manifest;
//   · «Evaluate all six»: every request in its own order and in reverse, to see whether the model follows the
//     meaning or a letter (position bias); stoppable, announced step by step;
//   · «Read aloud» on a result, with a voice of this device only.
(function (root) {
  'use strict';
  var doc = root.document, host = doc.getElementById('trial');
  if (!host) { return; }
  var NT = root.AtlasNodeTrials, TL = root.AtlasTimeline;
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function btn(text, cls) { var b = el('button', cls || 'biz-secondary tr-b', text); b.type = 'button'; return b; }
  if (!NT) { host.appendChild(el('p', 'tr-note', 'NO_DATA · the test engine did not load on this page.')); return; }
  var span = TL ? TL.start.bind(TL) : function () { return { end: function () {} }; };
  var G = NT.GAMES.manifest, causes = NT.compat(root), ASK = 'Route this request to one destination.';
  var status = el('p', 'tr-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  function say(t) { status.textContent = t; }

  var lab = el('label', 'tr-label', 'Request to route'); lab.htmlFor = 'tr-case';
  var sel = el('select', 'tr-select'); sel.id = 'tr-case';
  G.cases.forEach(function (c, i) { var o = el('option', null, (i + 1) + '. ' + c.clue); o.value = String(i); sel.appendChild(o); });
  var opts = el('ol', 'tr-opts'); opts.setAttribute('aria-label', 'Destinations the model must choose from');
  function showOptions() { var c = G.cases[+sel.value]; opts.textContent = ''; c.options.forEach(function (o, i) { opts.appendChild(el('li', null, NT.LETTERS[i] + ') ' + o)); }); }
  sel.addEventListener('change', function () { showOptions(); out.textContent = ''; out.removeAttribute('data-result'); });
  var run = el('button', 'biz-primary tr-run', 'Run the model on this request'); run.type = 'button';
  var steps = el('ol', 'tr-steps'); steps.setAttribute('aria-label', 'Steps of this test');
  ['Consent', 'Download and check', 'Run on this device', 'Read by the rule'].forEach(function (t, i) { var li = el('li', null, t); li.dataset.step = String(i); steps.appendChild(li); });
  var engine = el('div', 'tr-engine'), out = el('dl', 'tr-out'), more = el('div', 'tr-more'), tl = el('div', 'tr-tl');
  host.append(lab, sel, opts, steps, run, engine, status, out, more, tl);
  showOptions();
  if (TL) { TL.mount(tl); }
  step(0);
  // step(i) → marks the steps done up to i (the current one is i+1); none moves on its own.
  function step(i) { [].forEach.call(steps.children, function (li) { var k = +li.dataset.step; li.dataset.state = k < i ? 'done' : k === i ? 'now' : ''; }); }

  function row(k, v, cls) { out.appendChild(el('dt', null, k)); var d = el('dd', cls || null, v); out.appendChild(d); return d; }
  function readAs(c, m) { return m.status === 'answered' ? NT.LETTERS[m.pick] + ') ' + c.options[m.pick] : 'no choice (abstained: ' + ({ page: 'the page answered, not the model', no_data: 'it said NO_DATA', none: 'no destination in its reply', several: 'it named several' }[m.how] || m.how) + ')'; }
  function ask() {
    var c = G.cases[+sel.value], s = span('Ask the model: request ' + (+sel.value + 1), 'Business test');
    run.disabled = true; out.textContent = ''; step(2); say('Running on this device…');
    NT.ask(root, NT.prompt(c, ASK), 'A routing test').then(function (a) {
      s.end('done'); step(3);
      var r = span('Read the reply by the rule', 'Business test');
      var sc = NT.score(c, c.key, a), m = sc.model;
      out.dataset.result = m.status === 'answered' ? (m.correct ? 'correct' : 'wrong') : 'abstained';
      row('Model reply, as written', '“' + a.text + '”', 'tr-raw');
      row('Read by the rule as', readAs(c, m));
      row('Expected', NT.LETTERS[c.key] + ') ' + c.options[c.key] + ' · ' + c.why);
      var verdict = m.status === 'answered' ? (m.correct ? 'Correct' : 'Not correct') : 'Abstained: not counted as correct';
      row('Result', verdict);
      row('Time on this device', a.ms + ' ms (measured here, for this one request)');
      row('Answer SHA-256', a.sha, 'tr-mono');
      var rc = row('Receipt', ''); var link = el('a', null, 'Pinned manifest: every byte that ran, with its SHA-256'); link.href = NT.MANIFEST; rc.appendChild(link);
      var aloud = btn('Read the result aloud'); aloud.addEventListener('click', function () { if (TL) { TL.speak('Request: ' + c.clue + ' The model wrote: ' + a.text + ' The rule read: ' + readAs(c, m) + '. ' + verdict + '.'); } });
      row('Listen', '').appendChild(aloud);
      r.end('done'); step(4);
      say('Done: ' + verdict.toLowerCase() + ', ' + a.ms + ' ms on this device.');
      run.disabled = false; tools();
    }, function (e) { s.end('NO_DATA', e.cause || 'model_unavailable'); run.disabled = false; out.dataset.result = 'failed'; say('NO_DATA · ' + (e.cause || 'model_unavailable') + ' · ' + e.message); });
  }

  // check() → the stored bytes hashed again: each manifest entry against its SHA-256, read from this device's cache.
  function check(m) {
    var s = span('Check the stored model', 'Business test'), c0 = root.performance.now();
    say('Hashing the stored pieces again…');
    return root.caches.open('web-node-brain-1').then(function (c) {
      var all = (m.runtime || []).concat(m.chunks || []);
      return Promise.all(all.map(function (e) {
        return c.match('/web-node-brain/' + e.sha256).then(function (r) {
          if (!r) { return 'missing'; }
          return r.arrayBuffer().then(function (b) { return root.crypto.subtle.digest('SHA-256', b); }).then(function (h) {
            var hex = Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
            return hex === e.sha256 ? 'ok' : 'differs';
          });
        });
      })).then(function (res) {
        var ok = res.filter(function (x) { return x === 'ok'; }).length, miss = res.filter(function (x) { return x === 'missing'; }).length, ms = Math.round(root.performance.now() - c0);
        var t = miss === res.length ? 'Not stored on this device yet: nothing to check.' : ok + ' of ' + res.length + ' stored pieces match their SHA-256' + (miss ? ' (' + miss + ' not stored)' : '') + (ok + miss < res.length ? '; ' + (res.length - ok - miss) + ' DIFFER and will be fetched again' : '') + ' · ' + ms + ' ms.';
        s.end(ok + miss === res.length ? 'done' : 'NO_DATA', ok + miss === res.length ? '' : 'stored bytes differ');
        say(t); more.querySelector('.tr-check-out').textContent = t;
      });
    }, function () { s.end('NOT RUN', 'no CacheStorage here'); say('This browser keeps no stored copy to check (no CacheStorage).'); });
  }

  // evaluate() → the six requests, each in its own order and reversed; the letters are counted, the meaning compared.
  var stop = false;
  function evaluate(go, halt, box) {
    stop = false; go.disabled = true; halt.hidden = false; box.textContent = '';
    var runs = [], jobs = [], s = span('Evaluate all six, both orders', 'Business test');
    G.cases.forEach(function (c, i) {
      jobs.push({ i: i, order: 'given', c: c });
      var rev = c.options.slice().reverse();
      jobs.push({ i: i, order: 'reversed', c: { id: c.id + 'r', clue: c.clue, options: rev, key: 3 - c.key, why: c.why } });
    });
    var table = el('table', 'tr-eval'), head = el('tr'); ['Request', 'Order', 'Reply read as', 'Result', 'ms'].forEach(function (h) { head.appendChild(el('th', null, h)); });
    var thead = el('thead'); thead.appendChild(head); table.appendChild(thead); var tb = el('tbody'); table.appendChild(tb); box.appendChild(table);
    var summary = el('p', 'tr-eval-sum'); box.appendChild(summary);
    function next(k) {
      if (stop || k >= jobs.length) { finish(k); return; }
      var j = jobs[k]; say('Evaluating ' + (k + 1) + ' of ' + jobs.length + ': request ' + (j.i + 1) + ', ' + j.order + ' order.');
      NT.ask(root, NT.prompt(j.c, ASK), 'A routing test').then(function (a) {
        var m = NT.score(j.c, j.c.key, a).model; runs.push({ j: j, m: m, ms: a.ms });
        var tr = el('tr'); [String(j.i + 1), j.order, readAs(j.c, m), m.status === 'answered' ? (m.correct ? 'correct' : 'wrong') : 'abstained', String(a.ms)].forEach(function (v) { tr.appendChild(el('td', null, v)); });
        tb.appendChild(tr); next(k + 1);
      }, function (e) { say('NO_DATA · ' + (e.cause || 'model_unavailable')); finish(k); });
    }
    function finish(k) {
      halt.hidden = true; go.disabled = false;
      var right = runs.filter(function (r) { return r.m.correct; }).length, abst = runs.filter(function (r) { return r.m.status !== 'answered'; }).length;
      var letters = { A: 0, B: 0, C: 0, D: 0 }; runs.forEach(function (r) { if (r.m.status === 'answered') { letters[NT.LETTERS[r.m.pick]]++; } });
      var same = 0, pairs = 0;
      G.cases.forEach(function (c, i) {
        var a = runs.filter(function (r) { return r.j.i === i && r.j.order === 'given'; })[0], b = runs.filter(function (r) { return r.j.i === i && r.j.order === 'reversed'; })[0];
        if (a && b && a.m.status === 'answered' && b.m.status === 'answered') { pairs++; if (a.j.c.options[a.m.pick] === b.j.c.options[b.m.pick]) { same++; } }
      });
      var t = (stop && k < jobs.length ? 'Stopped after ' + runs.length + ' of ' + jobs.length + '. ' : '') + right + ' of ' + runs.length + ' correct, ' + abst + ' abstained. Letters chosen: A ' + letters.A + ', B ' + letters.B + ', C ' + letters.C + ', D ' + letters.D + '. ' +
        (pairs ? 'Same destination in both orders: ' + same + ' of ' + pairs + ' pairs' + (same < pairs ? ' (it follows the letter more than the meaning there)' : '') + '.' : 'No pair answered in both orders.') + ' Measured on this device now; not a benchmark.';
      summary.textContent = t; say(t); s.end(runs.length ? 'done' : 'NOT RUN', stop ? 'stopped' : '');
    }
    next(0);
  }

  var tooled = false;
  function tools() {
    if (tooled) { return; } tooled = true;
    var h = el('h3', 'tr-h', 'Look closer'); more.appendChild(h);
    var chk = btn('Check the stored model'), chkOut = el('p', 'tr-check-out tr-note');
    chk.addEventListener('click', function () { NT.manifest(root).then(check); });
    var go = btn('Evaluate all six, in both orders (12 runs)'), halt = btn('Stop'); halt.hidden = true;
    var est = el('p', 'tr-note', 'Each request runs as given and with its four destinations reversed. A model that understands picks the same destination twice; one that follows a letter does not. At the time of your last run this takes about ' + Math.max(1, Math.round(12 * (lastMs() || 20000) / 60000)) + ' min on this device.');
    var box = el('div', 'tr-eval-box');
    go.addEventListener('click', function () { evaluate(go, halt, box); });
    halt.addEventListener('click', function () { stop = true; say('Stopping after the current run…'); });
    [chk, chkOut, est, go, halt, box].forEach(function (x) { more.appendChild(x); });
  }
  function lastMs() { var r = TL ? TL.list().filter(function (x) { return /^Ask the model/.test(x.name) && x.ms; }).pop() : null; return r ? r.ms : 0; }

  if (causes.length) {
    run.disabled = true; run.hidden = true; host.dataset.device = 'incompatible';
    engine.appendChild(el('p', 'tr-note', 'This device cannot run the model (' + causes.join('; ') + '). Nothing is shown in its place: try from a recent desktop or phone browser.'));
    return;
  }
  var note = el('p', 'tr-note', 'Reading the model\'s size…'); engine.appendChild(note);
  var ms = span('Read the model list (manifest)', 'Business test');
  NT.manifest(root).then(function (m) {
    ms.end('done');
    var total = NT.mb(NT.weight(m)); run.dataset.bytes = String(NT.weight(m));
    note.textContent = 'The first run downloads ' + total + ' (' + m.model + ', runtime and ' + m.chunks.length + ' pieces, each checked by SHA-256) and keeps it on this device. Nothing is downloaded before you press the button, and the request and the reply never leave your device.';
    engine.appendChild(el('p', 'tr-note', 'Provenance: ' + m.source + '.'));
  }, function () { ms.end('NO_DATA', 'manifest unreadable'); note.textContent = 'NO_DATA · the model list could not be read, so the test cannot start now.'; run.disabled = true; });
  run.addEventListener('click', function () {
    if (NT.ready(root)) { ask(); return; }
    run.disabled = true; step(1); say('Downloading and checking the model…');
    var s = span('Download and check the model', 'Business test');
    NT.install(root, function (t) { say(t); }).then(function () { s.end('done'); ask(); }, function (e) { s.end('NO_DATA', e.cause || 'model_unavailable'); step(0); run.disabled = false; say('NO_DATA · ' + (e.cause || 'model_unavailable') + ' · ' + e.message); });
  });
}(window));
