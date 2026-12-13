// access_kit_cases.mjs · the access kit (public/game/access_kit.js, Sovereign 2026-12-13: AAA accessibility on our bases).
// Laws: presets set every option they name and a second press clears them (The Last of Us Part II presets); one option
// can still change alone; a stored choice that is not ours reads as all off; only «reduced motion» queries are answered.
// SABOTAJE=pegado serves a kit whose presets never turn off.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
let SRC = readFileSync(new URL('../../public/game/access_kit.js', import.meta.url), 'utf8');
if (process.env.SABOTAJE === 'pegado') { SRC = SRC.replace('var on = !p[2].every(function (k) { return n[k]; });', 'var on = true;'); }
const m = { exports: {} }; new Function('module', SRC)(m); const A = m.exports;
const off = { motion: false, reach: false, contrast: false };
test('a preset sets its options and the spoken world, and a second press clears them', () => {
  let r = A.preset(off, 'vision'); assert.deepEqual(r.state, { motion: false, reach: true, contrast: true }); assert.equal(r.voice, true);
  assert.ok(A.isOn(r.state, 'vision'));
  r = A.preset(r.state, 'vision'); assert.deepEqual(r.state, off); assert.equal(r.voice, false);
  assert.deepEqual(A.preset(off, 'motor').state, { motion: false, reach: true, contrast: false }); assert.equal(A.preset(off, 'motor').voice, null);
  assert.deepEqual(A.preset(off, 'calm').state, { motion: true, reach: false, contrast: false });
});
test('presets share options without clearing each other\'s by surprise', () => {
  const both = A.preset(A.preset(off, 'vision').state, 'motor').state; // motor's option was already on: pressing it turns it off
  assert.deepEqual(both, { motion: false, reach: false, contrast: true }); assert.ok(!A.isOn(both, 'vision'));
});
test('a stored choice that is not ours reads as all off', () => {
  assert.deepEqual(A.read('{"motion":true,"reach":"yes","x":1}'), { motion: true, reach: false, contrast: false });
  assert.deepEqual(A.read('nope'), off); assert.deepEqual(A.read(null), off);
});
test('only reduced-motion queries are answered by Calm motion', () => {
  assert.ok(A.calmQuery('(prefers-reduced-motion: reduce)')); assert.ok(A.calmQuery('(prefers-reduced-motion:reduce)'));
  assert.ok(!A.calmQuery('(prefers-color-scheme: dark)')); assert.ok(!A.calmQuery('(prefers-reduced-motion: no-preference)'));
});
test('three presets, three options, all named', () => {
  assert.deepEqual(A.PRESETS.map((p) => p[0]), ['vision', 'motor', 'calm']); assert.deepEqual(A.OPTIONS.map((o) => o[0]), ['motion', 'reach', 'contrast']);
});
