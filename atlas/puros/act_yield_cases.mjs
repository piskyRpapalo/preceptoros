// act_yield_cases.mjs · slice A, act yield (public/game/act_yield.js, 2026-12-12). Laws: the page's perStep is the WASM
// ledger's own yield for every kind and life (the ledger is ticked here, its balance deltas compared); waiting grows by
// what each guarded building yielded at the life it had when the step began, never for an unguarded one; the act is the
// building's hex or a neighbour; what can be collected is never more than waits nor more than the ledger holds.
// Sabotage: a mirror with one wrong number (hostel yields 6 light) is caught by the ledger.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const req = createRequire(import.meta.url), A = req('../../public/game/act_yield.js');
const SRC = readFileSync(new URL('../../public/game/act_yield.js', import.meta.url), 'utf8');
const WASM = readFileSync(new URL('../../public/game/acho_ledger.wasm', import.meta.url));
async function ledger() { const { instance } = await WebAssembly.instantiate(WASM, {}); return instance.exports; }
function load(src) { const m = { exports: {} }; new Function('module', 'window', src)(m, undefined); return m.exports; }
// one step of the real ledger for one building: what its balances gained, with the oxygen upkeep (1 per wave) put back
async function ledgerStep(kind, life, waves = 1) {
  const e = await ledger(); e.ledger_reset(); e.ledger_grant(3, 1000, 0); // oxygen so nobody starves
  e.ledger_conquer(7, A.KINDS.indexOf(kind), waves, life);
  const before = [0, 1, 2, 3].map((r) => e.ledger_balance(r)); e.ledger_tick(1);
  const after = [0, 1, 2, 3].map((r) => e.ledger_balance(r)); const d = after.map((v, i) => v - before[i]); d[3] += waves; return d;
}
test('perStep is the ledger\'s yield, for every kind and life', async () => {
  for (const k of A.KINDS) { for (const life of [1000, 950, 731, 500, 120]) { assert.deepEqual(A.perStep(k, life), await ledgerStep(k, life), `${k} at ${life}`); } }
});
test('waiting grows by the life at the start of the step, never for an unguarded building', () => {
  let w = A.accrue({}, {}, [{ id: 1, kind: 'hostel', life: 950, waves: 2 }, { id: 2, kind: 'workshop', life: 950, waves: 0 }]);
  assert.deepEqual(w[1], [0, 4, 0, 0]); assert.equal(w[2], undefined);
  w = A.accrue(w, { 1: 950 }, [{ id: 1, kind: 'hostel', life: 850, waves: 2 }]); // a raid after the yield: the step began at 950
  assert.deepEqual(w[1], [0, 8, 0, 0]);
  w = A.accrue(w, { 1: 850 }, [{ id: 1, kind: 'hostel', life: 850, waves: 2 }]);
  assert.deepEqual(w[1], [0, 12, 0, 0]);
});
test('the act is the building\'s hex or a neighbour', () => {
  assert.ok(A.near({ q: 3, r: -1 }, 3, -1)); assert.ok(A.near({ q: 4, r: -1 }, 3, -1)); assert.ok(A.near({ q: 2, r: 0 }, 3, -1));
  assert.ok(!A.near({ q: 5, r: -1 }, 3, -1)); assert.ok(!A.near(null, 3, -1)); assert.ok(!A.near({ q: null, r: null }, 3, -1));
});
test('collect never more than waits, nor more than the ledger holds', () => {
  assert.deepEqual(A.take([10, 20, 5, 5], { copper: 100, light: 100 }), [10, 20]);
  assert.deepEqual(A.take([10, 20, 5, 5], { copper: 4, light: 7 }), [4, 7]);
  assert.deepEqual(A.take(null, { copper: 4, light: 7 }), [0, 0]);
  assert.deepEqual(A.take([10, 20, 0, 0], { copper: -3, light: 0 }), [0, 0]);
});
test('the card says what one step yields and what waits', () => {
  const [a, b] = A.words(A.perStep('customs', 1000), [9, 6, 0, 0]);
  assert.equal(a, 'Each step you walk, it yields 3 copper + 2 light.'); assert.match(b, /^Waiting at its door · 9 copper · 6 light/);
  assert.match(A.words([0, 0, 0, 0])[0], /nothing \(its garrison is too weak\)/);
  assert.ok(!/oraculo|notario|depin|\btoken|moneda|clearing|magia/i.test(SRC), 'a forbidden word');
});
test('sabotage: one wrong number in the mirror is caught by the ledger', async () => {
  const bad = load(SRC.replace("hostel: [0, 5, 0, 0]", "hostel: [0, 6, 0, 0]"));
  assert.notDeepEqual(bad.perStep('hostel', 1000), await ledgerStep('hostel', 1000));
});
