// business_doors_browser.mjs · the two doors of preceptoros.org and the one model contract (Sovereign 2026-12-15:
// BUSINESS + COMMUNITY). Laws, at 320×568, 360×740 and 1280×800:
//   · /: both doors (Business → /business/, OpenWorld → /community/) are in the first screen, each a link of ≥ 44 px
//     with its own name and its promise as description; Tab reaches the skip link, then Business, then OpenWorld; the
//     page has no video, no autoplay and no animation of its own;
//   · /business/: one h1; «Try a model» is the first action; the catalog draws NAV0 and the Map guide from
//     /models/catalog.json; NAV0 says the rule wins (878/881 vs 881/881); every state is shown on its own and no card
//     claims a live demo without a node; energy reads NO_DATA; every link is ≥ 44 px tall or inline in text;
//   · /community/: the game landing is intact (the five crabs, the door to /openworld/); opening «From the LAB» draws
//     the same contracts (id, version, task, evaluation, receipt, result) as /business/, byte for byte;
//   · a missing catalog reads NO_DATA with its cause and draws no card;
//   · no request leaves the page's own origin.
// SABOTAJE=vivo serves a catalog that claims a live NAV0; SABOTAJE=dos_fuentes serves Community a second catalog;
// SABOTAJE=una_puerta hides the OpenWorld door below the fold. Each must turn RED.
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { resolve, extname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { launchChrome } from './chrome_launch.mjs';
const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SAB = process.env.SABOTAJE || '';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webm': 'video/webm' };
let catalogGone = false;
const server = createServer((req, res) => {
  try {
    let n = new URL(req.url, 'http://l').pathname; if (n.endsWith('/')) { n += 'index.html'; }
    if (n === '/sw.js' || n.startsWith('/api/')) { res.writeHead(404); res.end(); return; }
    if (catalogGone && n === '/models/catalog.json') { res.writeHead(404); res.end(); return; }
    let file = n;
    if (SAB === 'dos_fuentes' && n === '/models/catalog-b.json') { file = '/models/catalog.json'; }
    let body = readFileSync(resolve(PUBLIC, '.' + file));
    if (SAB === 'vivo' && n === '/models/catalog.json') { const d = JSON.parse(body); d.models[0].states.live_demo = { available: true }; body = Buffer.from(JSON.stringify(d)); }
    if (SAB === 'dos_fuentes' && n === '/models/catalog-b.json') { const d = JSON.parse(body); d.models[0].evidence.result.correct = 881; body = Buffer.from(JSON.stringify(d)); }
    if (SAB === 'dos_fuentes' && n === '/assets/community_models.js') { body = Buffer.from("(function(){var f=window.fetch;window.fetch=function(u,o){return f(u==='/models/catalog.json'?'/models/catalog-b.json':u,o)}}());\n" + String(body)); }
    if (SAB === 'una_puerta' && n === '/assets/doors.css') { body = Buffer.from(String(body) + '.home-world{margin-top:120vh}'); }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const ORIGIN = 'http://127.0.0.1:' + server.address().port;
const chrome = launchChrome(0); let targets = null;
for (let i = 0; i < 70 && !targets; i++) { await wait(200); try { targets = await (await fetch('http://127.0.0.1:' + await chrome.debugPort() + '/json')).json(); } catch {} }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let seq = 0; const pending = new Map(), errors = [], requests = [];
ws.addEventListener('message', (e) => {
  const x = JSON.parse(e.data); if (x.id && pending.has(x.id)) { pending.get(x.id)(x); pending.delete(x.id); }
  if (x.method === 'Runtime.exceptionThrown') { errors.push(String(x.params.exceptionDetails.exception?.description || x.params.exceptionDetails.text).split('\n')[0]); }
  if (x.method === 'Network.requestWillBeSent') { requests.push(x.params.request.url); }
});
const cmd = (m, p = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method: m, params: p })); });
const ev = async (c) => { const v = (await cmd('Runtime.evaluate', { expression: `(async()=>JSON.stringify(await (${c})))()`, returnByValue: true, awaitPromise: true })).result?.result?.value; try { return JSON.parse(v ?? 'null'); } catch { return v; } };
const until = async (c, ms = 9000) => { for (let i = 0; i < ms / 150; i++) { if (await ev(c)) { return true; } await wait(150); } return false; };
const fails = [], out = {};
const go = async (path) => { await cmd('Page.navigate', { url: ORIGIN + path }); await until("document.readyState==='complete'", 15000); await wait(300); };
await cmd('Runtime.enable'); await cmd('Network.enable');
// 1 · the two doors, at three sizes
for (const [W, H] of [[320, 568], [360, 740], [1280, 800]]) {
  await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
  await go('/');
  const d = await ev(`(()=>{const R=(e)=>e.getBoundingClientRect();const a=[...document.querySelectorAll('.home-door h2 a')];return {doors:a.map(x=>({href:x.getAttribute('href'),name:x.textContent.trim(),desc:(document.getElementById(x.getAttribute('aria-describedby'))||{}).textContent||'',top:Math.round(R(x).top),bottom:Math.round(R(x).bottom),h:Math.round(R(x.closest('.home-door')).height)})),vh:innerHeight,video:document.querySelectorAll('video,audio,[autoplay]').length,anim:document.getAnimations().length}})()`);
  out['home' + W] = d;
  const ok = d && d.doors.length === 2 && d.doors[0].href === '/business/' && d.doors[1].href === '/community/' && d.doors[0].name === 'Business' && d.doors[1].name === 'OpenWorld' && d.doors.every((x) => x.desc.length > 40 && x.bottom <= d.vh && x.top >= 0 && x.h >= 44);
  if (!ok) { fails.push(W + '×' + H + ': the two doors are not both in the first screen with their names and promises: ' + JSON.stringify(d)); }
  if (d && (d.video || d.anim)) { fails.push(W + '×' + H + ': the intro moves by itself: ' + JSON.stringify(d)); }
}
// keyboard: skip link, then Business, then OpenWorld
await cmd('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 1, mobile: true }); await go('/');
const tabs = [];
for (let i = 0; i < 3; i++) { await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); tabs.push(await ev("(document.activeElement.getAttribute('href')||document.activeElement.tagName)")); }
out.tabs = tabs; if (tabs.join(' ') !== '#doors /business/ /community/') { fails.push('Tab does not reach skip, Business, OpenWorld in that order: ' + tabs.join(' ')); }
// 2 · Business
await go('/business/');
await until("document.querySelectorAll('.mc[data-model]').length>=2", 9000);
const B = await ev(`(()=>{const c=[...document.querySelectorAll('.mc[data-model]')];const first=document.querySelector('main a');const small=[...document.querySelectorAll('a:not(.skip)')].filter(a=>{const r=a.getBoundingClientRect();const inline=a.closest('p,dd,li.mc-x')&&!a.matches('.biz-primary,.biz-secondary,.mc-go,.biz-nav a,.biz-links a,.biz-foot a,.biz-home');return r.height&&r.height<44&&!inline}).map(a=>a.textContent.trim());return {h1:document.querySelectorAll('h1').length,first:first&&first.textContent.trim(),cards:c.map(x=>({id:x.dataset.model,contract:JSON.parse(x.dataset.contract),states:[...x.querySelectorAll('.mc-states li')].map(l=>l.dataset.state+':'+l.dataset.on+':'+l.textContent),text:x.textContent})),small}})()`);
out.business = B && { h1: B.h1, first: B.first, cards: B.cards.map((c) => ({ id: c.id, contract: c.contract, states: c.states })), small: B.small };
if (!B || B.h1 !== 1 || B.first !== 'Try a model') { fails.push('Business does not open with one h1 and «Try a model»: ' + JSON.stringify(B && { h1: B.h1, first: B.first })); }
const nav = B && B.cards.find((c) => c.id === 'nav0'), guide = B && B.cards.find((c) => c.id === 'web-guide');
if (!nav || nav.contract.result !== '878/881 (99.7%)' || !/881\/881 \(100%\)/.test(nav.text) || !/The rule wins/.test(nav.text)) { fails.push('NAV0 does not say the rule wins with its numbers: ' + JSON.stringify(nav && nav.contract)); }
if (!guide || !/Not verified in the LAB/.test(guide.text)) { fails.push('the Map guide does not say its score is not verified in the LAB'); }
for (const c of (B && B.cards) || []) {
  if (c.states.length !== 4) { fails.push(c.id + ' does not show four separate states'); }
  if (c.states.some((s) => s.startsWith('live:1'))) { fails.push(c.id + ' claims a live demo without an authorized node: ' + c.states.join(' | ')); }
  if (!/Inference energy\s*NO_DATA/.test(c.text)) { fails.push(c.id + ' gives an inference energy figure nobody measured'); }
}
if (B && B.small.length) { fails.push('Business links under 44 px: ' + B.small.join(', ')); }
// 3 · Community keeps the game landing and shows the same contracts
await go('/community/');
out.community = await ev(`({h1:(document.querySelector('h1')||{}).textContent,crabs:document.querySelectorAll('#crab-pick input').length,start:(document.getElementById('start')||{getAttribute:()=>null}).getAttribute('href'),canonical:(document.querySelector('link[rel=canonical]')||{}).href})`);
if (!out.community || out.community.h1 !== 'PreceptorOS' || out.community.crabs !== 5 || !/^\/openworld\//.test(out.community.start || '') || !/\/community\/$/.test(out.community.canonical || '')) { fails.push('the Community landing lost its game or its own address: ' + JSON.stringify(out.community)); }
await ev(`(()=>{const d=document.getElementById('lab-models');d.open=true;d.dispatchEvent(new Event('toggle'));return 1})()`);
await until("document.querySelectorAll('#lab-models .mc[data-model]').length>=2", 9000);
const C = await ev(`[...document.querySelectorAll('#lab-models .mc[data-model]')].map(x=>x.dataset.contract)`);
const same = B && C && C.length === B.cards.length && B.cards.every((c) => C.includes(JSON.stringify(c.contract)));
if (!same) { fails.push('Community and Business disagree on a model contract: ' + JSON.stringify({ business: B && B.cards.map((c) => c.contract), community: C })); }
// 4 · no catalog → NO_DATA, no card
catalogGone = true; await go('/business/'); await wait(800);
out.gone = await ev(`({cards:document.querySelectorAll('.mc[data-model]').length,said:[...document.querySelectorAll('.mc-nodata')].map(p=>p.textContent)})`);
catalogGone = false;
if (!out.gone || out.gone.cards || !out.gone.said.some((t) => /NO_DATA \(catalog http 404\)/.test(t))) { fails.push('a missing catalog does not read NO_DATA: ' + JSON.stringify(out.gone)); }
// 5 · nothing leaves the origin
out.foreign = requests.filter((u) => !u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:'));
if (out.foreign.length) { fails.push('requests left the origin: ' + out.foreign.slice(0, 5).join(', ')); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'business-doors', sabotage: SAB || null, out, fallos: fails }));
if (fails.length) { console.error('RED - ' + fails.join(' · ')); process.exit(1); }
console.log('business_doors_browser: green');
