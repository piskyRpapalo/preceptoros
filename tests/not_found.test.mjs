import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import worker from '../worker/index.js';

const env = (status, body = '') => ({ ASSETS: { fetch: async () => new Response(body, { status }) } });
const ask = (method, accept, e) => worker.fetch(
  new Request('https://preceptoros.org/gone', { method, headers: accept ? { accept } : {} }), e);

test('a person gets a readable 404 with real exits and the security headers', async () => {
  const r = await ask('GET', 'text/html,*/*', env(404));
  const html = await r.text();
  assert.equal(r.status, 404);
  assert.match(html, /<html lang="en"/);
  assert.equal(html.match(/<h1>/g).length, 1);
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  assert.doesNotMatch(html, /<script|https?:\/\//);
  const exits = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(exits, ['/', '/business/']);
  for (const e of exits) assert.ok(existsSync(new URL('../public' + e + 'index.html', import.meta.url)), e);
});
test('negative: code asking for a file never receives HTML', async () => {
  for (const accept of ['*/*', 'application/json', null]) {
    const r = await ask('GET', accept, env(404));
    assert.equal(r.status, 404);
    assert.equal(await r.text(), '');
  }
});
test('HEAD has no body, and every other status passes untouched', async () => {
  const h = await ask('HEAD', 'text/html', env(404));
  assert.equal(h.status, 404);
  assert.equal(await h.text(), '');
  for (const s of [200, 403, 410, 500]) {
    const r = await ask('GET', 'text/html', env(s, 'kept'));
    assert.equal(r.status, s);
    assert.equal(await r.text(), 'kept');
  }
});
