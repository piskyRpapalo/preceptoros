// reef_halls_browser.mjs · Reef halls (Sovereign 2026-12-13: «más edificios, como el grande de la foto; con el perfil del
// juego»). On the real map (colony alone, a visit started) every town landmark kind the plan holds is drawn by
// map_chunks.building through reef_halls.js: measured as the painted height of each one on a fresh canvas, against the
// plain prism it replaced (nine distinct shapes, on average far more built than the plain prisms they replace). A
// photograph of the town with every building opened is written for the eye (REEF_HALLS_PNG, default /tmp).
// At every zoom the map can show a building, Babel is its hall and grows with the zoom; below it the far dot stays.
// SABOTAJE=prisma serves reef_halls.js that never installs itself over map_chunks: it must turn RED.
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
    if (SAB === 'prisma' && n === '/game/reef_halls.js') { body = Buffer.from(String(body).replace('if (!install())', 'if (false)')); }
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
const W = +(process.env.W || 1280), H = +(process.env.H || 800), fails = [], out = {};
await cmd('Runtime.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
await cmd('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/openworld/?colony=alone' });
if (!(await until("!!(window.AtlasMapPainter&&AtlasMapPainter.view()&&AtlasMapChunks&&document.getElementById('visitor-start'))", 20000))) { fails.push('the map never mounted'); }
await ev(`(document.getElementById('visitor-start').click(),1)`);
await until("!!(window.AtlasReefHalls&&AtlasMapChunks.reefHalls)", 15000);
// each kind on a fresh canvas, through the map's own building(): rows of painted pixels above the cell's top
out.kinds = await ev(`(()=>{const V=AtlasMapPainter.view(),Hh=V.H,LM=AtlasMapChunks,step=40,corner=[];for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;corner.push([step*Math.cos(a),step*Math.sin(a)*0.6])}
  const r={};LM.KINDS.forEach(k=>{if(!k[0])return;const c=document.createElement('canvas');c.width=200;c.height=220;const g=c.getContext('2d');
    LM.building(g,{id:k[0],roof:k[1],tone:k[2],town:false},100,170,{k:1,corner,lit:1},Hh);const d=g.getImageData(0,0,200,220).data;let top=220,n=0;
    for(let y=0;y<220;y++)for(let x=0;x<200;x++){if(d[(y*200+x)*4+3]>40){n++;if(y<top)top=y}}r[k[0]]={tall:170-top,px:n}});return r})()`);
const kinds = Object.keys(out.kinds || {});
if (kinds.length < 9) { fails.push('the plan holds ' + kinds.length + ' landmark kinds, not nine: ' + JSON.stringify(out.kinds)); }
// the plain prisms were one shape with a roof on top (about 1,350 px each, several identical); the halls are nine shapes:
// every kind its own (height, painted area), and on average far more built than a prism
const sig = new Set(Object.values(out.kinds || {}).map((k) => k.tall + 'x' + k.px)), mean = Object.values(out.kinds || {}).reduce((a, k) => a + k.px, 0) / Math.max(1, kinds.length);
if (sig.size < kinds.length) { fails.push('two landmark kinds share one shape (the plain prism?): ' + JSON.stringify(out.kinds)); }
if (mean < 2000) { fails.push('the landmarks are no bigger than the plain prisms (mean ' + Math.round(mean) + ' px): ' + JSON.stringify(out.kinds)); }
// every zoom: through the map's own building(), the Babel hall is drawn at each scale the map can show a building
// (k · 48 > 12 px), grows with the zoom, and gives way to the far dot below it (2026-12-14)
out.zoom = await ev(`(()=>{const V=AtlasMapPainter.view(),Hh=V.H,LM=AtlasMapChunks;return [0.2,0.3,0.5,0.75,1,1.5,2].map(k=>{const step=40*k,corner=[];for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;corner.push([step*Math.cos(a),step*Math.sin(a)*0.6])}
  const c=document.createElement('canvas');c.width=c.height=400;const g=c.getContext('2d');LM.building(g,{id:'tower',roof:'spire',tone:'cyan',town:false},200,330,{k,corner,lit:1},Hh);
  const d=g.getImageData(0,0,400,400).data;let n=0,top=400;for(let y=0;y<400;y++)for(let x=0;x<400;x++){if(d[(y*400+x)*4+3]>40){n++;if(y<top)top=y}}return {k,px:n,tall:330-top}})})()`);
const z = out.zoom || [], shown = z.filter((r) => r.k * 48 > 12);
if (z.length !== 7) { fails.push('the zoom measure did not run: ' + JSON.stringify(z)); }
else {
  if (!shown.every((r, i) => i === 0 || r.px > shown[i - 1].px)) { fails.push('the hall does not grow with the zoom: ' + JSON.stringify(z)); }
  if (!shown.every((r) => r.tall >= 2.2 * 40 * r.k)) { fails.push('a zoom shows the plain prism, not Babel (shorter than 2.2 hex steps): ' + JSON.stringify(z)); }
  const far = z.filter((r) => r.k * 48 <= 12); if (!far.every((r) => r.tall < 20)) { fails.push('below the building zoom the far dot should stay: ' + JSON.stringify(far)); }
}
// the photograph: every town building opened, the camera on the town
await ev(`(()=>{try{AtlasWelcome&&AtlasWelcome.look&&AtlasWelcome.look()}catch(e){}document.querySelectorAll('dialog[open]').forEach(d=>d.close());return 1})()`); await wait(800);
await ev(`(()=>{const C=AtlasOwCalm;if(C){C.locked=()=>false;}const V=AtlasMapPainter.view();(V.world.markList||[]).forEach(m=>{m.fog=false});AtlasMapPainter.resetCache&&AtlasMapPainter.resetCache();const ow=window.AtlasOpenworldView&&AtlasOpenworldView();ow&&ow.redraw&&ow.redraw();return 1})()`);
await wait(1500);
const shot = (await cmd('Page.captureScreenshot', { format: 'png' })).result?.data;
if (shot) { const { writeFileSync } = await import('node:fs'); writeFileSync(process.env.REEF_HALLS_PNG || '/tmp/reef_halls_map.png', Buffer.from(shot, 'base64')); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'reef-halls', sabotage: SAB || null, out }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'reef_halls_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('reef_halls_browser: green');
setTimeout(() => process.exit(0), 100);
