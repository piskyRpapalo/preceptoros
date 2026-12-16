// Cases for the shared node engine (node_trials.js): the cases, the prompt, the reading of a reply and the score.
// Uso: node --test atlas/puros/node_trials_cases.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const N = req('../../public/game/node_trials.js');
const raiz = new URL('../../', import.meta.url);
const doc = JSON.parse(readFileSync(new URL('public/game/building_interiors.json', raiz), 'utf8'));
const all = [...N.GAMES.manifest.cases, ...N.GAMES.riddle.cases];

test('three nodes with stable ids, in three buildings open from the first visit, none of them a contract option', () => {
  const calm = req('../../public/game/ow_calm.js');
  assert.deepEqual(N.NODES.map((n) => n.id), ['node-hostel-guide', 'node-coliseum-manifest', 'node-doctor-riddle']);
  assert.equal(new Set(N.NODES.map((n) => n.building)).size, 3);
  N.NODES.forEach((n) => {
    const b = doc.buildings.find((x) => x.id === n.building);
    assert.ok(b && calm.OPEN.includes(n.building), n.id + ' stands in a building open from the first visit');
    assert.equal(b.name, n.place, n.id + ': its place name is the building\'s');
    assert.ok(!b.options.some((o) => o.id === n.option), n.id + ': the node is added by node_trials.js, the contract stays as signed');
  });
  assert.equal(N.NODES.filter((n) => n.kind === 'game').length, 2);
});
test('every case is whole: four distinct options, a key among them, and a why that names the answer', () => {
  all.forEach((c) => {
    assert.equal(c.options.length, 4, c.id); assert.equal(new Set(c.options).size, 4, c.id);
    assert.ok(Number.isInteger(c.key) && c.key >= 0 && c.key < 4, c.id);
    const word = c.options[c.key].replace(/^The /, '').split(' ')[0];
    assert.ok(c.why.includes(word), c.id + ': ' + word);
  });
  assert.ok(new Set(all.map((c) => c.key)).size >= 3, 'keys are not all the same letter');
});
test('the prompt fits the engine (600 bytes) and never trips the page\'s controls answer', () => {
  all.forEach((c) => {
    const p = N.prompt(c, N.GAMES.manifest.ask);
    assert.ok(Buffer.byteLength(p) <= 600, c.id);
    assert.doesNotMatch(p, /\b(?:move|movement|walk|walking|controls?|directions?)\b/i, c.id);
    c.options.forEach((o, i) => assert.ok(p.includes(N.LETTERS[i] + ') ' + o)));
  });
});
test('reading a reply: a letter, a named letter, one option name; NO_DATA, nothing or several is no pick', () => {
  const c = N.GAMES.manifest.cases[2];
  const t = (s) => N.parse(c, s);
  assert.deepEqual(t('C'), { pick: 2, how: 'letter' });
  assert.deepEqual(t('(B) Hostel'), { pick: 1, how: 'letter' });
  assert.deepEqual(t('The answer is D.'), { pick: 3, how: 'letter' });
  assert.deepEqual(t('Choose A, open the map.'), { pick: 0, how: 'letter' }); // a wrong letter is a miss, not an abstention
  assert.deepEqual(t('Doctor on duty, of course'), { pick: 2, how: 'name' });
  assert.deepEqual(t('choose a house near the sea'), { pick: null, how: 'none' });
  assert.deepEqual(t('NO_DATA'), { pick: null, how: 'no_data' });
  assert.deepEqual(t('Coliseum or Workshop'), { pick: null, how: 'several' });
  assert.deepEqual(t(''), { pick: null, how: 'no_data' });
});
test('the score never invents a point: NOT RUN, abstained and page answers are 0 for the model', () => {
  const c = N.GAMES.riddle.cases[1];
  const notRun = N.score(c, c.key, null);
  assert.equal(notRun.model.status, 'not_run'); assert.equal(notRun.model.points, 0); assert.equal(notRun.human.points, 1);
  assert.match(notRun.line, /NOT RUN/); assert.match(notRun.line, /Only your answer is scored/);
  const page = N.score(c, c.key, { text: 'C', source: 'page-missions' });
  assert.equal(page.model.status, 'abstained'); assert.equal(page.model.points, 0); // even a right letter from the page
  const abst = N.score(c, 0, { text: 'The tide is high.', source: 'model' });
  assert.equal(abst.model.points + abst.human.points, 0); assert.match(abst.line, /tie at 0/);
  const right = N.score(c, 0, { text: 'C', source: 'model' });
  assert.deepEqual([right.human.points, right.model.points, right.model.correct], [0, 1, true]); assert.match(right.line, /model wins/);
  const wrong = N.score(c, c.key, { text: 'A', source: 'model' });
  assert.deepEqual([wrong.model.status, wrong.model.points], ['answered', 0]); assert.match(wrong.line, /You win/);
  assert.match(right.line, /The answer is C\) Babel\. /); // the rule explains, whoever won
});
test('the tally counts only what happened; NOT RUN rounds are not model rounds', () => {
  const c = N.GAMES.manifest.cases[0];
  const t = N.tally([N.score(c, 0, null), N.score(c, 0, { text: 'A', source: 'model' }), N.score(c, 1, { text: '?', source: 'model' })]);
  assert.deepEqual(t, { you: 2, model: 1, rounds: 3, asked: 2 });
});
test('weight adds every byte consent will download; compat names what is missing', () => {
  const m = JSON.parse(readFileSync(new URL('public/models/web-node/manifest.json', raiz), 'utf8'));
  const sum = m.runtime.concat(m.chunks).reduce((s, e) => s + e.bytes, 0);
  assert.equal(N.weight(m), sum); assert.equal(N.mb(sum), (sum / 1e6).toFixed(1) + ' MB');
  m.chunks.forEach((c) => assert.ok(c.bytes <= 25 * 1024 * 1024));
  assert.deepEqual(N.compat({ WebAssembly: {}, crypto: { subtle: {} }, fetch() {}, Blob() {} }), []);
  assert.equal(N.compat({}).length, 3);
});
test('pure part: no clock, no randomness, no network before the browser layer', () => {
  const src = readFileSync(new URL('public/game/node_trials.js', raiz), 'utf8').split('// ── browser')[0];
  assert.doesNotMatch(src, /Math\.random|Date\.now|new Date|fetch\(|XMLHttpRequest|performance\./);
});
