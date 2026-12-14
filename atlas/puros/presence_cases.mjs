// presence_cases.mjs · presence and live games (public/game/presence.js, Sovereign 2026-12-14 «PARALLEL NET + LIVE
// GAMES»). Laws: only the owner's published text is shown, cleaned (no HTML, no control characters, lengths capped);
// links only https on the profile's allow-list; a capsule needs a title and rules, and «verified-local» stands only with
// a play path on this site; the example is marked example everywhere and carries one unverified capsule; an absent or
// foreign profile says NO_DATA with its cause; nothing the module returns holds a key, a wallet or an address.
// SABOTAJE=crédulo serves a reader that believes any «verified-local» claim.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
let SRC = readFileSync(new URL('../../public/game/presence.js', import.meta.url), 'utf8');
if (process.env.SABOTAJE === 'credulo') { SRC = SRC.replace("c.verify = g.verify === 'verified-local' && path(g.play) ? 'verified-local' : 'unverified';", "c.verify = g.verify === 'verified-local' ? 'verified-local' : 'unverified';"); }
const m = { exports: {} }; new Function('module', SRC)(m); const P = m.exports;
const V = 'preceptoros.node-profile/1';
test('an absent or foreign profile says NO_DATA with its cause', () => {
  const a = P.read(null); Object.values(a).forEach((x) => { assert.equal(x.state, 'NO_DATA'); assert.equal(x.cause, 'presence_not_published'); });
  assert.equal(P.read({ v: 'other' }).offer.cause, 'node_profile_unknown_version');
  const e = P.read({ v: V }); assert.equal(e.agents.cause, 'agents_welcome_not_said'); assert.equal(e.games.cause, 'no_live_game_listed');
});
test('owner text is cleaned and capped; links only https on the allow-list', () => {
  const r = P.read({ v: V, display_name: '<b>Ana</b>\u0007', offer: 'x'.repeat(300), agents_welcome: false,
    links: [{ label: 'gh', url: 'https://github.com/ana' }, { url: 'http://github.com/ana' }, { url: 'https://evil.example/x' }, { url: 'https://user:pw@github.com/x' }], mesa: 'javascript:alert(1)' });
  assert.equal(r.name.value, 'b Ana /b'); assert.equal(r.offer.value.length, 120); assert.equal(r.agents.value, 'no');
  assert.deepEqual(r.links.value, [{ label: 'gh', url: 'https://github.com/ana' }]); assert.equal(r.mesa.state, 'NO_DATA');
});
test('a capsule needs a title and rules; verified-local only with a play path here', () => {
  assert.equal(P.capsule({ title: 'x' }), null); assert.equal(P.capsule(null), null);
  assert.equal(P.capsule({ title: 'T', rules: 'r', verify: 'verified-local', play: 'https://github.com/x/y' }).verify, 'unverified');
  assert.equal(P.capsule({ title: 'T', rules: 'r', verify: 'verified-local', play: '/games/tide-count/' }).verify, 'verified-local');
  assert.equal(P.capsule({ title: 'T', rules: 'r', play: '/games/../etc/' }).play, '');
  const many = P.read({ v: V, games: Array.from({ length: 5 }, (_, i) => ({ title: 'G' + i, rules: 'r' })) }); assert.equal(many.games.value.length, 3);
});
test('the example is marked example everywhere, with one unverified capsule', () => {
  const s = P.sampled(P.read(P.SAMPLE)); Object.values(s).forEach((x) => assert.equal(x.state, 'SAMPLE'));
  assert.equal(s.games.value.length, 1); assert.equal(s.games.value[0].verify, 'unverified'); assert.match(s.name.value, /\(example\)/);
});
test('nothing returned holds a key, a wallet or an address', () => {
  const r = JSON.stringify(P.read({ v: V, wallet: 'addr-1', api_key: 'sk-1', endpoint: 'http://rack.invalid:8080', display_name: 'N' }));
  assert.ok(!/addr-1|sk-1|rack\.invalid|wallet|api_key|endpoint/.test(r), r);
});
