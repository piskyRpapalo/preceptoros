// sea_story_browser.mjs · an AI player reads its crab, its story and the tutorial's pointer through window.AtlasSea
// only (sea/2, 2026-12-14: «una ai pueda jugar realmente en la web»). Laws, at 390 px with Tidecaller in the address:
//   · look().crab names Tidecaller, the Singer, its three skills (all IMPLEMENTED) and its formation;
//   · after a finished first adventure, look().story is chapter «crab» and look().next names the control the story
//     outlines (cat-Army); pressing that id through AtlasSea moves look().story to «conquer»;
//   · Settings › Access is playable as choices: press(set-access-calm) shows the row pressed and look().access.motion true.
// SABOTAJE=ciega serves a sea agent that does not tell the crab, the story or the pointer: RED.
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
    if (SAB === 'ciega' && n === '/game/sea_agent.js') { body = Buffer.from(String(body).replace('crab: crab(), story: story(), next: next(),', '')); }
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
await cmd('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/openworld/?colony=alone&crab=tidecaller' });
await until("!!(window.AtlasSea&&window.AtlasWelcome&&AtlasWelcome.enter)", 20000);
await ev(`(localStorage.removeItem('preceptoros.access'),localStorage.removeItem('preceptoros.story'),1)`);
await ev(`(async()=>{await AtlasWelcome.enter(true,false);localStorage.setItem('preceptoros.tour','done');return 1})()`);
await until("document.documentElement.dataset.owPhase==='visit'&&!!window.AtlasStoryPath", 20000);
await ev(`(document.querySelectorAll('dialog[open]').forEach(d=>d.close()),AtlasStoryPath.draw(),1)`); await wait(800);
const look = () => ev('AtlasSea.look()');
let L = await look(); out.crab = L && L.crab; out.story = L && L.story; out.next = L && L.next; out.v = L && L.v;
if (!(L && L.v === 'preceptoros.sea/2')) { fails.push('the sea is not sea/2: ' + (L && L.v)); }
if (!(out.crab && out.crab.id === 'tidecaller' && out.crab.role === 'singer' && out.crab.skills.length === 3 && out.crab.skills.every((k) => k.status === 'IMPLEMENTED') && out.crab.skills.some((k) => k.name === 'Rooted song'))) { fails.push('the AI player cannot read its crab: ' + JSON.stringify(out.crab)); }
if (!(out.story && out.story.chapter === 'crab' && /Tidecaller/.test(out.story.line || ''))) { fails.push('the AI player cannot read the story: ' + JSON.stringify(out.story)); }
if (out.next !== 'cat-Army') { fails.push('the AI player is not told which control the story points to: ' + JSON.stringify(out.next)); }
// the player presses what it was told, through the sea only
const pr = await ev(`AtlasSea.press(${JSON.stringify(out.next || 'cat-Army')})`); await wait(1500);
await ev(`AtlasSea.press('cat-Army')`); await wait(1200);
L = await look(); out.after = L && L.story;
if (!(out.after && out.after.chapter === 'conquer')) { fails.push('reading Army through the sea does not move the story on: ' + JSON.stringify({ press: pr && pr.error, story: out.after })); }
// access as choices
await ev(`AtlasSea.press('gp-letters')`); await wait(700);
L = await ev(`AtlasSea.press('set-access-calm')`); await wait(500); L = await look();
const row = (L.choices || []).find((c) => c.id === 'set-access-calm'); out.access = { row, state: L.access };
if (!(row && row.pressed === true && L.access && L.access.motion === true)) { fails.push('Settings › Access is not playable through the sea: ' + JSON.stringify(out.access)); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'sea-story', sabotage: SAB || null, out }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'sea_story_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('sea_story_browser: green');
setTimeout(() => process.exit(0), 100);
