import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const html = read('public/get-the-app/index.html');
const js = process.env.UPDATE_TEST_JS_SOURCE ? fs.readFileSync(process.env.UPDATE_TEST_JS_SOURCE,'utf8') : read('public/assets/three_actions.js');
const hasPrivateLink = text => /href=["']http:\/\/(?:127\.0\.0\.1|localhost|192\.168\.[0-9.]+|10\.[0-9.]+)[^"']*["']/.test(text);
test('Old update anchor remains useful, without installing anything or exposing a private origin', () => {
  assert.match(html,/id="update-existing-app"/);
  assert.match(html,/trusted origin and local data/);
  assert.match(html,/does not inspect, install or update/);
  assert.match(html,/Do not clear storage or identity keys/);
  assert.match(html,/No automatic local-network scan or grant/);
  assert.equal(hasPrivateLink(html),false);
  assert.equal(hasPrivateLink(html+'<a href="http://127.0.0.1:8742/app">Injected</a>'),true);
});
test('Native and TWA installers are not public; OpenWorld PWA identity stays distinct', () => {
  assert.doesNotMatch(html + js, /releases\/download|href=["'][^"']+\.apk/);
  assert.match(html,/We no longer offer a downloadable PreceptorOS application/);
  const mini=JSON.parse(read('public/app/package-manifest.json'));
  assert.equal(mini.public_entry,'/app/');
  assert.equal(mini.no_model_download,true);
  assert.equal(mini.no_rack_connection,true);
});
test('Building proposal is still local, not a registry or node grant', () => {
  assert.match(html,/DRAFT_ONLY/);
  assert.match(html,/NO_DATA\(world_publication_not_verified\)/);
  assert.doesNotMatch(html,/<form[^>]*action=/);
});
