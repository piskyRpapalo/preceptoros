// model_card_cases.mjs · the one model contract (model_card.js + /models/catalog.json), pure.
// Laws: every card names id, version, task, evaluation version and receipt; its four states stay four lines and a
// live demo is never claimed without an authorized node; NAV0's result and its rule are the LAB's numbers; a value
// nobody measured reads NO_DATA with its cause; the catalog carries no private address or path.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MC = require('../../public/assets/model_card.js');
const raw = readFileSync(new URL('../../public/models/catalog.json', import.meta.url), 'utf8'), cat = JSON.parse(raw);

test('every card is a whole contract', () => {
  assert.equal(cat.schema, 'preceptoros.model-card/1');
  for (const m of cat.models) {
    const c = MC.contract(m);
    for (const k of ['id', 'version', 'task', 'eval_version', 'receipt']) { assert.ok(c[k], m.id + ' lacks ' + k); }
    assert.match(c.receipt, /^[0-9a-f]{64}$/, m.id + ' receipt is not a SHA-256');
    assert.ok(cat.functions.some((f) => f.id === m.function), m.id + ' names an unknown function');
  }
});

test('four states, never merged, and no live demo without a node', () => {
  for (const m of cat.models) {
    const s = MC.states(m);
    assert.deepEqual(s.map((x) => x.key), ['listed', 'lab', 'repro', 'live']);
    assert.equal(s[3].on, false, m.id + ' claims a live demo');
    assert.match(s[3].text, /not available/);
  }
  const fake = JSON.parse(raw).models[0]; fake.states.live_demo = { available: true };
  assert.equal(MC.states(fake)[3].on, true); // the module reports what the contract says: the catalog is the gate
});

test('NAV0 tells the LAB numbers and that the rule wins', () => {
  const n = cat.models.find((m) => m.id === 'nav0');
  assert.equal(MC.fraction(n.evidence.result), '878/881 (99.7%)');
  assert.equal(MC.fraction(n.evidence.reference), '881/881 (100%)');
  assert.match(n.evidence.verdict, /^The rule wins/);
  assert.equal(n.states.lab_verified, true);
  assert.equal(n.states.reproducible_demo.available, false);
});

test('the guide says its score is declared, not verified', () => {
  const g = cat.models.find((m) => m.id === 'web-guide');
  assert.equal(g.states.lab_verified.value, false);
  assert.match(MC.states(g)[1].text, /^Not verified in the LAB · NO_DATA \(score declared by manifest not rerun in lab\)$/);
});

test('unmeasured energy reads NO_DATA with its cause', () => {
  assert.equal(MC.nodata('not_measured'), 'NO_DATA (not measured)');
  for (const m of cat.models) { assert.equal(m.evidence.energy.inference_wh.value, null); assert.ok(m.evidence.energy.inference_wh.cause); }
});

test('the catalog carries no private address, path or host name', () => {
  assert.doesNotMatch(raw, /\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+(?:\.\d+)?\b/);
  assert.doesNotMatch(raw, /\/home\/|localhost|:\d{4,5}\b|tailscale|\.ts\.net/i);
});

test('the service adapter copy is closed: two operations, NO_DATA without an authorized node', async () => {
  const { createAdapter, OPERATIONS, FRONTIER } = await import('../business/model_service_adapter.mjs');
  assert.deepEqual([...OPERATIONS], ['card', 'demo']);
  assert.equal(FRONTIER, 'https://api.preceptoros.org/api/v1');
  let called = 0; const a = createAdapter({ fetchImpl: () => { called++; } });
  assert.deepEqual(await a.call('card', { id: 'nav0' }), { status: 'NO_DATA', cause: 'no_authorized_public_node' });
  assert.deepEqual(await a.call('train', { id: 'nav0' }), { status: 'NO_DATA', cause: 'operation_not_offered' });
  assert.deepEqual(await a.call('demo', { id: '../rack', version: '1', input: 'x' }), { status: 'NO_DATA', cause: 'bad_model_id' });
  assert.equal(called, 0);
  const b = createAdapter({ authorized: true, fetchImpl: async () => ({ ok: true, json: async () => ({ id: 'nav0', version: 'v' }) }) });
  assert.deepEqual(await b.call('card', { id: 'nav0' }), { status: 'NO_DATA', cause: 'contract_missing_task' });
});
