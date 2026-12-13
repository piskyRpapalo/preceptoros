// story_path_cases.mjs · the story path (public/game/story_path.js, Sovereign 2026-12-13: a continuous tutorial after
// the first adventure, through the game's mechanics and the Silent Tide's first chapter). Laws: the chapter follows
// what the visit really did, in order, and never jumps ahead; its words name the visit's own crab and doctrine; the
// note chapters count the notes honestly (5 in all, the Lab at 3, Babel at 5, as silent_tide.js lights them); every
// chapter points to a control or says it has none. SABOTAJE=salto serves a path that skips the crab chapter.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const req = createRequire(import.meta.url), C = req('../../public/game/crab_class.js'), T = req('../../public/game/silent_tide.js');
let SRC = readFileSync(new URL('../../public/game/story_path.js', import.meta.url), 'utf8');
if (process.env.SABOTAJE === 'salto') { SRC = SRC.replace("if (!f.army) { return 'crab'; }", ''); }
const m = { exports: {} }; new Function('module', 'require', SRC)(m, req); const S = m.exports;
test('the chapters follow the visit, in order', () => {
  assert.equal(S.step({}), 'crab');
  assert.equal(S.step({ army: true }), 'conquer');
  assert.equal(S.step({ army: true, wins: 1 }), 'collect');
  assert.equal(S.step({ army: true, wins: 1, collected: 4 }), 'note');
  assert.equal(S.step({ army: true, wins: 1, collected: 4, seals: 1 }), 'lab');
  assert.equal(S.step({ army: true, wins: 1, collected: 4, seals: 3 }), 'song');
  assert.equal(S.step({ army: true, wins: 1, collected: 4, seals: 5 }), 'free');
  assert.equal(S.step({ wins: 3, collected: 9, seals: 5 }), 'crab', 'a story never skips the crab you lead');
  assert.deepEqual(S.IDS, ['crab', 'conquer', 'collect', 'note', 'lab', 'song', 'free']);
});
test('the crab chapter names your crab, its formation and its doctrine', () => {
  C.CLASSES.forEach((c) => { const w = S.say('crab', c, 0); assert.ok(w.includes(c.name) && w.includes(c.squad) && w.includes(c.passive.split(':')[0]), c.id + ': ' + w); });
  assert.match(S.say('crab', null, 0), /Lantern/);
});
test('the note chapters count as the Silent Tide lights', () => {
  assert.equal(T.lights(3).lab, true); assert.equal(T.lights(2).lab, false); assert.equal(T.lights(5).babel, true);
  assert.match(S.say('lab', null, 1), /^1 of 5 notes\. 2 more seals light the Lab/);
  assert.match(S.say('lab', null, 2), /1 more seal lights/);
  assert.match(S.say('song', null, 3), /2 more seals bring the song back over Babel/);
  assert.match(S.say('song', null, 4), /1 more seal brings/);
});
test('every chapter says something and points somewhere', () => {
  S.IDS.forEach((id) => { assert.ok(S.say(id, null, 0).length > 40, id); assert.ok(S.target(id).length > 0, id); });
});
