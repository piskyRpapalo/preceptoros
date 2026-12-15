// model_card.js · one model card for every face of PreceptorOS (Sovereign 2026-12-15: «Business presenta la ficha
// profesional; Community podrá llevar al mismo modelo… Ambos consumen el mismo contrato público»). It reads only
// /models/catalog.json (same origin, fixed path) and draws the same card wherever it is asked: /business/ and
// /community/ share this file, its words and its numbers, so for one model and version they cannot disagree.
// A card is id + version + task + evaluation version + receipt. Its four states are never merged: listed, verified in
// the LAB, reproducible demo with a receipt, live demo available. A value nobody measured reads NO_DATA with its cause;
// nothing here is animated, counted up or certified. No network beyond the catalog; no node, no rack, no endpoint.
(function (root) {
  'use strict';
  var CATALOG = '/models/catalog.json';
  function nodata(cause) { return 'NO_DATA (' + String(cause || 'unknown').replace(/_/g, ' ') + ')'; }
  function pct(r) { return r && r.total ? Math.round(1000 * r.correct / r.total) / 10 : null; }
  function fraction(r) { return r && r.total ? r.correct + '/' + r.total + ' (' + pct(r) + '%)' : nodata('no result'); }
  // contract(m) → the five fields both faces must agree on, in one order (tests compare it across pages)
  function contract(m) {
    var e = m.evidence || {}, rc = m.receipt || {};
    return { id: m.id, version: m.version, task: m.task, eval_version: e.eval_version || null, receipt: rc.sha256 || null, result: e.result ? fraction(e.result) : null };
  }
  // states(m) → four plain lines, one per state; never a single «live» badge standing for the others
  function states(m) {
    var s = m.states || {}, lv = s.lab_verified, rd = s.reproducible_demo || {}, ld = s.live_demo || {};
    var lab = lv === true ? 'Verified in the LAB' : 'Not verified in the LAB · ' + nodata(lv && lv.cause);
    return [
      { key: 'listed', on: !!s.listed, text: s.listed ? 'Listed' : 'Not listed' },
      { key: 'lab', on: lv === true, text: lab },
      { key: 'repro', on: !!rd.available, text: rd.available ? 'Reproducible demo with receipt' : 'Reproducible demo · ' + nodata(rd.cause) },
      { key: 'live', on: !!ld.available, text: ld.available ? 'Live demo available' : 'Live demo · not available (' + String(ld.cause || 'unknown').replace(/_/g, ' ') + ')' }
    ];
  }
  function energy(x) { return x && x.value != null ? x.value + ' Wh' : nodata(x && x.cause); }
  var api = { CATALOG: CATALOG, contract: contract, states: states, fraction: fraction, nodata: nodata };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.AtlasModelCard = api;
  var doc = root.document;
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function row(dl, k, v) { dl.append(el('dt', null, k), el('dd', null, v)); }
  // card(m, opts) → <article> for one model. opts.level sets the heading level (2 or 3) so each page keeps its outline.
  function card(m, opts) {
    opts = opts || {}; var e = m.evidence || {}, rc = m.receipt || {}, c = contract(m);
    var a = el('article', 'mc'); a.id = 'model-' + m.id; a.dataset.model = m.id; a.dataset.version = m.version;
    a.dataset.contract = JSON.stringify(c);
    var h = el('h' + (opts.level || 3), 'mc-name', m.name); a.setAttribute('aria-labelledby', a.id + '-h'); h.id = a.id + '-h';
    var meta = el('p', 'mc-meta', 'Version ' + m.version + ' · task ' + m.task + ' · evaluation ' + (e.eval_version || nodata('none')));
    var st = el('ul', 'mc-states'); st.setAttribute('aria-label', 'States of ' + m.name);
    states(m).forEach(function (s) { var li = el('li', null, s.text); li.dataset.state = s.key; li.dataset.on = s.on ? '1' : '0'; st.append(li); });
    var does = el('p', 'mc-does'); does.append(el('strong', null, 'What it does. '), m.does);
    var not = el('p', 'mc-not'); not.append(el('strong', null, 'What it does not do. '), m.does_not);
    var spec = el('dl', 'mc-spec');
    row(spec, 'Architecture', m.architecture); row(spec, 'Parameters', m.parameters != null ? Number(m.parameters).toLocaleString('en') : nodata('not stated'));
    row(spec, 'Size', m.size || nodata('not stated')); row(spec, 'Runs on', m.runs_on); row(spec, 'Compared with', m.compared_with);
    var ev = el('section', 'mc-evidence'); ev.setAttribute('aria-label', 'Evidence for ' + m.name);
    ev.append(el('h' + ((opts.level || 3) + 1), null, 'Evidence'));
    var t = el('table', 'mc-table'); var cap = el('caption', null, 'Evaluation ' + (e.eval_version || '') + ' · ' + (e.set || nodata('set not stated'))); t.append(cap);
    var head = el('tr'); head.append(el('th', null, 'Who'), el('th', null, 'Correct')); head.children[0].scope = 'col'; head.children[1].scope = 'col';
    var r1 = el('tr'), r2 = el('tr'); var th1 = el('th', null, m.name), th2 = el('th', null, (e.reference && e.reference.name) || 'Reference'); th1.scope = 'row'; th2.scope = 'row';
    r1.append(th1, el('td', null, fraction(e.result))); r2.append(th2, el('td', null, e.reference ? fraction(e.reference) : nodata('no reference')));
    var tb = el('tbody'); tb.append(r1, r2); var th = el('thead'); th.append(head); t.append(th, tb);
    var ed = el('dl', 'mc-spec');
    row(ed, 'Verdict', e.verdict || nodata('none')); row(ed, 'Weights', e.weights || nodata('not stated')); row(ed, 'Limits', e.limits || nodata('not stated'));
    var en = e.energy || {}; row(ed, 'Inference energy', energy(en.inference_wh)); row(ed, 'Training energy', energy(en.training_wh));
    if (en.observed_note) { row(ed, 'About energy', en.observed_note); }
    row(ed, 'Receipt', (rc.source || nodata('no receipt')) + (rc.observed ? ' · ' + rc.observed : ''));
    var sha = el('dd', 'mc-sha'); var code = el('code', null, rc.sha256 || nodata('no digest')); sha.append(code, el('span', 'mc-small', ' A digest identifies bytes; it is not a signature.'));
    ed.append(el('dt', null, 'SHA-256'), sha);
    ev.append(t, ed);
    a.append(h, meta, st, does, not, spec, ev);
    var rd = (m.states || {}).reproducible_demo || {};
    if (rd.available && rd.where && opts.demoLink !== false) { var p = el('p', 'mc-try'); var l = el('a', 'mc-go', 'Try it in your browser'); l.href = rd.where; p.append(l, el('span', 'mc-small', ' · it runs on your device after you consent to the download.')); a.append(p); }
    return a;
  }
  // load() → the catalog, or a rejection with its cause (the page then says NO_DATA instead of drawing anything)
  function load() {
    return root.fetch(CATALOG, { credentials: 'omit', cache: 'no-cache' }).then(function (r) { if (!r.ok) { throw new Error('catalog_http_' + r.status); } return r.json(); })
      .then(function (d) { if (!d || d.schema !== 'preceptoros.model-card/1' || !Array.isArray(d.models)) { throw new Error('catalog_schema_mismatch'); } return d; });
  }
  // mount(where, pick, opts) → draws the cards whose id passes pick; on failure one honest line, never a fake card
  function mount(where, pick, opts) {
    if (!where) { return Promise.resolve(null); }
    where.setAttribute('aria-busy', 'true');
    return load().then(function (d) {
      var list = d.models.filter(function (m) { return !pick || pick(m); });
      where.replaceChildren.apply(where, list.map(function (m) { return card(m, opts); }));
      where.removeAttribute('aria-busy'); return d;
    }).catch(function (x) { where.removeAttribute('aria-busy'); where.replaceChildren(el('p', 'mc-nodata', 'Model catalog: ' + nodata(x && x.message))); return null; });
  }
  api.card = card; api.load = load; api.mount = mount;
}(typeof window !== 'undefined' ? window : globalThis));
