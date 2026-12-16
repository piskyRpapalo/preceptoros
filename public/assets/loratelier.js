// loratelier.js · the public projection of LoRAtelier (LORAPP-ICM-WEB-1216, the Sovereign's order via Dots). LoRAtelier
// is an app of the local centre, like Telemetry; NAV0 is one trial inside it. The web only shows what that app chose
// to project, /models/loratelier.json: a closed list of two records that point to their cards in /models/catalog.json.
// The evidence is never copied. Reading the register changes nothing, opens no app and calls nothing but those two
// same-origin files, and only when a person asks for it.
// The export gate (pure, below) decides what may be shown:
//   · only the two known records (nav0, web-guide); any other id is refused;
//   · status CURRENT or HISTORICAL only; DRAFT, WITHDRAWN and anything else are refused, never shown;
//   · parity: the record's card must exist with the same revision and the same receipt SHA-256, or it is refused;
//   · CURRENT is shown only with an approval in force for that very revision. A correct hash is not enough: a revoked
//     approval, an approval of another revision, or one this page cannot check (NOT_VERIFIABLE, today's case) shows the
//     record as a past record, with the reason;
//   · nothing in the register runs a model. «Try a model» lives only where the real test runs.
// Queen is not connected: nothing here speaks as Queen.
(function (root) {
  'use strict';
  var IDS = ['nav0', 'web-guide'], STATUS = ['CURRENT', 'HISTORICAL'];
  var WHY = {
    NOT_VERIFIABLE: 'its approval cannot be checked from this page',
    REVOKED: 'its approval was revoked',
    OTHER_REVISION: 'its approval is for another revision',
    MISSING: 'it has no approval record',
    HISTORICAL: 'the app marks it as a past record'
  };
  // project(reg, cat) → { ok, entries: [...shown], refused: [{ id, why }] }: the gate, with no side effect.
  function project(reg, cat) {
    var out = { ok: false, entries: [], refused: [] };
    if (!reg || reg.schema !== 'preceptoros.loratelier-projection/1' || !Array.isArray(reg.entries)) { out.why = 'NO_DATA · the register is missing or of another kind'; return out; }
    var cards = {}; ((cat && cat.models) || []).forEach(function (m) { cards[m.id] = m; });
    reg.entries.forEach(function (e) {
      var id = e && typeof e.id === 'string' ? e.id : '?';
      if (IDS.indexOf(id) < 0) { out.refused.push({ id: id, why: 'not in the closed list' }); return; }
      if (STATUS.indexOf(e.status) < 0) { out.refused.push({ id: id, why: 'status ' + String(e.status) + ' is never shown' }); return; }
      var c = cards[e.card];
      if (!c || c.id !== id || c.version !== e.revision || !c.receipt || c.receipt.sha256 !== e.receipt_sha256) { out.refused.push({ id: id, why: 'its card does not match (revision or receipt): parity broken' }); return; }
      var a = e.approval || {}, current = false, why;
      if (e.status === 'HISTORICAL') { why = WHY.HISTORICAL; }
      else if (a.state === 'APPROVED' && a.revision === e.revision) { current = true; }
      else if (a.state === 'APPROVED') { why = WHY.OTHER_REVISION; }
      else { why = WHY[a.state] || WHY.MISSING; }
      var ev = c.evidence || {}, r = ev.result || {}, ref = ev.reference || {};
      out.entries.push({
        id: id, name: c.name, revision: e.revision, shown: current ? 'CURRENT' : 'HISTORICAL', why: current ? '' : why,
        does: c.does, does_not: c.does_not,
        evidence: r.total ? r.correct + '/' + r.total + (ref.total ? ' against ' + ref.name.toLowerCase() + ' ' + ref.correct + '/' + ref.total : '') + (ev.eval_version ? ' (' + ev.eval_version + ')' : '') : (ev.verdict || 'NO_DATA'),
        receipt: e.receipt_sha256, run: false,
        demo: c.states && c.states.reproducible_demo && c.states.reproducible_demo.available ? 'its test runs in your browser where a page offers «Try a model»' : 'no public demo (' + String((c.states && c.states.reproducible_demo && c.states.reproducible_demo.cause) || 'NO_DATA').replace(/_/g, ' ') + ')'
      });
    });
    out.ok = true;
    return out;
  }
  // line(e) → the record in one sentence: the same words on every face (Business, OpenWorld, a screen reader).
  function line(e) {
    return e.name + ', revision ' + e.revision + ': ' + (e.shown === 'CURRENT' ? 'current record.' : 'shown as a past record, because ' + e.why + '.') + ' Result: ' + e.evidence + '. ' + e.demo.charAt(0).toUpperCase() + e.demo.slice(1) + '.';
  }
  var api = { project: project, line: line, IDS: IDS, STATUS: STATUS };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // load() → the projection, read now (two small same-origin files, no cookies, nothing sent).
  var cache = null;
  function load() {
    if (cache) { return cache; }
    var get = function (u) { return root.fetch(u, { credentials: 'omit' }).then(function (r) { if (!r.ok) { throw new Error(u + ' ' + r.status); } return r.json(); }); };
    cache = Promise.all([get('/models/loratelier.json'), get('/models/catalog.json')]).then(function (x) { return project(x[0], x[1]); }, function (e) { cache = null; return { ok: false, entries: [], refused: [], why: 'NO_DATA · ' + e.message }; });
    return cache;
  }
  // render(doc, proj) → a list anyone can read: one item per record, its state in words, nothing to press.
  function render(doc, proj) {
    var ul = doc.createElement('ul'); ul.className = 'lr-list'; ul.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:6px'; // readable even where no sheet styles it
    if (!proj.ok) { var li0 = doc.createElement('li'); li0.textContent = proj.why || 'NO_DATA'; ul.appendChild(li0); return ul; }
    proj.entries.forEach(function (e) {
      var li = doc.createElement('li'); li.className = 'lr-item'; li.dataset.record = e.id; li.dataset.shown = e.shown; li.style.cssText = 'padding:6px 8px;border-left:3px solid currentColor';
      var h = doc.createElement('p'); h.className = 'lr-name'; h.textContent = e.name + ' · ' + e.revision + ' · ' + (e.shown === 'CURRENT' ? 'current' : 'past record');
      var p = doc.createElement('p'); p.className = 'lr-line'; p.textContent = line(e);
      var r = doc.createElement('p'); r.className = 'lr-receipt'; r.textContent = 'Receipt SHA-256 ' + e.receipt.slice(0, 12) + '… (full value in the catalog)';
      li.appendChild(h); li.appendChild(p); li.appendChild(r); ul.appendChild(li);
    });
    if (proj.refused.length) { var li1 = doc.createElement('li'); li1.className = 'lr-refused'; li1.textContent = proj.refused.length + ' record' + (proj.refused.length === 1 ? '' : 's') + ' not shown: ' + proj.refused.map(function (x) { return x.id + ' (' + x.why + ')'; }).join('; ') + '.'; ul.appendChild(li1); }
    return ul;
  }
  api.load = load; api.render = render;
  root.AtlasLoRAtelier = api;
}(typeof window !== 'undefined' ? window : globalThis));
