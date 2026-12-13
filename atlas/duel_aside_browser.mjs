// duel_aside_browser.mjs · a finished duel steps aside (2026-12-13). Measured on main: after a guardian win, the duel's
// card («Replay again · Return to the map · Record this local conquest») stayed over the bottom of Quest, Tide, Audio,
// Events and Places until Return was pressed. Laws: a duel whose replay has ended closes when the player asks for a panel
// from the top bar or the dock; a duel still playing stays (the player is watching it); the card itself is the real
// crab_stage.js hold(), given a finished and an unfinished duel. SABOTAJE=pegada serves the stage without the rule: red.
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
    if (SAB === 'pegada' && n === '/game/crab_stage.js') { body = Buffer.from(String(body).replace("doc.addEventListener('click', aside, true);", '')); }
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
await cmd('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/openworld/' + (process.env.Q || '?capital-only=1') });
if (!(await until("!!(window.AtlasCrabStage && document.getElementById('tb-quest') && document.getElementById('gp-play'))", 20000))) { fails.push('the stage never loaded'); }
const duel = (ended) => ev(`(()=>{const d=document.createElement('dialog');d.id='t-duel-${ended}';const c=document.createElement('canvas');d.appendChild(c);const b=document.createElement('button');b.textContent=${ended}?'Replay again':'Pause';if(${ended})b.id='visitor-battle-again';d.appendChild(b);const r=document.createElement('button');r.textContent='Return to the map';r.onclick=()=>d.close();d.appendChild(r);return AtlasCrabStage.hold(d)})()`);
const open = (ended) => ev(`(()=>{const d=document.getElementById('t-duel-${ended}');return !!(d&&d.open)})()`);
for (const ended of [true, false]) {
  const held = await duel(ended); await wait(600);
  if (!held || !(await open(ended))) { fails.push(`the ${ended ? 'finished' : 'playing'} duel was not held on the map`); continue; }
  for (const id of ['tb-quest', 'gp-town']) {
    await ev(`(document.getElementById('${id}').click(),1)`); await wait(500);
    const still = await open(ended); out[`${ended ? 'finished' : 'playing'}:${id}`] = still;
    if (ended && still) { fails.push(`a finished duel stays over ${id} after it is asked for`); }
    if (!ended && !still) { fails.push(`a duel still playing closed when ${id} was asked for`); }
    await ev(`(document.getElementById('${id}').click(),1)`); await wait(300);
    if (ended) { break; }
  }
  await ev(`(()=>{const d=document.getElementById('t-duel-${ended}');if(d&&d.open)d.close();return 1})()`); await wait(400);
}
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'duel-aside', sabotage: SAB || null, viewport: [W, H], out }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'duel_aside_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('duel_aside_browser: green');
setTimeout(() => process.exit(0), 100);
