// business.js · draws the Loratelier catalog by function from the one public contract (model_card.js reads
// /models/catalog.json). Each function's slot receives the cards of that function; nothing else is fetched.
(function (root) {
  'use strict';
  var doc = root.document, MC = root.AtlasModelCard;
  if (!doc || !MC) { return; }
  [].forEach.call(doc.querySelectorAll('.biz-cards[data-function]'), function (slot) {
    var fn = slot.dataset.function;
    MC.mount(slot, function (m) { return m.function === fn; }, { level: 4 });
  });
}(window));
