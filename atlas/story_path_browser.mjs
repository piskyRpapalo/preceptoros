// story_path_browser.mjs · the story path on the real map (Sovereign 2026-12-13: «tutorial continuo… modo historia»).
// Laws, at 390 px and with Ironclaw chosen in the address:
//   · a skipped first adventure keeps the story hidden; a finished one opens «Story · The Silent Tide · 1 of 7»
//     naming Ironclaw, Spear head and Battle cry, with the Army control outlined;
//   · opening Army (where your crab is named) moves the story to «conquer» by itself;
//   · a win, a collection and the seals move it through collect, note, lab (3 notes) and song (5) to free; OK ends it;
//   · the card's buttons are 44 px and it hides while a panel speaks.
// The win, the collection and the seals are fixtures written through the game's own state (a won mark, the act yield's
// count, AtlasGuardianChallenges.seal): the fights themselves are other gates' laws. SABOTAJE=muda serves a story deaf
// to the Army panel: it must turn RED.
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { resolve, extname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { launchChrome } from './chrome_launch.mjs';
const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SAB = process.env.SABOTAJE || '';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  try {
    let n = new URL(req.url, 'http://l').pathname; if (n.endsWith('/')) { n += 'index.html'; }
    if (n === '/sw.js' || n.startsWith('/api/')) { res.writeHead(404); res.end(); return; }
    const f = resolve(PUBLIC, '.' + n); let body = readFileSync(f);
    if (SAB === 'muda' && n === '/game/story_path.js') { body = Buffer.from(String(body).replace("var seen = doc.getElementById('crab-class-line'); if (seen && seen.getClientRects().length) { army = true; }", '')); }
    res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const chrome = launchChrome(0); let targets = null;
for (let i = 0; i < 70 && !targets; i++) { await wait(200); try { targets = await (await fetch('http://127.0.0.1:' + await chrome.debugPort() + '/json')).json(); } catch {} }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let seq = 0; const pending = new Map(), errors = [];
ws.addEventListener('message', (e) => { const x = JSON.parse(e.data); if (x.id && pending.has(x.id)) { pending.get(x.id)(x); pending.delete(x.id); } if (x.method === 'Runtime.exceptionThrown') { errors.push((x.params.exceptionDetails.exception?.description || x.params.exceptionDetails.text).slice(0, 200)); } });
const cmd = (m, p = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method: m, params: p })); });
const ev = async (c) => { const v = (await cmd('Runtime.evaluate', { expression: `(async()=>JSON.stringify(await (${c})))()`, returnByValue: true, awaitPromise: true })).result?.result?.value; try { return JSON.parse(v ?? 'null'); } catch { return v; } };
const until = async (c, ms = 9000) => { for (let i = 0; i < ms / 150; i++) { if (await ev(c)) { return true; } await wait(150); } return false; };
const W = +(process.env.W || 390), H = +(process.env.H || 844), fails = [], out = {};
await cmd('Runtime.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
const go = async (tour) => { await cmd('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/openworld/?colony=alone&crab=ironclaw' });
  await until("!!(window.AtlasMapPainter&&AtlasMapPainter.view()&&document.getElementById('visitor-start'))", 20000);
  await ev(`(localStorage.setItem('preceptoros.tour','${tour}'),localStorage.removeItem('preceptoros.story'),1)`);
  await cmd('Page.reload'); await until("!!document.getElementById('visitor-start')", 20000);
  await until("!!(window.AtlasWelcome&&AtlasWelcome.enter)", 15000);
  await ev(`(async()=>{await AtlasWelcome.enter(true,false);localStorage.setItem('preceptoros.tour','${tour}');return 1})()`);
  if (!(await until("document.documentElement.dataset.owPhase==='visit'", 15000))) { fails.push('the visit never started (' + tour + ')'); }
  await ev(`(document.querySelectorAll('dialog[open]').forEach(d=>d.close()),1)`); await until("!!window.AtlasStoryPath", 15000); await ev(`(AtlasStoryPath.draw(),1)`); await wait(600); };
const card = () => ev(`(()=>{const c=document.getElementById('sp');if(!c)return null;const n=document.querySelector('[data-sp-next]');return {hidden:c.hidden,step:c.dataset.step,count:(c.querySelector('.sp-count')||{}).textContent,line:(c.querySelector('.sp-line')||{}).textContent,next:n?(n.id||n.getAttribute('data-cat')||n.className):null,small:[...c.querySelectorAll('button')].filter(b=>!b.hidden&&(b.getBoundingClientRect().height<44||b.getBoundingClientRect().width<44)).length}})()`);
await go('skipped'); out.skipped = await card();
if (!out.skipped || !out.skipped.hidden) { fails.push('a skipped tutorial still shows the story: ' + JSON.stringify(out.skipped)); }
await go('done'); out.crab = await card();
if (process.env.STORY_PNG) { const d = (await cmd('Page.captureScreenshot', { format: 'png' })).result?.data; if (d) { (await import('node:fs')).writeFileSync(process.env.STORY_PNG, Buffer.from(d, 'base64')); } }
if (!out.crab || out.crab.hidden || out.crab.step !== 'crab' || !/1 of 7/.test(out.crab.count) || !/Ironclaw/.test(out.crab.line) || !/Spear head/.test(out.crab.line) || !/Battle cry/.test(out.crab.line)) { fails.push('the story does not open on your crab: ' + JSON.stringify(out.crab)); }
if (out.crab && out.crab.next !== 'Army') { fails.push('the Army control is not the one outlined: ' + JSON.stringify(out.crab)); }
if (out.crab && out.crab.small) { fails.push('a story button is under 44 px'); }
await ev(`(document.querySelector('.cats [data-cat=Army]').click(),1)`); await wait(2500);
out.armyOpen = await ev(`(()=>{const p=document.getElementById('crab-class-line'),b=document.getElementById('visitor-play');const ch=[];for(let e=p;e&&e!==document.body;e=e.parentElement){ch.push(e.tagName+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:'')+':'+getComputedStyle(e).display+(e.hidden?':H':''))}return {chain:ch.slice(0,6).join(' < '),line:!!p,rects:p?p.getClientRects().length:-1,box:b?b.getClientRects().length:-1,hidden:b?b.hidden:null,phase:document.documentElement.dataset.owPhase,step:document.getElementById('sp').dataset.step}})()`);
out.army = await ev(`(()=>{const p=document.getElementById('crab-class-line');return p?p.textContent:null})()`);
await ev(`(document.querySelector('.cats [data-cat=Army]').click(),1)`); await wait(900);
out.conquer = await card();
if (!out.conquer || out.conquer.step !== 'conquer') { fails.push('reading your crab in Army does not move the story on: ' + JSON.stringify({ army: out.army, card: out.conquer })); }
// fixtures through the game's own state: a won mark, a collection, the seals
await ev(`(()=>{const l=AtlasMapPainter.view().world.markList.filter(m=>m.fog);l[0].won=true;return 1})()`); await wait(2300);
out.collect = (await card() || {}).step;
await ev(`(AtlasActYield.collected=()=>1,1)`); await wait(2300); out.note = (await card() || {}).step;
const seal = async (k) => ev(`(()=>{const G=AtlasGuardianChallenges,l=AtlasMapPainter.view().world.markList.filter(m=>m.fog);const m=l[${k}];G.seal('b:'+m.id+':'+m.q+','+m.r);return G.count()})()`);
for (let k = 1; k <= 1; k++) { await seal(k); } await wait(2300); out.lab = await card();
for (let k = 2; k <= 3; k++) { await seal(k); } await wait(2300); out.song = await card();
for (let k = 4; k <= 5; k++) { await seal(k); } await wait(2300); out.free = await card();
if (out.collect !== 'collect' || out.note !== 'note' || (out.lab || {}).step !== 'lab' || (out.song || {}).step !== 'song' || (out.free || {}).step !== 'free') { fails.push('the story does not follow the visit: ' + JSON.stringify({ collect: out.collect, note: out.note, lab: out.lab, song: out.song, free: out.free })); }
if (out.lab && !/1 of 5 notes/.test(out.lab.line)) { fails.push('the lab chapter miscounts: ' + out.lab.line); }
await ev(`(document.getElementById('sp-ok').click(),1)`); await wait(400);
out.end = await ev(`({hidden:document.getElementById('sp').hidden,kept:localStorage.getItem('preceptoros.story')})`);
if (!out.end || !out.end.hidden || out.end.kept !== 'done') { fails.push('the end of chapter one does not close the story: ' + JSON.stringify(out.end)); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'story-path', sabotage: SAB || null, out }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'story_path_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('story_path_browser: green');
setTimeout(() => process.exit(0), 100);
