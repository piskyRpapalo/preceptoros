// access_kit_browser.mjs · the access kit, end to end (Sovereign 2026-12-13: AAA accessibility on our bases).
// Laws, at 390 px:
//   · the landing's first screen offers «Accessibility» (XAG 112) as a compact 44–56 px switch beside the sound one;
//     it opens three presets and three options, each a 44 px toggle with aria-pressed, Escape closes it;
//   · the Vision preset turns on Strong contrast and Bigger buttons (every visible button then ≥ 56 px) and the
//     spoken world, and says so in a live line; the Calm preset stops every animation;
//   · the choice crosses to the map: /openworld/ paints with it from the first frame (html data-*), the map's pieces
//     asking «prefers reduced motion?» hear yes, and Settings › Access shows the same rows pressed.
// SABOTAJE=inquieto serves a kit that never answers the motion question: the map's pieces would keep moving: RED.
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
    if (SAB === 'inquieto' && n === '/game/access_kit.js') { body = Buffer.from(String(body).replace('if (state.motion && calmQuery(q))', 'if (false)')); }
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
const base = 'http://127.0.0.1:' + server.address().port;
await cmd('Page.navigate', { url: base + '/community/' }); await until("document.readyState==='complete'&&!!document.getElementById('access-vision')", 20000);
await ev(`(localStorage.removeItem('preceptoros.access'),localStorage.removeItem('preceptoros.audio-only'),1)`);
out.first = await ev(`(()=>{const b=document.getElementById('access-first'),r=b.getBoundingClientRect(),p=document.getElementById('access-panel'),s=document.getElementById('sound-first').getBoundingClientRect();
  b.click();const rows=[...p.querySelectorAll('button')].map(x=>({id:x.id,h:Math.round(x.getBoundingClientRect().height),pressed:x.getAttribute('aria-pressed')}));
  return {w:Math.round(r.width),h:Math.round(r.height),beside:Math.abs(r.top-s.top)<4,expanded:b.getAttribute('aria-expanded'),open:!p.hidden,rows,focus:document.activeElement&&document.activeElement.id}})()`);
const f = out.first || {};
if (!(f.w >= 44 && f.w <= 56 && f.h >= 44 && f.h <= 56 && f.beside)) { fails.push('the landing has no compact Accessibility switch beside the sound one: ' + JSON.stringify(f)); }
if (!(f.open && f.expanded === 'true' && (f.rows || []).length === 6 && f.rows.every((r) => r.h >= 44 && r.pressed === 'false') && f.focus === 'access-vision')) { fails.push('the Accessibility panel does not open on six 44 px toggles: ' + JSON.stringify(f)); }
out.vision = await ev(`(()=>{document.getElementById('access-vision').click();const h=document.documentElement;
  const small=[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden').map(b=>b.getBoundingClientRect()).filter(r=>r.height<55.5).length;
  return {contrast:h.dataset.contrast||null,reach:h.dataset.reach||null,voice:localStorage.getItem('preceptoros.audio-only'),sound:document.getElementById('sound-first').getAttribute('aria-pressed'),line:document.getElementById('access-line').textContent,pressed:document.getElementById('access-vision').getAttribute('aria-pressed'),small}})()`);
const v = out.vision || {};
if (process.env.ACCESS_PNG) { await ev(`(document.getElementById('access-panel').scrollIntoView({block:'center'}),1)`); await wait(300); const d = (await cmd('Page.captureScreenshot', { format: 'png' })).result?.data; if (d) { (await import('node:fs')).writeFileSync(process.env.ACCESS_PNG, Buffer.from(d, 'base64')); } }
if (!(v.contrast === 'strong' && v.reach === 'big' && v.voice === 'on' && v.sound === 'true' && v.pressed === 'true' && /Vision preset · on/.test(v.line) && v.small === 0)) { fails.push('the Vision preset does not turn on contrast, bigger buttons and the voice: ' + JSON.stringify(v)); }
await ev(`(document.getElementById('access-calm').click(),1)`);
out.calm = await ev(`(()=>{const cs=getComputedStyle(document.querySelector('.welcome-card')),s=[...document.querySelectorAll('*')].map(e=>getComputedStyle(e).animationName).filter(n=>n&&n!=='none').length;return {motion:document.documentElement.dataset.motion||null,animated:s,mm:matchMedia('(prefers-reduced-motion: reduce)').matches}})()`);
if (!(out.calm && out.calm.motion === 'calm' && out.calm.animated === 0 && out.calm.mm === true)) { fails.push('the Calm preset leaves something moving: ' + JSON.stringify(out.calm)); }
await ev(`(()=>{const p=document.getElementById('access-panel');p.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return 1})()`);
out.escape = await ev(`({hidden:document.getElementById('access-panel').hidden,focus:document.activeElement&&document.activeElement.id})`);
if (!(out.escape && out.escape.hidden && out.escape.focus === 'access-first')) { fails.push('Escape does not close the panel back to its switch: ' + JSON.stringify(out.escape)); }
// the map: painted with the choice from the first frame, its pieces hear «reduced motion», Settings shows the rows
await cmd('Page.navigate', { url: base + '/openworld/?colony=alone' });
await until("!!document.getElementById('surface')", 20000);
out.map = await ev(`({motion:document.documentElement.dataset.motion||null,contrast:document.documentElement.dataset.contrast||null,reach:document.documentElement.dataset.reach||null,mm:matchMedia('(prefers-reduced-motion: reduce)').matches,first:document.head.querySelector('script')&&document.head.querySelector('script').getAttribute('src')})`);
if (!(out.map && out.map.motion === 'calm' && out.map.contrast === 'strong' && out.map.reach === 'big' && out.map.mm === true && out.map.first === '/game/access_kit.js')) { fails.push('the map does not start with the choice, or its pieces do not hear «reduced motion»: ' + JSON.stringify(out.map)); }
await until("!!document.querySelector('#gamepad [data-name=Settings], #gp-letters')", 20000);
out.settings = await ev(`(async()=>{const g=document.getElementById('gp-letters');if(!g)return null;g.click();await new Promise(r=>setTimeout(r,500));
  const ids=['vision','motor','calm','motion','reach','contrast'];return ids.map(i=>{const b=document.getElementById('set-access-'+i);return b?i+':'+b.getAttribute('aria-pressed'):i+':missing'})})()`);
if (!out.settings || out.settings.join() !== 'vision:true,motor:true,calm:true,motion:true,reach:true,contrast:true') { fails.push('Settings › Access does not show the same choice: ' + JSON.stringify(out.settings)); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'access-kit', sabotage: SAB || null, out }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'access_kit_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('access_kit_browser: green');
setTimeout(() => process.exit(0), 100);
