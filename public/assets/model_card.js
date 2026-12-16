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
  // a value nobody measured wears its own badge, so NO_DATA never reads like a number
  function val(v) { var t = String(v); if (/^NO_DATA/.test(t)) { return el('span', 'mc-nd', t); } return doc.createTextNode(t); }
  function row(dl, k, v, mono) { var dd = el('dd', mono ? 'mc-data' : null); dd.append(val(v)); dl.append(el('dt', null, k), dd); }
  function short(h) { return h && h.length > 16 ? h.slice(0, 8) + '…' + h.slice(-6) : h; }
  // bar(label, r, wins) → one line of the comparison: who, a bar as long as the share correct, the fraction in figures
  function bar(label, r, wins) {
    var li = el('li', 'mc-bar' + (wins ? ' mc-win' : '')), share = r && r.total ? r.correct / r.total : 0;
    var who = el('span', 'mc-who', label + (wins ? ' · wins' : '')), track = el('span', 'mc-track'), fill = el('span', 'mc-fill');
    track.setAttribute('aria-hidden', 'true'); fill.style.setProperty('--s', String(Math.round(share * 1e6) / 1e6)); fill.dataset.share = String(Math.round(share * 1e6) / 1e6); track.append(fill); // drawn as scaleX: the exact share
    li.append(who, track, el('span', 'mc-data mc-frac', fraction(r))); return li;
  }
  // card(m, opts) → <article> for one model: a header (name, version, states), what it does and does not, its spec in
  // figures, the evidence as a direct comparison with its reference, and a receipt footer with the digest to copy.
  // opts.level sets the heading level (2 or 3) so each page keeps its outline. The words and figures are the contract's.
  function card(m, opts) {
    opts = opts || {}; var e = m.evidence || {}, rc = m.receipt || {}, c = contract(m), L = opts.level || 3;
    var a = el('article', 'mc'); a.id = 'model-' + m.id; a.dataset.model = m.id; a.dataset.version = m.version;
    a.dataset.contract = JSON.stringify(c);
    var head = el('header', 'mc-head'), h = el('h' + L, 'mc-name', m.name); h.id = a.id + '-h'; a.setAttribute('aria-labelledby', h.id);
    var meta = el('p', 'mc-meta mc-data', 'v ' + m.version + ' · ' + m.task + ' · eval ' + (e.eval_version || nodata('none')));
    var st = el('ul', 'mc-states'); st.setAttribute('aria-label', 'States of ' + m.name);
    states(m).forEach(function (s) { var li = el('li', null, s.text); li.dataset.state = s.key; li.dataset.on = s.on ? '1' : '0'; st.append(li); });
    head.append(h, meta, st);
    var does = el('p', 'mc-does'); does.append(el('strong', null, 'What it does. '), m.does);
    var not = el('p', 'mc-not'); not.append(el('strong', null, 'What it does not do. '), m.does_not);
    var spec = el('dl', 'mc-spec');
    row(spec, 'Architecture', m.architecture, true); row(spec, 'Parameters', m.parameters != null ? Number(m.parameters).toLocaleString('en') : nodata('not stated'), true);
    row(spec, 'Size', m.size || nodata('not stated'), true); row(spec, 'Runs on', m.runs_on); row(spec, 'Compared with', m.compared_with);
    var ev = el('section', 'mc-evidence'); ev.setAttribute('aria-label', 'Evidence for ' + m.name);
    ev.append(el('h' + (L + 1), null, 'Evidence'), el('p', 'mc-small mc-data', 'Evaluation ' + (e.eval_version || '') + ' · ' + (e.set || nodata('set not stated'))));
    var mine = e.result ? e.result.correct / e.result.total : -1, ref = e.reference && e.reference.total ? e.reference.correct / e.reference.total : -1;
    var cmp = el('ul', 'mc-compare'); cmp.setAttribute('aria-label', 'Correct answers, ' + m.name + ' against its reference');
    cmp.append(bar(m.name, e.result, mine > ref && ref >= 0), e.reference ? bar(e.reference.name || 'Reference', e.reference, ref > mine) : el('li', 'mc-bar', nodata('no reference')));
    var verdict = el('p', 'mc-verdict'); verdict.append(el('strong', null, 'Verdict. '), e.verdict || nodata('none'));
    var ed = el('dl', 'mc-spec');
    row(ed, 'Weights', e.weights || nodata('not stated')); row(ed, 'Limits', e.limits || nodata('not stated'));
    var en = e.energy || {}; row(ed, 'Inference energy', energy(en.inference_wh), true); row(ed, 'Training energy', energy(en.training_wh), true);
    if (en.observed_note) { row(ed, 'About energy', en.observed_note); }
    ev.append(cmp, verdict, ed);
    var foot = el('footer', 'mc-receipt'); foot.setAttribute('aria-label', 'Receipt for ' + m.name);
    var src = el('p', 'mc-small', 'Receipt · ' + (rc.source || nodata('no receipt')) + (rc.observed ? ' · ' + rc.observed : ''));
    var line = el('p', 'mc-hash');
    if (rc.sha256) {
      var code = el('code', 'mc-data', short(rc.sha256)); code.title = rc.sha256; code.setAttribute('aria-label', 'SHA-256 ' + rc.sha256);
      var copy = el('button', 'mc-copy', 'Copy SHA-256'); copy.type = 'button'; var said = el('span', 'mc-said'); said.setAttribute('role', 'status');
      copy.addEventListener('click', function () {
        var done = function (ok) { said.textContent = ok ? 'Copied.' : 'Copy unavailable here: select the digest instead.'; };
        try { root.navigator.clipboard.writeText(rc.sha256).then(function () { done(true); }, function () { done(false); }); } catch (x) { done(false); }
      });
      line.append(el('span', 'mc-k', 'SHA-256 '), code, ' ', copy, ' ', said);
    } else { line.append(val(nodata('no digest'))); }
    foot.append(src, line, el('p', 'mc-small', 'A digest identifies bytes; it is not a signature.'));
    a.append(head, does, not, spec, ev, foot);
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
