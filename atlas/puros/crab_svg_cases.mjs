// The blue crab of the mark (atlas/emblem/crab_svg.mjs): what is published is exactly what the emblem generates.
// Uso: node --test atlas/puros/crab_svg_cases.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const raiz = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, raiz), 'utf8');

test('crab-volume.svg is the generator\'s bytes (no hand painting)', () => {
  const out = execFileSync('node', [new URL('atlas/emblem/crab_svg.mjs', raiz).pathname, '--check'], { encoding: 'utf8' });
  assert.match(out, /same {4}public\/assets\/crab-volume\.svg/);
});
test('both are plain drawings: no script, no handler, no outside reference', () => {
  for (const f of ['public/assets/crab-volume.svg']) {
    const s = read(f);
    assert.doesNotMatch(s, /<script|\son\w+=|href=|xlink|@import|url\((?!#)/i, f);
    assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 100 100"/, f);
  }
});
test('the volume crab keeps the flat crab\'s parts and adds depth layers', () => {
  const v = read('public/assets/crab-volume.svg');
  for (const p of ['legs', 'shell', 'claws', 'eyes']) { assert.match(v, new RegExp('data-part="' + p + '" data-depth="[0-9.]+"')); }
  assert.ok(Buffer.byteLength(v) < 32768, 'fetched on a press: still small');
});
test('the cover and Business carry one home mark with the app icon\'s crab and «Volume»; the map gets it from brand.js', () => {
  const bj = read('public/assets/brand.js');
  assert.match(bj, /class="ps-brand-home" href="\/" aria-label="PreceptorOS, home"><span class="ps-crab"><img src="\/assets\/icon-192\.png" width="40" height="40" alt="">/);
  assert.match(read('public/game/beauty_hud.js'), /ps\.src = '\/assets\/brand\.js'/);
  for (const [f, vol] of [['public/index.html', true], ['public/business/index.html', true]]) {
    const s = read(f);
    assert.equal((s.match(/class="ps-brand-home" href="\/"/g) || []).length, 1, f);
    assert.match(s, /<img src="\/assets\/icon-192\.png" width="40" height="40" alt="">/, f); // one face for every icon (2026-11-14)
    assert.equal(/class="ps-volume"/.test(s), vol, f); assert.equal(/\/assets\/brand\.js/.test(s), vol, f);
    assert.match(s, /href="\/assets\/brand\.css"/, f);
  }
});
