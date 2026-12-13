// New game (Sovereign 2026-12-13): the landing's first panel chooses one of five crabs, drawn from the house bands by
// crab_class.js, with its three skills and their honest status. The choice goes into the mounted OpenWorld (the same
// document, AtlasCrabClass.choose) and into the address (?crab=id) for anyone who opens the map directly.
// Nothing is stored or sent: the crab lives for this visit.
(function (win) {
  'use strict';
  var doc = win.document, C = win.AtlasCrabClass, pick = doc.getElementById('crab-pick'), about = doc.getElementById('crab-about');
  var frame = doc.getElementById('landing-world'), start = doc.getElementById('start'), look = doc.getElementById('look-around');
  if (!C || !pick || !about) { return; }
  var T = win.AtlasComicTokens, A = win.AtlasComicAccents && win.AtlasComicAccents.ACCENTS;
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } return e; }
  [].forEach.call(pick.querySelectorAll('input[name="crab"]'), function (r) {
    var c = C.byId(r.value), lab = r.closest('label'); if (!c || !lab) { return; }
    var art = el('span', 'crab-art'); art.innerHTML = C.svg(c.id, T, A); lab.insertBefore(art, r.nextSibling);
    // the card's own outline rule styles every path; the crab keeps the colours its picture carries
    [].forEach.call(art.querySelectorAll('path, circle'), function (p) { ['fill', 'stroke', 'stroke-width'].forEach(function (k) { var v = p.getAttribute(k); if (v) { p.style.setProperty(k, v); } }); });
    var sub = el('small', null, c.echo); lab.appendChild(sub);
    r.setAttribute('aria-describedby', 'crab-about');
  });
  function chosen() { var r = pick.querySelector('input[name="crab"]:checked'); return r ? r.value : C.DEFAULT; }
  function show() {
    var c = C.byId(chosen()); about.textContent = '';
    about.appendChild(el('strong', null, c.name + ' · ' + c.kin)); about.appendChild(el('span', null, ' ' + c.line));
    var ul = el('ul', 'crab-skills');
    C.skills(c.id).forEach(function (s) { var li = el('li', s.status === 'DESIGNED' ? 'soon' : null); li.appendChild(el('b', null, s.name)); li.appendChild(doc.createTextNode(': ' + s.line + (s.status === 'DESIGNED' ? ' (coming: designed, not in battle yet)' : ''))); ul.appendChild(li); });
    about.appendChild(ul);
    [start, look].forEach(function (a) { if (a) { a.setAttribute('href', c.id === C.DEFAULT ? '/openworld/' : '/openworld/?crab=' + c.id); } }); // the original crab keeps the plain door
    doc.documentElement.dataset.crab = c.id;
  }
  // hand the crab to the mounted world before the doors open it (this listener runs before landing_world.js's)
  function hand() {
    var id = chosen(), w = frame && frame.contentWindow; if (!w) { return; }
    try {
      if (w.AtlasCrabClass && w.AtlasCrabClass.choose) { w.AtlasCrabClass.choose(id); return; }
      w.AtlasCrabWanted = id; // read by crab_class.js when it arrives (the body's loader may already be fetching it)
      var d = w.document; if (!d.getElementById('crab-class')) { var s = d.createElement('script'); s.id = 'crab-class'; s.src = '/game/crab_class.js'; d.head.appendChild(s); }
    } catch (e) { /* a world that cannot be reached keeps the original crab; the address still carries the choice */ }
  }
  pick.addEventListener('change', show);
  [start, look].forEach(function (a) { if (a) { a.addEventListener('click', hand); } });
  show();
  win.AtlasNewGame = { chosen: chosen };
})(window);
