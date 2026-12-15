// community_models.js · Community's copy of the one model contract (Sovereign 2026-12-15: «Community podrá llevar al
// mismo modelo… Ambos consumen el mismo contrato público»). Nothing loads until the panel opens; then the shared card
// (model_card.js + model_card.css) draws the same models, versions, results and limits as /business/. Read-only: the
// cards never touch the crab, the map or the visit.
(function (root) {
  'use strict';
  var doc = root.document, box = doc && doc.getElementById('lab-models'), slot = doc && doc.getElementById('lab-models-cards');
  if (!box || !slot) { return; }
  var started = false;
  function need(tag, attrs) { return new Promise(function (ok, no) { var e = doc.createElement(tag); Object.keys(attrs).forEach(function (k) { e[k] = attrs[k]; }); e.onload = ok; e.onerror = function () { no(new Error('asset_unavailable')); }; doc.head.appendChild(e); }); }
  function open() {
    if (started || !box.open) { return; } started = true;
    slot.replaceChildren(Object.assign(doc.createElement('p'), { className: 'mc-nodata', textContent: 'Loading the model cards…' }));
    Promise.all([need('link', { rel: 'stylesheet', href: '/assets/model_card.css' }), root.AtlasModelCard ? null : need('script', { src: '/assets/model_card.js' })])
      .then(function () { return root.AtlasModelCard.mount(slot, null, { level: 4, demoLink: true }); })
      .catch(function (x) { slot.replaceChildren(Object.assign(doc.createElement('p'), { className: 'mc-nodata', textContent: 'Model catalog: NO_DATA (' + (x && x.message || 'unknown') + ')' })); });
  }
  box.addEventListener('toggle', open); open();
}(window));
