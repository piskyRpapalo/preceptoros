// The story path (Sovereign 2026-12-13: «retoma un tutorial continuo que guíe al usuario por las posibilidades del
// juego y mecánicas»; «continúa con el modo historia»). The first adventure (first_adventure.js) teaches the first
// steps and ends; the story goes on from there, in the same card style at the top of the map, through the mechanics
// the game has today, in the order a player meets them, and tells the chapter of the Silent Tide as it goes:
//   crab    · your crab and its doctrine: what it brings to every fight (crab_class.js, reef-roles/2)
//   conquer · a real win: a grey building becomes yours (visitor_conquest.js)
//   collect · what you hold produces at its door: Collect it (act_yield.js)
//   note    · the sea lost its song: a guardian's challenge seal brings a note back (guardian_challenges.js, silent_tide.js)
//   lab     · three notes light the Lab's dome
//   song    · five notes: the chapter's song returns over Babel
//   free    · the sea is open: Events and Chat keep it alive
// Each step is derived from what the visit has really done (pure: step(facts)), so a reload resumes; nothing is
// invented, stored beyond this device's «hidden/done», or sent. It shows only after the first adventure is done; a
// skipped tutorial stays skipped (Help offers «Resume the story»). The «!» is an outline on the one control to press.
(function (root) {
  'use strict';
  var KEY = 'preceptoros.story', TOUR = 'preceptoros.tour';
  var IDS = ['crab', 'conquer', 'collect', 'note', 'lab', 'song', 'free'];
  // Pure: step(f) → the next chapter from facts { army, wins, collected, seals }.
  function step(f) {
    f = f || {};
    if (!f.army) { return 'crab'; }
    if (!(f.wins > 0)) { return 'conquer'; }
    if (!(f.collected > 0)) { return 'collect'; }
    if (!(f.seals >= 1)) { return 'note'; }
    if (f.seals < 3) { return 'lab'; }
    if (f.seals < 5) { return 'song'; }
    return 'free';
  }
  // Pure: say(id, crab, seals) → the chapter's words. crab: a crab_class class (or null: the original Lantern).
  function say(id, c, n) {
    var name = c ? c.name : 'Lantern', kin = c ? c.kin : 'the Tidecaster', p = c ? c.passive.split(':')[0] : 'Spark trail', sq = c ? c.squad : 'Flanking wings', left;
    if (id === 'crab') { return 'You lead as ' + name + ', ' + kin + '. In every fight your squad marches in ' + sq + ' and carries ' + p + '. Open Army: your crab and its skills are there.'; }
    if (id === 'conquer') { return 'Grey buildings are held by guardians. Walk to one, read its guardian in Places, and challenge it: only a real win makes it yours, and your doctrine fights with you.'; }
    if (id === 'collect') { return 'What you hold produces at its door, copper and light with every step you walk. Go back to your building and press Collect: the purse pays your next summons.'; }
    if (id === 'note') { return 'The sea lost its song: the Undertow scattered five notes. Every guardian keeps a challenge; meet it in a win and its seal brings a note back. Quest shows who keeps the next one.'; }
    left = 3 - (n || 0); if (id === 'lab') { return (n || 0) + ' of 5 notes. ' + left + ' more ' + (left === 1 ? 'seal lights' : 'seals light') + ' the Lab\'s glass dome again. Quest points the way.'; }
    left = 5 - (n || 0); if (id === 'song') { return 'The Lab glows. ' + left + ' more ' + (left === 1 ? 'seal brings' : 'seals bring') + ' the song back over Babel and close the first chapter.'; }
    if (id === 'free') { return 'The song is back: the first chapter is sung. The sea stays open: Events tells what moves, Chat who is near. Your crab keeps its story here.'; }
    return '';
  }
  // Pure: target(id) → the controls that the chapter points to, first visible wins.
  function target(id) { return { crab: ['.cats [data-cat=Army]'], conquer: ['#bs-challenge', '#gp-town'], collect: ['.ay-act', '#gp-town'], note: ['#tb-quest'], lab: ['#tb-quest'], song: ['#tb-quest'], free: ['#sp-ok'] }[id] || []; }
  var api = { KEY: KEY, IDS: IDS, step: step, say: say, target: target };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  if (root.AtlasStoryPath) { return; }
  root.AtlasStoryPath = api;
  var doc = root.document, stage = doc && doc.getElementById('stage'); if (!stage) { return; }
  function get(k) { try { return root.localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(v) { try { root.localStorage.setItem(KEY, v); } catch (e) { /* not kept: the card still works this visit */ } draw(); }
  var army = false, visit = false; // visit: a visit is on (visitor_play.js renders its state), as the first adventure reads it
  var card = doc.createElement('section'); card.id = 'sp'; card.setAttribute('aria-label', 'Story'); card.hidden = true;
  var count = doc.createElement('p'); count.className = 'sp-count';
  var line = doc.createElement('p'); line.className = 'sp-line'; line.setAttribute('role', 'status');
  var row = doc.createElement('div'); row.className = 'sp-row';
  var ok = doc.createElement('button'); ok.type = 'button'; ok.id = 'sp-ok'; ok.textContent = 'OK';
  var hide = doc.createElement('button'); hide.type = 'button'; hide.id = 'sp-hide'; hide.textContent = 'Hide story';
  row.append(ok, hide); card.append(count, line, row); stage.appendChild(card);
  var css = doc.createElement('link'); css.rel = 'stylesheet'; css.href = '/game/story_path.css'; doc.head.appendChild(css);
  function facts() {
    var MP = root.AtlasMapPainter, V = MP && MP.view && MP.view(), list = V && V.world && V.world.markList || [];
    var GC = root.AtlasGuardianChallenges, AY = root.AtlasActYield;
    return { army: army, wins: list.filter(function (m) { return m.won; }).length, collected: AY && AY.collected ? AY.collected() : 0, seals: GC && GC.count ? GC.count() : 0 };
  }
  function visible(el) { return !!(el && !el.hidden && !el.disabled && el.getClientRects().length); }
  function mark(id) {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-sp-next]'), function (e) { e.removeAttribute('data-sp-next'); });
    if (!id || card.hidden) { return; }
    var t = target(id); for (var i = 0; i < t.length; i++) { var e = doc.querySelector(t[i]); if (visible(e)) { e.setAttribute('data-sp-next', '1'); return; } }
  }
  function draw() {
    var seen = doc.getElementById('crab-class-line'); if (seen && seen.getClientRects().length) { army = true; } // Army is open on your crab
    var tour = get(TOUR), mine = get(KEY), on = tour === 'done' && mine !== 'hidden' && mine !== 'done' && (visit || !!doc.getElementById('visitor-beacon') || /^(visit|free)$/.test(doc.documentElement.dataset.owPhase || '')); // ow_calm.js: a visit is on
    var f = facts(), id = step(f), C = root.AtlasCrabClass, c = C && C.chosen ? C.chosen() : null;
    card.hidden = !on; card.dataset.step = id;
    if (!on) { mark(''); return; }
    count.textContent = 'Story · The Silent Tide · ' + (IDS.indexOf(id) + 1) + ' of ' + IDS.length;
    var words = say(id, c, f.seals); if (line.textContent !== words) { line.textContent = words; }
    ok.hidden = !(id === 'crab' || id === 'free'); ok.textContent = id === 'free' ? 'The end of chapter one' : 'OK';
    root.requestAnimationFrame(function () { mark(id); });
  }
  ok.addEventListener('click', function () { var id = card.dataset.step; if (id === 'crab') { army = true; } else if (id === 'free') { put('done'); return; } draw(); });
  hide.addEventListener('click', function () { put('hidden'); });
  // the Army panel shows your crab: reading it is the first chapter done
  doc.addEventListener('click', function () { root.setTimeout(draw, 150); root.setTimeout(draw, 700); }); // a panel opens over a few frames
  var play = doc.getElementById('visitor-play');
  if (play) { ['visitor:render', 'visitor:harvest', 'visitor:battle', 'visitor:end'].forEach(function (k) { play.addEventListener(k, function (e) {
    if (k === 'visitor:render' && e.detail && e.detail.state) { visit = true; } else if (k === 'visitor:end') { visit = false; } root.setTimeout(draw, 0); }); }); }
  root.setInterval(draw, 2000); // seals and wins are written by other pieces; a slow look keeps the card true
  // Help keeps the way back: «Resume the story» clears a hidden story.
  var help = doc.querySelector('.cats [data-cat=Welcome]');
  if (help) { help.addEventListener('click', function () { root.setTimeout(function () {
    var v = doc.getElementById('voices'); if (!v || doc.getElementById('sp-resume') || get(KEY) !== 'hidden') { return; }
    var b = doc.createElement('button'); b.type = 'button'; b.id = 'sp-resume'; b.textContent = 'Resume the story'; b.style.minHeight = '44px';
    b.addEventListener('click', function () { put('started'); b.remove(); }); (v.querySelector('[data-speaker=Tutorial]') || v).appendChild(b);
  }, 0); }); }
  api.draw = draw; api.facts = facts; api.now = function () { return step(facts()); };
  draw();
})(typeof window !== 'undefined' ? window : globalThis);
