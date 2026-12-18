import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import worker from '../worker/index.js';
const load = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const page = load('public/get-the-app/index.html');
const release = JSON.parse(load('public/release.json'));
const offer = /href\s*=\s*["'][^"']*(?:\.apk\b|\/releases\/download\/[^"']*install\.(?:sh|ps1))/i;
const externalAsset = /<(?:script|img|iframe)\b[^>]+src=["']https?:|<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']https?:/i;
const accepts = (html, native) => !offer.test(html) && !externalAsset.test(html) &&
  native.publicado === false && native.estado === 'RETIRED' && !('url' in native) && !('source_url' in native);

test('Retirement notice, retained historical checksum and no active downloads or external loads', () => {
  assert.ok(accepts(page, release.native));
  assert.match(release.native.sha256, /^[0-9a-f]{64}$/);
  assert.equal(release.native.bytes, 123715732);
  assert.equal(release.android.assets[0].bytes, 1340742);
  assert.doesNotMatch(page, /\b(?:127\.0\.0\.1|localhost)\b/);
  for (const href of ['/business/', '/models/catalog.json', '/openworld/', '#companion-path']) {
    assert.ok(page.includes('href="' + href + '"'), href);
  }
  assert.match(page, /NO_DATA\(world_publication_not_verified\)/);
  assert.match(page, /id="dayd-building-form"/);
});
test('Sabotage: restored download, external source, forged publication or installer are rejected', () => {
  for (const injected of [
    '<a href="/get-the-app/old.apk">Download</a>',
    '<script src="https://example.invalid/a.js"></script>',
    '<a href="https://github.com/example/repo/releases/download/v1/install.sh">Install</a>'
  ]) assert.equal(accepts(page + injected, release.native), false);
  for (const hostile of [{publicado:true},{url:'https://example.invalid/evil.apk'},{source_url:'https://example.invalid/evil.apk'}]) {
    assert.equal(accepts(page, {...release.native,...hostile}), false);
  }
});
test('Worker retires legacy APK GET and HEAD without serving asset bytes, but leaves /app/ alone', async () => {
  let hits = 0;
  const env = { ASSETS: { fetch() { hits++; return new Response('asset'); } } };
  for (const method of ['GET', 'HEAD']) for (const name of [
    'PreceptorOS-android-0.3.1-v24.apk','PreceptorOS-android-0.3.1-v22.apk',
    'PreceptorOS-android-0.3.1-v16.apk','PreceptorOS-android-0.3.0-v7.apk','PreceptorOS-android-1.0.1.apk'
  ]) {
    const result = await worker.fetch(new Request('https://preceptoros.org/get-the-app/'+name,{method}),env);
    assert.equal(result.status,302);
    assert.equal(result.headers.get('location'),'https://preceptoros.org/get-the-app/#retired-downloads');
  }
  assert.equal(hits,0);
  assert.equal((await worker.fetch(new Request('https://preceptoros.org/app/'),env)).status,200);
  assert.equal(hits,1);
});
test('Pure gate refuses app offers even with historical or invented metadata, without changing PWA or model lanes', () => {
  const gate = createRequire(import.meta.url)('../public/game/launch_gate.js');
  for (const os of ['android','linux','windows','ios','mac']) {
    for (const android of [release.native, {...release.native,url:'https://example.invalid/offer.apk',publicado:true}]) {
      const v=gate.vista({os,android,pwa:{instalable:true},cerebros:[{id:'fixture',sha256:null}],carga:[]});
      assert.equal(v.carriles[0].boton.activo,true);
      assert.equal(v.carriles[1].boton.activo,false);
      assert.equal(v.carriles[2].boton.activo,false);
      assert.deepEqual(gate.valida(v),[]);
    }
  }
});
test('New game remains available, with no download CTA or invented agent', () => {
  const home=load('public/community/index.html');
  const js=load('public/assets/three_actions.js');
  assert.match(home, /<section id="new-game"[\s\S]*?role="radiogroup"/);
  assert.doesNotMatch(home, /id="(?:native-app-cta|dayd-download|dayd-companion|ta-update)"/);
  assert.doesNotMatch(home + js, /\bhexelion\b|github\.com[^"']+\/releases\/download/i);
  assert.ok(!load('public/game/settings_sheet.js').includes("'/get-the-app/'"));
});
