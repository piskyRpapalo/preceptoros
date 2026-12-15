// business.js · draws the Loratelier catalog by function from the one public contract (model_card.js reads
// /models/catalog.json), and lets the page's background follow the section in view: each section names its tone
// (paper, cyan, ocean, ink) and one IntersectionObserver writes it on <body>, where business.css mixes the house bands.
// With reduced motion the tone stays paper; the index still marks where you are. Nothing else is fetched or animated.
(function (root) {
  'use strict';
  var doc = root.document, MC = root.AtlasModelCard;
  if (!doc) { return; }
  if (MC) {
    [].forEach.call(doc.querySelectorAll('.biz-cards[data-function]'), function (slot) {
      var fn = slot.dataset.function;
      MC.mount(slot, function (m) { return m.function === fn; }, { level: 4 });
    });
  }
  var still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)');
  var links = {}; [].forEach.call(doc.querySelectorAll('.biz-index a[href^="#"]'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
  function show(sec) {
    var tone = sec.dataset.tone || 'paper';
    doc.body.dataset.tone = still && still.matches ? 'paper' : tone;
    Object.keys(links).forEach(function (id) { if (id === sec.id) { links[id].setAttribute('aria-current', 'true'); } else { links[id].removeAttribute('aria-current'); } });
  }
  var secs = [].slice.call(doc.querySelectorAll('main [data-tone]'));
  if (!secs.length || !root.IntersectionObserver) { return; }
  // the section crossing a line 40 % down the viewport is the one in view
  var io = new root.IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); } }); }, { rootMargin: '-40% 0px -59% 0px' });
  secs.forEach(function (s) { io.observe(s); });
  if (still && still.addEventListener) { still.addEventListener('change', function () { if (still.matches) { doc.body.dataset.tone = 'paper'; } }); }
}(window));
