// class_doctrine_cases.mjs · rules 'reef-roles/2' (public/game/reef_roles.js, Sovereign 2026-12-13: the crab that leads a
// side brings its class's passive to the whole squad; crab_class.js). Laws:
//   · without a doctrine every battle is reef-roles/1 bit for bit, measured against the engine on main before this change
//     (atlas/fixtures/reef_roles_v1.js, the file as it was at ca54510), so old replays still verify;
//   · with a doctrine the battle says reef-roles/2 and replays from its seed byte for byte;
//   · each of the five passives acts in the record under its own name (spark, cry, holy, rooted reach, shell) and changes
//     something measurable against the same battle without it;
//   · crab_class.js says IMPLEMENTED for each passive only because this engine names its doctrine.
// Sabotage: SABOTAJE=sordo serves an engine that ignores the doctrine; the passive laws must turn red.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import { readFileSync, existsSync } from 'node:fs';
const req = createRequire(import.meta.url), K = req('../../public/game/canon.js'), C = req('../../public/game/crab_class.js');
function load(src) { const m = { exports: {} }; new Function('module', 'require', 'window', src)(m, (p) => req('../../public/game/' + p.replace('./', '')), undefined); return m.exports; }
let SRC = readFileSync(new URL('../../public/game/reef_roles.js', import.meta.url), 'utf8');
if (process.env.SABOTAJE === 'sordo') { SRC = SRC.replace("return DOCTRINES[c] || null;", 'return null;'); }
const R = load(SRC);
const mk = (p, n, tc = 'tc1') => Array.from({ length: n }, (_, j) => ({ tc, semilla: K.sha(p + ':' + j) }));
function first(role, tc = 'tc1', from = 0) { for (let j = from; j < 20000; j++) { const t = { tc, semilla: K.sha('role:' + j) }; if (R.describe(t).role === role) return t; } throw new Error('no ' + role); }
const acts = (b, why, side) => b.acts.filter((a) => a[5] === why && (side === undefined || a[1] === side));

test('no doctrine is reef-roles/1, byte for byte against the engine before the doctrines', (t) => {
  const old = new URL('../fixtures/reef_roles_v1.js', import.meta.url);
  if (!existsSync(old)) { t.skip('NO_DATA: atlas/fixtures/reef_roles_v1.js is missing'); return; }
  const V1 = load(readFileSync(old, 'utf8'));
  for (let k = 0; k < 40; k++) {
    const d = mk('d' + k, 1 + k % 5, 'tc' + (1 + k % 3)), a = mk('a' + k, 1 + (k * 3) % 6, 'tc' + (1 + (k + 1) % 3)), s = K.sha('s' + k);
    const want = JSON.stringify(V1.battle(d, a, s, { bonus: [null, V1.bonus(1 + k % 4)] }));
    assert.equal(JSON.stringify(R.battle(d, a, s, { bonus: [null, R.bonus(1 + k % 4)] })), want, 'battle ' + k + ' changed without a doctrine');
    assert.equal(JSON.stringify(R.battle(d, a, s, { bonus: [null, R.bonus(1 + k % 4)], doctrine: [null, null] })), want, 'battle ' + k + ': an empty doctrine changed it');
  }
});
test('a doctrine names reef-roles/2 and replays from its seed', () => {
  const d = mk('d', 4), a = mk('a', 4), s = K.sha('seed');
  C.CLASSES.forEach((c) => {
    const b = R.battle(d, a, s, { doctrine: [null, c.id] });
    assert.equal(b.rules, 'reef-roles/2', c.id); assert.equal(JSON.stringify(R.battle(d, a, s, { doctrine: [null, c.id] })), JSON.stringify(b), c.id + ' does not replay');
  });
  assert.equal(R.battle(d, a, s, { doctrine: [null, 'nobody'] }).rules, 'reef-roles/1', 'an unknown crab is no doctrine');
});
// search(fn) → the first of many seeded battles where fn(with, without) holds: a passive must show itself somewhere.
function search(id, fn, side = 1) {
  for (let k = 0; k < 300; k++) {
    const d = mk('sd' + k, 2 + k % 4, 'tc' + (1 + k % 3)), a = mk('sa' + k, 2 + (k * 7) % 5, 'tc' + (1 + (k + 2) % 3)), s = K.sha('ss' + k);
    const doc = side ? [null, id] : [id, null], w = R.battle(d, a, s, { doctrine: doc }), o = R.battle(d, a, s);
    if (fn(w, o, d, a)) { return { k, w, o }; }
  }
  return null;
}
test('Lantern · Spark trail: a wave that swam this round strikes a second enemy', () => {
  assert.ok(search('lantern', (w, o) => acts(w, 'spark', 1).length > 0 && JSON.stringify(w.hits) !== JSON.stringify(o.hits)), 'no spark in 300 battles');
});
test('Ironclaw · Battle cry: under half life its hits land harder', () => {
  const f = search('ironclaw', (w, o) => acts(w, 'cry', 1).length > 0 && w.vida_por_mil[0] < o.vida_por_mil[0]);
  assert.ok(f, 'no battle cry that hurt the defence more in 300 battles');
});
test('Shellwarden · Holy shell: the first hit on each wave is halved, once', () => {
  const f = search('shellwarden', (w, o) => acts(w, 'holy').length > 0, 0);
  assert.ok(f, 'no holy shell in 300 battles');
  const once = {}; acts(f.w, 'holy').forEach((h) => { const key = (1 - h[1]) + ':' + h[3]; assert.ok(!once[key], 'a wave was shielded twice: ' + key); once[key] = 1; });
  assert.ok(f.w.vida_por_mil[0] >= f.o.vida_por_mil[0], 'the shielded defence did not hold at least as well');
});
test('Tidecaller · Rooted song: Singers reach one place further and heal more', () => {
  const sing = first('singer'), d = mk('td', 3);
  let seen = false;
  for (let k = 0; k < 120 && !seen; k++) {
    const a = [first('shell', 'tc1', k * 7), sing, first('pincer', 'tc1', k * 11)], ss = K.sha('tide' + k);
    const w = R.battle(d, a, ss, { doctrine: [null, 'tidecaller'] }), o = R.battle(d, a, ss);
    const hw = acts(w, 'song', 1).reduce((x, h) => x + h[4], 0), ho = acts(o, 'song', 1).reduce((x, h) => x + h[4], 0);
    if (hw > ho) { seen = true; }
  }
  assert.ok(seen, 'the rooted Singer never healed more than the plain one');
});
test('Hollow Hermit · Echo shells: a fallen wave leaves ink on its nearest ally', () => {
  const f = search('hermit', (w) => acts(w, 'shell', 1).length > 0);
  assert.ok(f, 'no echo shell in 300 battles');
  // the shell is real ink: some battle shows an enemy hit on the shelled ally finding only ink, and the record differs
  const g = search('hermit', (w, o) => w.acts.some((sh) => sh[5] === 'shell' && sh[1] === 1 && w.acts.some((a) => a[5] === 'ink' && a[1] === 0 && a[3] === sh[3] && a[0] >= sh[0])) && JSON.stringify(w.hits) !== JSON.stringify(o.hits));
  assert.ok(g, 'an echo shell never turned a hit into ink in 300 battles');
});
test('crab_class says IMPLEMENTED for a passive only when this engine names its doctrine', () => {
  C.CLASSES.forEach((c) => {
    const p = C.skills(c.id).find((x) => x.kind === 'passive');
    assert.equal(p.status, R.DOCTRINES && R.DOCTRINES[c.id] ? 'IMPLEMENTED' : 'DESIGNED', c.id);
  });
});
