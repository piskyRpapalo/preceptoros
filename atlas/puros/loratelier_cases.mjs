// The export gate of the LoRAtelier projection (public/assets/loratelier.js) and the published register.
// Uso: node --test atlas/puros/loratelier_cases.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const L = req('../../public/assets/loratelier.js');
const raiz = new URL('../../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, raiz), 'utf8'));
const cat = read('public/models/catalog.json'), reg = read('public/models/loratelier.json');
const clone = (x) => JSON.parse(JSON.stringify(x));
const one = (patch) => { const r = clone(reg); Object.assign(r.entries[0], patch); return L.project(r, cat); };

test('the published register: two records, both pointing to their cards, none shown as current, nothing runs', () => {
  const p = L.project(reg, cat);
  assert.equal(p.ok, true); assert.deepEqual(p.refused, []);
  assert.deepEqual(p.entries.map((e) => e.id + ':' + e.shown), ['nav0:HISTORICAL', 'web-guide:HISTORICAL']);
  p.entries.forEach((e) => { assert.equal(e.run, false); assert.match(e.why, /cannot be checked from this page/); });
});
test('closed list: an unknown id, DRAFT, WITHDRAWN or any other status is refused, never shown', () => {
  for (const [patch, why] of [[{ id: 'queen', card: 'queen' }, /closed list/], [{ status: 'DRAFT' }, /never shown/], [{ status: 'WITHDRAWN' }, /never shown/], [{ status: 'current' }, /never shown/]]) {
    const p = one(patch);
    assert.equal(p.entries.length, 1); assert.equal(p.refused.length, 1); assert.match(p.refused[0].why, why);
  }
});
test('parity: a record whose card revision or receipt differs is refused', () => {
  assert.match(one({ revision: '2026-12-14' }).refused[0].why, /parity broken/);
  assert.match(one({ receipt_sha256: '0'.repeat(64) }).refused[0].why, /parity broken/);
});
test('the counter-test: a correct hash is not enough to be current', () => {
  assert.equal(one({ approval: { state: 'REVOKED', revision: '2026-12-15' } }).entries[0].shown, 'HISTORICAL');
  assert.match(one({ approval: { state: 'REVOKED', revision: '2026-12-15' } }).entries[0].why, /revoked/);
  assert.match(one({ approval: { state: 'APPROVED', revision: '2026-12-01' } }).entries[0].why, /another revision/);
  assert.match(one({ approval: {} }).entries[0].why, /no approval record/);
  assert.equal(one({ status: 'HISTORICAL', approval: { state: 'APPROVED', revision: '2026-12-15' } }).entries[0].shown, 'HISTORICAL');
  const ok = one({ approval: { state: 'APPROVED', revision: '2026-12-15' } }).entries[0];
  assert.deepEqual([ok.shown, ok.why, ok.run], ['CURRENT', '', false]); // even current, the register runs nothing
});
test('the register holds only its closed fields and nothing private', () => {
  assert.deepEqual(Object.keys(reg).sort(), ['entries', 'exported', 'note', 'schema']);
  reg.entries.forEach((e) => assert.deepEqual(Object.keys(e).sort(), ['approval', 'card', 'id', 'receipt_sha256', 'revision', 'status']));
  const s = JSON.stringify(reg);
  assert.doesNotMatch(s, /\/home\/|\/root\/|https?:\/\/|\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|rack|jetson|orange|doogee|owner\//i);
  assert.equal(L.project({ schema: 'x', entries: [] }, cat).ok, false);
});
