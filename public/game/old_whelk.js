// old_whelk.js · Old Whelk, the hermit crab who guides the welcome tour (Sovereign 2026-12-14: an old hermit crab at the
// bottom of the screen, with dialogue, guiding the player at the start; the panels felt generic). While the tour keeps its
// card on the map (#fa[data-stay], game_feel.js) the card becomes his dialogue box at the bottom of the sea, 8 px above the
// sticks, the dock and the coop beacon: a name plate, his portrait over the box's corner, the beat's line as what he says (talk_head.js
// reveals it as before; his portrait nods while it speaks). Ids, buttons, the live line and Skip are the card's own and
// unchanged; the portrait is aria-hidden and the plate names who speaks. His drawing lives in old_whelk.css (house bands).
(function (root) {
  'use strict';
  var NAME = 'Old Whelk';
  // Pure: lift(bottom, tops) → px from the stage's bottom edge to 8 px above the highest control that covers it (tops
  // below the stage do not count): the box never lies over a stick or the dock.
  function lift(bottom, tops) {
    var t = bottom; (tops || []).forEach(function (v) { if (typeof v === 'number' && isFinite(v) && v < t) { t = v; } });
    return Math.max(8, Math.round(bottom - t + 8));
  }
  var api = { NAME: NAME, lift: lift };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  var doc = root.document; root.AtlasOldWhelk = api; if (!doc || !doc.getElementById) { return; }
  var css = doc.createElement('link'); css.rel = 'stylesheet'; css.href = '/game/old_whelk.css'; doc.head.appendChild(css);
  function mk(tag, cls, text) { var e = doc.createElement(tag); e.className = cls; if (text) { e.textContent = text; } else { e.setAttribute('aria-hidden', 'true'); } return e; }
  function dress() {
    var fa = doc.getElementById('fa'); if (!fa || !fa.dataset.stay || fa.hidden) { return; }
    if (!fa.querySelector('.wh-face')) { fa.insertBefore(mk('span', 'wh-face'), fa.firstChild); fa.insertBefore(mk('p', 'wh-name', NAME), fa.firstChild); }
    var box = fa.offsetParent; if (!box) { return; }
    var tops = []; ['#view-joystick', '#character-joystick', '#gamepad .gp-mid', '#coop-beacon'].forEach(function (q) {
      var e = doc.querySelector(q), r = e && e.getClientRects().length ? e.getBoundingClientRect() : null; if (r && r.height) { tops.push(r.top); }
    });
    if (tops.length < 2 && fa.style.getPropertyValue('--wh-lift')) { return; } // a sheet hides the sticks for a moment: he stays where he is
    var px = lift(box.getBoundingClientRect().bottom, tops) + 'px'; if (fa.style.getPropertyValue('--wh-lift') !== px) { fa.style.setProperty('--wh-lift', px); }
  }
  root.setInterval(dress, 400); root.addEventListener('resize', dress); dress();
}(typeof window !== 'undefined' ? window : globalThis));
