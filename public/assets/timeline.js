// timeline.js · time × actions, measured (SOLAR-D3, Sovereign 2026-12-16). Every step a person starts (a consent, a
// download, a check, a question to the model, a panel that opens) is a span with its start and end on this page's own
// monotonic clock (performance.now, in ms since the page opened) and how it ended: done, NO_DATA (with its cause) or
// NOT RUN. Nothing is estimated and nothing leaves the device. One state, three views (the Acho rule: the same measured
// state by sight, by ear and as data):
//   eyes     a list with one bar per step, scaled to the slowest step;
//   ears     a polite live line when a step ends, and «Read aloud», which speaks only with a voice of this device
//            (SpeechSynthesisVoice.localService): a network voice would send the words away, so it is never used;
//   machines AtlasTimeline.list() and «Download as JSON» (a local file, made here).
// Reduced motion: bars are drawn at their length, no growth. No clock of its own, no loop, no storage.
(function (root) {
  'use strict';
  var doc = root.document, rows = [], hosts = [], seq = 0, MAX = 200;
  function now() { return Math.round(root.performance.now()); }
  function calm() { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  // start(name, where) → { end(status, note) }: one span; status is 'done' unless the step failed or did not run.
  function start(name, where) {
    var r = { id: ++seq, name: String(name), where: String(where || ''), t0: now(), t1: null, ms: null, status: 'running', note: '' };
    rows.push(r); if (rows.length > MAX) { rows.shift(); }
    paint();
    return { end: function (status, note) {
      if (r.t1 !== null) { return r; }
      r.t1 = now(); r.ms = r.t1 - r.t0; r.status = status || 'done'; r.note = note ? String(note) : '';
      paint(); announce(line(r)); return r;
    } };
  }
  function word(r) { return r.status === 'done' ? r.ms + ' ms' : r.status === 'running' ? 'running' : r.status + (r.note ? ' (' + r.note + ')' : ''); }
  function line(r) { return r.name + ': ' + word(r) + '.'; }
  function list() { return rows.map(function (r) { return { id: r.id, name: r.name, where: r.where, t0_ms: r.t0, t1_ms: r.t1, ms: r.ms, status: r.status, note: r.note }; }); }
  function json() { return JSON.stringify({ schema: 'preceptoros.timeline/1', clock: 'performance.now ms since this page opened', page: root.location ? root.location.pathname : '', steps: list() }, null, 1); }

  // voice() → a voice that speaks on this device, or null.
  function voice() {
    var S = root.speechSynthesis; if (!S || !S.getVoices) { return null; }
    var lang = (doc.documentElement.lang || 'en').slice(0, 2), vs = S.getVoices().filter(function (v) { return v.localService; });
    return vs.filter(function (v) { return v.lang && v.lang.slice(0, 2) === lang; })[0] || vs[0] || null;
  }
  // speak(text) → true when a local voice read it; false (and why, in the live line) otherwise.
  function speak(text) {
    var v = voice();
    if (!v) { announce('Read aloud: no voice on this device works without the network, so nothing was read.'); return false; }
    var u = new root.SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 1;
    root.speechSynthesis.cancel(); root.speechSynthesis.speak(u); return true;
  }

  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function announce(t) { hosts.forEach(function (h) { h.live.textContent = t; }); }
  function paint() {
    hosts.forEach(function (h) {
      // only finished steps have a length worth a bar: NOT RUN and NO_DATA are words, not times
      var done = rows.filter(function (r) { return r.status === 'done'; }), max = Math.max.apply(null, [1].concat(done.map(function (r) { return r.ms; })));
      h.sum.textContent = 'Timeline · ' + rows.length + ' step' + (rows.length === 1 ? '' : 's') + (done.length ? ' · slowest ' + max + ' ms' : '');
      h.ol.textContent = '';
      rows.forEach(function (r) {
        var li = el('li', 'tl-row'); li.dataset.status = r.status;
        var bar = el('span', 'tl-bar'); bar.setAttribute('aria-hidden', 'true');
        var fill = el('span', 'tl-fill'); fill.dataset.share = r.status !== 'done' ? '0' : (r.ms / max).toFixed(4);
        fill.style.transform = 'scaleX(' + (calm() || h.shown[r.id] ? fill.dataset.share : 0) + ')';
        bar.appendChild(fill);
        li.appendChild(el('span', 'tl-at', '+' + r.t0 + ' ms')); li.appendChild(el('span', 'tl-name', r.name)); li.appendChild(bar); li.appendChild(el('span', 'tl-ms', word(r)));
        h.ol.appendChild(li);
        if (!calm() && !h.shown[r.id] && r.ms !== null) { h.shown[r.id] = true; root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { fill.style.transform = 'scaleX(' + fill.dataset.share + ')'; }); }); }
      });
    });
  }
  // mount(host) → the three views in a closed disclosure: list, live line, Read aloud, Download as JSON.
  function mount(host) {
    if (!doc.getElementById('tl-css')) { var l = doc.createElement('link'); l.id = 'tl-css'; l.rel = 'stylesheet'; l.href = '/assets/timeline.css'; doc.head.appendChild(l); }
    var d = el('details', 'tl'), sum = el('summary', 'tl-sum'), ol = el('ol', 'tl-list'), live = el('p', 'tl-live');
    live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
    var row = el('p', 'tl-tools'), read = el('button', 'tl-b', 'Read aloud'), save = el('button', 'tl-b', 'Download as JSON');
    read.type = save.type = 'button';
    read.addEventListener('click', function () { speak(rows.length ? rows.map(line).join(' ') : 'The timeline is empty.'); });
    save.addEventListener('click', function () {
      var a = el('a'); a.href = URL.createObjectURL(new Blob([json()], { type: 'application/json' })); a.download = 'preceptoros-timeline.json';
      doc.body.appendChild(a); a.click(); a.remove(); root.setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    row.appendChild(read); row.appendChild(save);
    d.appendChild(sum); d.appendChild(el('p', 'tl-note', 'Each step this page started for you, on its own clock (ms since the page opened). Nothing here is sent anywhere.')); d.appendChild(ol); d.appendChild(row);
    host.appendChild(d); host.appendChild(live);
    hosts.push({ sum: sum, ol: ol, live: live, shown: {} }); paint();
    return d;
  }
  root.AtlasTimeline = { start: start, list: list, json: json, mount: mount, speak: speak, voice: voice };
}(window));
