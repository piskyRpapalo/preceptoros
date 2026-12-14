// Presence and live games (Sovereign 2026-12-14, «PARALLEL NET + LIVE GAMES», first vertical slice; architecture in
// docs/network/presence-and-live-games.md). A node's owner may publish, inside preceptoros.node-profile/1 (PROPOSED,
// docs/node-profile-contract.md), a few more plain-text fields; the web only shows them, in the node desk's Overview:
//   display name · one-line offer («what I teach / build / play») · up to 6 links (the profile's allow-list) · a
//   public-mesa link · agents welcome: yes / no · up to 3 live-game capsules.
// A live-game capsule is metadata, after the pattern of HKUDS/Game-Anything (MIT; a pattern, not a fork and not its
// infrastructure): title, the skill its rules teach, a rule summary, a play path or an allow-listed https link, a
// licence, a source, and verify: «unverified» or «verified-local». Listing is not deploying: nothing here runs a game.
// Every value says its state in words: as told (the owner published it), example (only on a loopback preview with
// ?node-sample=1), or NO_DATA with its cause. Never a key, never a wallet connection, never a rack detail, never HTML.
(function (root) {
  'use strict';
  var MAX = { name: 48, offer: 120, title: 48, skill: 80, rules: 240, licence: 40, links: 6, games: 3 };
  var HOSTS = ['github.com', 'gitlab.com', 'codeberg.org', 'linkedin.com', 'www.linkedin.com', 'preceptoros.org'];
  var VERIFY = ['unverified', 'verified-local'];
  function text(s, n) { return typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : ''; }
  // Pure: link(u) → an https URL on the allow-list, or ''. path(u) → a same-site path under /games/, or ''.
  function link(u) { if (typeof u !== 'string' || u.length > 200) { return ''; } try { var x = new URL(u); return x.protocol === 'https:' && !x.username && !x.password && HOSTS.indexOf(x.hostname) >= 0 ? x.href : ''; } catch (e) { return ''; } }
  function path(u) { return typeof u === 'string' && /^\/games\/[a-z0-9-]{1,40}\/$/.test(u) ? u : ''; }
  // Pure: capsule(g) → a cleaned live-game capsule, or null. A capsule that claims «verified-local» keeps it only with a
  // play path on this site (something that could be checked here); everything else reads «unverified».
  function capsule(g) {
    if (!g || typeof g !== 'object') { return null; }
    var c = { title: text(g.title, MAX.title), skill: text(g.skill, MAX.skill), rules: text(g.rules, MAX.rules), play: path(g.play) || link(g.play), licence: text(g.licence, MAX.licence), source: link(g.source) };
    if (!c.title || !c.rules) { return null; }
    c.verify = g.verify === 'verified-local' && path(g.play) ? 'verified-local' : 'unverified';
    return c;
  }
  // Pure: read(p) → { name, offer, links, mesa, agents, games } from a node-profile/1, each { value, state, cause? }.
  function read(p) {
    var none = function (cause) { return { value: 'NO_DATA', state: 'NO_DATA', cause: cause }; };
    if (!p || typeof p !== 'object' || p.v !== 'preceptoros.node-profile/1') { var c = !p ? 'presence_not_published' : 'node_profile_unknown_version'; return { name: none(c), offer: none(c), links: none(c), mesa: none(c), agents: none(c), games: none(c) }; }
    var told = function (v, cause) { return v ? { value: v, state: 'REPORTED' } : none(cause); };
    var links = (Array.isArray(p.links) ? p.links : []).slice(0, MAX.links).map(function (l) { var u = link(l && l.url); return u ? { label: text(l.label, 40) || new URL(u).hostname, url: u } : null; }).filter(Boolean);
    var games = (Array.isArray(p.games) ? p.games : []).slice(0, MAX.games).map(capsule).filter(Boolean);
    return {
      name: told(text(p.display_name || p.name, MAX.name), 'display_name_not_published'),
      offer: told(text(p.offer, MAX.offer), 'offer_not_published'),
      links: links.length ? { value: links, state: 'REPORTED' } : none('links_not_published'),
      mesa: told(link(p.mesa), 'public_mesa_not_published'),
      agents: p.agents_welcome === true ? { value: 'yes', state: 'REPORTED' } : p.agents_welcome === false ? { value: 'no', state: 'REPORTED' } : none('agents_welcome_not_said'),
      games: games.length ? { value: games, state: 'REPORTED' } : none('no_live_game_listed')
    };
  }
  // SAMPLE: the example a loopback preview shows (?node-sample=1), every value marked example, one unverified capsule.
  var SAMPLE = { v: 'preceptoros.node-profile/1', display_name: 'Kelp Forge (example)', offer: 'Teaches hex paths by play; welcomes reef duels (example)',
    links: [{ label: 'Code (example)', url: 'https://github.com/example/kelp-forge' }], mesa: 'https://github.com/example/public-mesa', agents_welcome: true,
    games: [{ title: 'Tide Count', skill: 'hearing how many notes a chord holds', rules: 'A seeded chord sounds; answer how many notes it holds. The same seed gives a human and an agent the same five chords; a round is a receipt: chord, answer, right or wrong.', play: '', licence: 'MIT (example)', source: '', verify: 'unverified' }] };
  function sampled(r) { Object.keys(r).forEach(function (k) { if (r[k].state === 'REPORTED') { r[k].state = 'SAMPLE'; } }); return r; }
  var api = { MAX: MAX, HOSTS: HOSTS, VERIFY: VERIFY, link: link, path: path, capsule: capsule, read: read, SAMPLE: SAMPLE, sampled: sampled };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.AtlasPresence = api;
  var doc = root.document; if (!doc) { return; }
  var SAY = { REPORTED: 'as told', SAMPLE: 'example', NO_DATA: 'not known yet · NO_DATA' };
  function el(t, c, s, at) { var e = doc.createElement(t); if (c) { e.className = c; } if (s != null) { e.textContent = s; } Object.keys(at || {}).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }
  function state(x) { return el('span', 'nd-state', (SAY[x.state] || x.state) + (x.cause ? ' · ' + x.cause : ''), { 'data-state': x.state }); }
  // block(raw, sample) → the Presence section for the desk's Overview: rows in the desk's own style, and the capsules.
  api.block = function (raw, sample) {
    var r = sample ? sampled(read(SAMPLE)) : read(raw), sec = el('section', 'nd-presence', null, { 'aria-labelledby': 'nd-presence-h' });
    sec.appendChild(el('h4', 'nd-h', 'Presence', { id: 'nd-presence-h' }));
    var dl = el('dl', 'nd-rows');
    [['Name', r.name], ['Offers', r.offer], ['Links', r.links], ['Public mesa', r.mesa], ['Agents welcome', r.agents]].forEach(function (row) {
      var x = row[1], dd = el('dd'); dl.appendChild(el('dt', null, row[0])); dl.appendChild(dd);
      if (x.state !== 'NO_DATA' && Array.isArray(x.value)) { var ul = el('ul', 'nd-list'); x.value.forEach(function (l) { var li = el('li'), a = el('a', 'np-link', l.label); a.href = l.url; a.rel = 'noopener noreferrer nofollow'; a.target = '_blank'; li.appendChild(a); ul.appendChild(li); }); dd.appendChild(ul); }
      else if (x.state !== 'NO_DATA' && row[0] === 'Public mesa') { var u = new URL(x.value), m = el('a', 'np-link', u.hostname + u.pathname); m.href = x.value; /* shown without its scheme: a public page, not an endpoint */ m.rel = 'noopener noreferrer nofollow'; m.target = '_blank'; dd.appendChild(m); }
      else { dd.appendChild(el('span', 'nd-value', x.value)); }
      dd.appendChild(state(x));
    });
    sec.appendChild(dl);
    var gh = el('h4', 'nd-h', 'Live games', { id: 'nd-games-h' }); sec.appendChild(gh);
    if (r.games.state === 'NO_DATA') { var p = el('p', 'nd-none'); p.appendChild(el('span', 'nd-value', 'None listed')); p.appendChild(state(r.games)); sec.appendChild(p); }
    else {
      r.games.value.forEach(function (g) {
        var card = el('article', 'nd-game', null, { 'data-verify': g.verify, 'aria-label': g.title + ' · ' + g.verify });
        var head = el('p', 'nd-game-h'); head.appendChild(el('strong', null, g.title)); head.appendChild(el('span', 'nd-badge', g.verify === 'verified-local' ? 'verified here' : 'unverified', { 'data-verify': g.verify })); card.appendChild(head);
        if (g.skill) { card.appendChild(el('p', 'nd-game-skill', 'Teaches: ' + g.skill)); }
        card.appendChild(el('p', 'nd-game-rules', g.rules));
        var meta = el('p', 'nd-game-meta', 'Licence ' + (g.licence || 'NO_DATA') + ' · ' + (g.play ? 'listed, not run by this page' : 'no play path · NO_DATA (play_not_published)'));
        card.appendChild(meta); card.appendChild(state(r.games)); sec.appendChild(card);
      });
    }
    sec.appendChild(el('p', 'nd-note', 'Owner text only: this page shows it, never runs it, never connects a wallet and holds no key.'));
    return sec;
  };
  // now() → what an agent reads of the open desk's presence (sea_agent.js look().presence): states kept, nothing added.
  api.now = function () {
    var page = doc.querySelector('[data-node] .nd-presence'); if (!page) { return null; }
    var host = page.closest('[data-node]'), sample = host && host.dataset.sample === '1', raw = host && host.presenceRaw;
    var r = sample ? sampled(read(SAMPLE)) : read(raw); r.node = host ? host.dataset.node : null; return r;
  };
})(typeof window !== 'undefined' ? window : globalThis);
