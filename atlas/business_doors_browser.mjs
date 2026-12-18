// business_doors_browser.mjs · the two doors of preceptoros.org and the one model contract (Sovereign 2026-12-15:
// BUSINESS + COMMUNITY). Laws, at 320×568, 390×740 and 1280×800:
//   · /: both doors (Business → /business/, OpenWorld → /community/) are in the first screen, each a link of ≥ 44 px
//     with its own name and its promise as description; Tab reaches the skip link, then Business, then OpenWorld; the
//     cover films are silent and finite, with no video requests under reduced motion;
//   · /business/: one h1; «Try our locally crafted models» is the first action (owner 2026-12-16); the catalog draws NAV0 and the Map guide from
//     /models/catalog.json; NAV0 says the rule wins (878/881 vs 881/881); every state is shown on its own and no card
//     claims a live demo without a node; energy reads NO_DATA; every link is ≥ 44 px tall or inline in text;
//   · /community/: the game landing is intact (the five crabs, the door to /openworld/); opening «From the LAB» draws
//     the same contracts (id, version, task, evaluation, receipt, result) as /business/, byte for byte;
//   · a missing catalog reads NO_DATA with its cause and draws no card;
//   · no request leaves the page's own origin.
//   · /business/ at 1280×800 (Sovereign 2026-12-15, editorial finish): the background follows the section in view,
//     only from house bands (cyan at the catalog, ink at Integration) and stays paper with reduced motion; a sticky
//     index marks the section; card figures are monospaced; the comparison names the winner (the rule, for NAV0);
//     the receipt shows the digest whole on demand and a 44 px copy button.
// SABOTAJE=vivo serves a catalog that claims a live NAV0; SABOTAJE=dos_fuentes serves Community a second catalog;
//   · /business/ instruments (IDENTITY MOTION PASS 2026-12-16): the field drifts and the reading bar grows with scroll;
//     the hero settles once; each card prints once (never again on return); its bars land on the exact shares in the
//     card (878/881, 881/881); the digest settles on the real short hash; the legend lights one state; solar warms;
//     telemetry ticks; at 768 the sticky index is there and nothing scrolls sideways; focus stays visible. With
//     reduced motion: no field, no bar, nothing pending, bars drawn at their shares at once.
// SABOTAJE=una_puerta hides the OpenWorld door below the fold; SABOTAJE=sin_calma ignores reduced motion;
//   · /business/#benchmarks (2026-12-16): five foldable cards in their editorial order (NAV0, Ollama, Context Fusion,
//     TRAIN-01, Maxwell EOS), each with date, question, technique and control, sample, result, what it does not show
//     and a public evidence link; a summary opens with the keyboard; no card is ever hidden while it prints.
// SABOTAJE=campo_vivo runs the instruments under reduced motion; SABOTAJE=barras_falsas fills every bar;
// SABOTAJE=sin_limites drops a benchmark's limits. Each RED.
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
    if (SAB === 'sin_calma' && n === '/assets/business.js') { body = Buffer.from(String(body).replace("calm() ? 'paper' : (sec.dataset.tone || 'paper')", "(sec.dataset.tone || 'paper')")); }
    if (SAB === 'campo_vivo' && n === '/assets/business.js') { body = Buffer.from(String(body).replace('if (calm() || !IO) { return; }', 'if (!IO) { return; }').replace("queued = false; if (calm()) { return; }", 'queued = false;').replace("if (calm() || !IO || !cards.length) { return; }", 'if (!IO || !cards.length) { return; }')); }
    if (SAB === 'barras_falsas' && n === '/assets/business.js') { body = Buffer.from(String(body).replace("'scaleX(' + f.dataset.share + ')'", "'scaleX(1)'")); }
    if (SAB === 'sin_limites' && n === '/business/index.html') { body = Buffer.from(String(body).replace(/<dt>What it does not show<\/dt><dd>[^<]*<\/dd>/, '')); }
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
for (const [W, H] of [[320, 568], [390, 740], [1280, 800]]) {
  await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
  await go('/');
  const d = await ev(`(()=>{const R=(e)=>e.getBoundingClientRect();const a=[...document.querySelectorAll('.home-door-link')];return {doors:a.map(x=>({href:x.getAttribute('href'),name:document.getElementById(x.getAttribute('aria-labelledby')).textContent.trim(),hit:[[R(x).left+8,R(x).bottom-10],[R(x).left+18,R(x).top+21]].every(([px,py])=>x.contains(document.elementFromPoint(px,py))),desc:(document.getElementById(x.getAttribute('aria-describedby'))||{}).textContent||'',top:Math.round(R(x).top),bottom:Math.round(R(x).bottom),h:Math.round(R(x.closest('.home-door')).height)})),vh:innerHeight,media:[...document.querySelectorAll('video')].map(v=>({muted:v.muted,loop:v.loop,autoplay:v.autoplay})),audio:document.querySelectorAll('audio').length}})()`);
  out['home' + W] = d;
  const ok = d && d.doors.length === 2 && d.doors[0].href === '/business/' && d.doors[1].href === '/community/' && d.doors[0].name === 'Business' && d.doors[1].name === 'OpenWorld' && d.doors.every((x) => x.hit && x.desc.length > 40 && x.bottom <= d.vh && x.top >= 0 && x.h >= 44);
  if (!ok) { fails.push(W + '×' + H + ': the two doors are not both in the first screen with their names and promises: ' + JSON.stringify(d)); }
  if (d && (d.audio || d.media.length !== 2 || d.media.some(v => !v.muted || v.loop || v.autoplay))) { fails.push(W + '×' + H + ': unexpected media or animation budget: ' + JSON.stringify(d)); }
  await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const reqStart = requests.length; await go('/');
  const still = await ev("document.getAnimations().length===0 && Array.from(document.querySelectorAll('video')).every(v=>v.hidden&&!v.hasAttribute('src'))");
  if (!still || requests.slice(reqStart).some(url=>/door-(business|openworld)\.webm$/.test(url))) { fails.push(W + '×' + H + ': the cover is not static with reduced motion'); }
  await cmd('Emulation.setEmulatedMedia', { features: [] });
}
// keyboard: skip link, the PreceptorOS mark and its «Volume» (web shell 01, 2026-12-16), then Business, then OpenWorld
await cmd('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 1, mobile: true }); await go('/');
const tabs = [];
for (let i = 0; i < 5; i++) { await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); tabs.push(await ev("(document.activeElement.getAttribute('href')||document.activeElement.tagName)")); }
out.tabs = tabs; if (tabs.join(' ') !== '#doors / BUTTON /business/ /community/') { fails.push('Tab does not reach skip, the home mark, Volume, Business, OpenWorld in that order: ' + tabs.join(' ')); }
// 2 · Business
await go('/business/');
await until("document.querySelectorAll('.mc[data-model]').length>=2", 9000);
const B = await ev(`(()=>{const c=[...document.querySelectorAll('.mc[data-model]')];const first=document.querySelector('main a');const small=[...document.querySelectorAll('a:not(.skip)')].filter(a=>{const r=a.getBoundingClientRect();const inline=a.closest('p,dd,li.mc-x')&&!a.matches('.biz-primary,.biz-secondary,.mc-go,.biz-nav a,.biz-links a,.biz-foot a,.biz-home');return r.height&&r.height<44&&!inline}).map(a=>a.textContent.trim());return {h1:document.querySelectorAll('h1').length,first:first&&first.textContent.trim(),cards:c.map(x=>({id:x.dataset.model,contract:JSON.parse(x.dataset.contract),states:[...x.querySelectorAll('.mc-states li')].map(l=>l.dataset.state+':'+l.dataset.on+':'+l.textContent),text:x.textContent})),small}})()`);
out.business = B && { h1: B.h1, first: B.first, cards: B.cards.map((c) => ({ id: c.id, contract: c.contract, states: c.states })), small: B.small };
if (!B || B.h1 !== 1 || B.first !== 'Try our locally crafted models') { fails.push('Business does not open with one h1 and «Try our locally crafted models»: ' + JSON.stringify(B && { h1: B.h1, first: B.first })); }
const nav = B && B.cards.find((c) => c.id === 'nav0'), guide = B && B.cards.find((c) => c.id === 'web-guide');
if (!nav || nav.contract.result !== '878/881 (99.7%)' || !/881\/881 \(100%\)/.test(nav.text) || !/The rule wins/.test(nav.text)) { fails.push('NAV0 does not say the rule wins with its numbers: ' + JSON.stringify(nav && nav.contract)); }
if (!guide || !/Not verified in the LAB/.test(guide.text)) { fails.push('the Map guide does not say its score is not verified in the LAB'); }
for (const c of (B && B.cards) || []) {
  if (c.states.length !== 4) { fails.push(c.id + ' does not show four separate states'); }
  if (c.states.some((s) => s.startsWith('live:1'))) { fails.push(c.id + ' claims a live demo without an authorized node: ' + c.states.join(' | ')); }
  if (!/Inference energy\s*NO_DATA/.test(c.text)) { fails.push(c.id + ' gives an inference energy figure nobody measured'); }
}
if (B && B.small.length) { fails.push('Business links under 44 px: ' + B.small.join(', ')); }
// 2b · the editorial finish at 1280×800: tones, sticky index, figures, winner, receipt; then reduced motion
await cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await go('/business/'); await until("document.querySelectorAll('.mc[data-model]').length>=2", 9000);
const at = async (id) => { await ev(`(document.getElementById('${id}').scrollIntoView({block:'start'}),1)`); await wait(900); return ev(`({tone:document.body.dataset.tone||'paper',bg:getComputedStyle(document.body).backgroundColor,current:(document.querySelector('.biz-index a[aria-current="true"]')||{}).hash||null,sticky:getComputedStyle(document.querySelector('.biz-index')).position})`); };
const T0 = await ev(`({tone:document.body.dataset.tone||'paper',bg:getComputedStyle(document.body).backgroundColor})`), T1 = await at('catalog'), T2 = await at('integrate');
out.tones = { T0, T1, T2 };
if (!(T1.tone === 'cyan' && T2.tone === 'ink' && T1.bg !== T0.bg && T2.bg !== T1.bg && T2.current === '#integrate' && T1.sticky === 'sticky')) { fails.push('the background or the index does not follow the section in view: ' + JSON.stringify(out.tones)); }
const D = await ev(`(()=>{const c=document.querySelector('#model-nav0'),f=c.querySelector('.mc-frac'),b=c.querySelector('.mc-copy'),code=c.querySelector('.mc-receipt code'),r=b.getBoundingClientRect();return {mono:getComputedStyle(f).fontFamily,num:getComputedStyle(f).fontVariantNumeric,win:(c.querySelector('.mc-win .mc-who')||{}).textContent,copy:Math.round(r.height),full:code.title,shown:code.textContent,nd:[...c.querySelectorAll('.mc-nd')].map(x=>x.textContent)}})()`);
out.card = D;
if (!D || !/monospace/.test(D.mono) || !/tabular-nums/.test(D.num)) { fails.push('card figures are not monospaced with tabular numbers: ' + JSON.stringify(D)); }
if (!D || D.win !== 'Deterministic rule · wins') { fails.push('the comparison does not name the rule as the winner: ' + JSON.stringify(D && D.win)); }
if (!D || D.copy < 44 || D.full !== nav.contract.receipt || D.shown.length >= 64) { fails.push('the receipt is not a short digest with the whole one on demand and a 44 px copy: ' + JSON.stringify(D)); }
if (!D || !D.nd.some((t) => /^NO_DATA/.test(t))) { fails.push('NO_DATA is not marked apart on the card'); }
// 2c · instruments, at 1280×800 with motion allowed
await go('/business/'); await until("document.querySelectorAll('.mc[data-model]').length>=2", 9000); await wait(400);
const I0 = await ev(`({field:getComputedStyle(document.querySelector('.biz-field')).transform,pending:[...document.querySelectorAll('.mc')].map(c=>c.dataset.printCount+':'+c.classList.contains('mc-pending'))})`);
const hidden = await ev(`[...document.querySelectorAll('.mc')].filter(c=>{const cs=getComputedStyle(c);return cs.clipPath!=='none'||+cs.opacity<1||cs.visibility!=='visible'}).map(c=>c.id)`);
if (hidden.length) { fails.push('a card hides its words or figures while it waits to print: ' + hidden.join(', ')); }
const BM = await ev(`(()=>{const b=[...document.querySelectorAll('#benchmarks details.bench:not(.bench-more)')];return {ids:b.map(d=>d.id),cards:b.map(d=>({date:(d.querySelector('.bench-date')||{}).textContent,q:(d.querySelector('.bench-q')||{}).textContent,fields:[...d.querySelectorAll('.bench-dl dt')].map(t=>t.textContent+'='+(t.nextElementSibling&&t.nextElementSibling.textContent.trim().length>3)),href:(d.querySelector('.bench-dl a')||{}).href})),indexed:!!document.querySelector('.biz-index a[href="#benchmarks"]')}})()`);
out.benchmarks = BM;
const BFIELDS = ['Technique and control=true', 'Sample=true', 'Result=true', 'What it does not show=true', 'Evidence=true'];
if (!BM || BM.ids.join(' ') !== 'bench-nav0 bench-ollama bench-fusion bench-train01 bench-eos' || !BM.indexed || !BM.cards.every((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.date || '') && (c.q || '').length > 20 && JSON.stringify(c.fields) === JSON.stringify(BFIELDS) && /^(https:\/\/github\.com\/piskyRpapalo\/lab\/|http:\/\/127\.0\.0\.1:\d+\/models\/catalog\.json$)/.test(c.href || ''))) { fails.push('the benchmarks are not five whole cards in order (date, question, technique, sample, result, limits, evidence): ' + JSON.stringify(BM)); }
await ev(`(document.querySelector('#bench-ollama summary').focus(),1)`); await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r' }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); await wait(200);
const opened = await ev(`document.getElementById('bench-ollama').open`);
if (!opened) { fails.push('a benchmark card does not open from the keyboard'); }
await ev(`(scrollTo(0,0),1)`); await wait(400);
await ev(`(document.querySelector('#model-nav0 .mc-evidence').scrollIntoView({block:'center'}),1)`); await wait(1300);
const share = (sel) => `[...document.querySelectorAll('${sel} .mc-fill')].map(f=>{const m=getComputedStyle(f).transform.match(/matrix\\(([^,]+)/);return {want:+f.dataset.share,got:m?+m[1]:null}})`;
const I1 = await ev(`({field:getComputedStyle(document.querySelector('.biz-field')).transform,bar:getComputedStyle(document.querySelector('.biz-progress')).transform,past:document.querySelector('.biz-hero').classList.contains('is-past'),print:document.getElementById('model-nav0').dataset.printCount,bars:${share('#model-nav0')},code:(()=>{const c=document.querySelector('#model-nav0 .mc-hash code');return {text:c.textContent,final:c.dataset.final}})()})`);
await ev(`(scrollTo(0,0),1)`); await wait(600); await ev(`(document.getElementById('model-nav0').scrollIntoView({block:'start'}),1)`); await wait(900);
const again = await ev(`({print:document.getElementById('model-nav0').dataset.printCount,cls:document.getElementById('model-nav0').className})`);
await ev(`(document.getElementById('read').scrollIntoView({block:'start'}),1)`); await wait(900);
const lit = await ev(`document.querySelectorAll('.biz-legend dt.is-on').length`);
await ev(`(document.getElementById('telemetry').scrollIntoView({block:'center'}),1)`); await wait(700);
await ev(`(document.getElementById('solar').scrollIntoView({block:'center'}),1)`); await wait(900);
const I2 = await ev(`({glow:+(getComputedStyle(document.getElementById('solar')).getPropertyValue('--glow')||0),tick:document.getElementById('telemetry').classList.contains('is-ticked')})`);
out.instruments = { I0, I1, again, lit, I2 };
if (!(I0.pending.every((p) => p === '0:true') && I1.field !== I0.field && /matrix/.test(I1.bar) && I1.past)) { fails.push('the field, the reading bar or the hero do not answer the scroll: ' + JSON.stringify({ I0, I1 })); }
if (!(I1.print === '1' && again.print === '1' && /mc-printed/.test(again.cls) && !/mc-pending/.test(again.cls))) { fails.push('a card does not print exactly once: ' + JSON.stringify({ I1: I1.print, again })); }
if (!(I1.bars.length === 2 && I1.bars.every((b) => b.got !== null && Math.abs(b.got - b.want) < 0.002) && Math.abs(I1.bars[0].want - 878 / 881) < 1e-5 && I1.bars[1].want === 1)) { fails.push('the evidence bars do not land on the card\'s exact shares: ' + JSON.stringify(I1.bars)); }
if (!(I1.code.text === I1.code.final && /^[0-9a-f]{8}…[0-9a-f]{6}$/.test(I1.code.text) && nav.contract.receipt.startsWith(I1.code.text.slice(0, 8)) && nav.contract.receipt.endsWith(I1.code.text.slice(-6)))) { fails.push('the digest does not settle on the real short hash: ' + JSON.stringify(I1.code)); }
if (lit !== 1 || !(I2.glow > 0) || !I2.tick) { fails.push('the legend, the solar warmth or the telemetry tick did not answer: ' + JSON.stringify({ lit, I2 })); }
// 768: the index is there, nothing scrolls sideways, focus is visible
await cmd('Emulation.setDeviceMetricsOverride', { width: 768, height: 1024, deviceScaleFactor: 1, mobile: false });
await go('/business/'); await wait(600); await ev(`(scrollTo(400, 1200),1)`); await wait(300);
await ev(`(document.querySelector('.biz-nav li:last-child a').focus(),1)`);
await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await wait(150);
const M = await ev(`(()=>{const a=document.activeElement;const cs=getComputedStyle(a);return {x:scrollX,index:getComputedStyle(document.querySelector('.biz-index')).display,sticky:getComputedStyle(document.querySelector('.biz-index')).position,focused:a.textContent.trim().slice(0,30),outline:cs.outlineStyle+' '+cs.outlineWidth,focusVisible:a.matches(':focus-visible')}})()`);
out.w768 = M;
if (!(M.x === 0 && M.index !== 'none' && M.sticky === 'sticky' && M.focusVisible && !/^none/.test(M.outline))) { fails.push('at 768 the index, the width or the focus ring fail: ' + JSON.stringify(M)); }
await cmd('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true });
await go('/business/'); await until("document.querySelectorAll('.mc[data-model]').length>=2", 9000); await ev(`(scrollTo(400, 2600),1)`); await wait(500);
out.w320 = await ev(`({x:scrollX,wide:[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length})`);
if (!out.w320 || out.w320.x !== 0 || out.w320.wide) { fails.push('at 320 something is wider than the screen: ' + JSON.stringify(out.w320)); }
await cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await go('/business/'); await until("document.querySelectorAll('.mc[data-model]').length>=2", 9000);
const R2 = await at('integrate'); const tr = await ev(`getComputedStyle(document.body).transitionDuration`);
await ev(`(document.querySelector('#model-nav0 .mc-evidence').scrollIntoView({block:'center'}),1)`); await wait(300);
const RM = await ev(`({field:getComputedStyle(document.querySelector('.biz-field')).display,bar:getComputedStyle(document.querySelector('.biz-progress')).display,live:document.body.classList.contains('biz-live'),pending:document.querySelectorAll('.mc-pending,[data-bars=rest]').length,bars:${share('#model-nav0')}})`);
out.calmInstruments = RM;
if (!(RM.field === 'none' && RM.bar === 'none' && !RM.live && RM.pending === 0 && RM.bars.every((b) => Math.abs(b.got - b.want) < 0.002))) { fails.push('with reduced motion an instrument still moves or holds content back: ' + JSON.stringify(RM)); }
out.calm = { R2, tr };
if (!(R2.tone === 'paper' && /^0s/.test(tr) && R2.current === '#integrate')) { fails.push('with reduced motion the background does not stay paper and still: ' + JSON.stringify(out.calm)); }
await cmd('Emulation.setEmulatedMedia', { features: [] });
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
