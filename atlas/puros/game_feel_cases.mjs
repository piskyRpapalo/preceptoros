// game_feel_cases.mjs · game feel (public/game/game_feel.js, Sovereign 2026-12-14: «action → feedback»). Laws: only real
// gains are said (a first look says nothing, a loss says nothing); each gain has its words and its short sting; the
// first adventure's lines are one short sentence each (≤ 12 words, Sovereign's FTUE brief); the chrome rests only in the
// beats before the first fight. SABOTAJE=eco serves a feel that cheers on every look, gain or not.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), A = req('../../public/game/first_adventure.js');
let SRC = readFileSync(new URL('../../public/game/game_feel.js', import.meta.url), 'utf8');
if (process.env.SABOTAJE === 'eco') { SRC = SRC.replace('if (!a || !b) { return []; }', 'if (!b) { return []; } a = a || { copper: -1, troops: -1, wins: -1, seals: -1 }; if (b.copper === a.copper) { a = { copper: b.copper - 1, troops: a.troops, wins: a.wins, seals: a.seals }; }'); }
const m = { exports: {} }; new Function('module', SRC)(m); const F = m.exports;
const z = { copper: 0, troops: 0, wins: 0, seals: 0 };
test('only real gains are said', () => {
  assert.deepEqual(F.gains(null, z), []); assert.deepEqual(F.gains(z, z), []);
  assert.deepEqual(F.gains({ ...z, copper: 50 }, { ...z, copper: 0 }), [], 'spending copper is no gain');
  assert.deepEqual(F.gains(z, { copper: 20, troops: 1, wins: 1, seals: 2 }), [{ what: 'copper', n: 20 }, { what: 'troop', n: 1 }, { what: 'win', n: 1 }, { what: 'note', n: 2, of: 2 }]);
});
test('each gain has its words and its sting', () => {
  assert.equal(F.words({ what: 'copper', n: 20 }), '+20 copper'); assert.equal(F.words({ what: 'troop', n: 1 }), '+1 troop');
  assert.equal(F.words({ what: 'win', n: 1 }), 'Building freed'); assert.equal(F.words({ what: 'note', n: 1, of: 3 }), '+1 note · 3 of 5');
  assert.equal(F.words({ what: 'move' }), 'First step');
  ['move', 'copper', 'troop', 'win', 'note'].forEach((w) => { const s = F.score(w); assert.ok(s.length >= 2 && s.every((n, i) => i === 0 || n[0] > s[i - 1][0]), w + ' rises'); assert.ok(s[s.length - 1][2] <= 0.4, w + ' is short'); });
});
test('the first adventure speaks one short line per beat', () => {
  A.STEPS.forEach(([id, line]) => { assert.ok(line.split(/\s+/).length <= 12, id + ': ' + line); });
  assert.equal(A.STEPS.length, 8); assert.match(A.say('meet'), /^Walk one step/); assert.match(A.say('explore'), /Three notes light the Lab/);
});
test('the chrome rests only before the first fight', () => {
  assert.deepEqual(A.IDS.filter(F.quiet), ['meet', 'beacon', 'summon']);
});
test('small things answer small, a note or a freed building answers large', () => {
  assert.deepEqual(['move', 'copper', 'troop', 'win', 'note', 'horizon'].map(F.tier), ['small', 'small', 'medium', 'large', 'large', 'large']);
  assert.ok(F.score('move').every((n) => n[2] - n[1] <= 0.12), 'the footing tick is ≤ 120 ms a note');
  assert.equal(F.hexes({ q: 0, r: 0 }, { q: 2, r: -1 }), 2); assert.equal(F.words({ what: 'horizon' }), '3 notes light the Lab');
});
