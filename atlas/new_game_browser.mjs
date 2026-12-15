// new_game_browser.mjs · New game (Sovereign 2026-12-13): the landing chooses one of five crabs and the map wears it.
// Laws: the card shows five crabs drawn from house bands, each a 44 px target, with its three skills, all in battle since
// reef-roles/2 (no «coming» left); choosing one changes the doors' address (?crab=id); entering hands the crab to
// the mounted world (AtlasCrabClass.chosen) and the map's own crab_body.js draws the class's shell colour; the Army
// panel names the crab. SABOTAJE=original serves crab_body.js blind to the class; SABOTAJE=muda serves the landing
// without the hand-over. Both must turn RED.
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
    if (SAB === 'original' && n === '/game/crab_body.js') { body = Buffer.from(String(body).replace(/var CL = !P\.other[^;]*;/, 'var CL = null;')); }
    if (SAB === 'muda' && n === '/assets/new_game.js') { body = Buffer.from(String(body).replace("[start, look].forEach(function (a) { if (a) { a.addEventListener('click', hand); } });", '')); }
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
await cmd('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/community/' });
if (!(await until("document.querySelectorAll('#crab-pick svg').length===5", 20000))) { fails.push('the five crabs were never drawn on the landing'); }
out.card = await ev(`(()=>{const o=[...document.querySelectorAll('#crab-pick .crab-opt')];return {n:o.length,small:o.filter(x=>{const r=x.getBoundingClientRect();return r.width<44||r.height<44}).length}})()`);
if (!out.card || out.card.n !== 5 || out.card.small) { fails.push('the card does not offer five crabs of 44 px: ' + JSON.stringify(out.card)); }
await ev(`(()=>{const r=document.querySelector('#crab-pick input[value="ironclaw"]');r.click();return 1})()`); await wait(300);
out.chosen = await ev(`({href:document.getElementById('start').getAttribute('href'),about:document.getElementById('crab-about').textContent})`);
if (!out.chosen || out.chosen.href !== '/openworld/?crab=ironclaw') { fails.push('choosing Ironclaw does not change the doors: ' + JSON.stringify(out.chosen)); }
if (!out.chosen || !/Ironclaw/.test(out.chosen.about) || !/Pincer snap/.test(out.chosen.about) || !/Battle cry/.test(out.chosen.about) || /coming/.test(out.chosen.about)) { fails.push('the skills or their honest status are missing: ' + JSON.stringify(out.chosen)); }
if (!(await until("!!document.getElementById('landing-world').contentWindow.AtlasWelcome", 20000))) { fails.push('the mounted world never loaded'); }
await ev(`(document.getElementById('look-around').click(),1)`);
const F = "document.getElementById('landing-world').contentWindow";
if (!(await until(`(${F}.AtlasCrabClass&&${F}.AtlasCrabClass.chosen()||{}).id==='ironclaw'`, 9000))) { fails.push('the world did not receive the chosen crab'); }
await until(`!!(${F}.AtlasCrabBody&&${F}.AtlasMapPainter&&${F}.AtlasMapPainter.view())`, 15000);
// the map's own body painter draws your crab (signed, not the look-around ghost) on a fresh canvas: count pixels of the
// class colour against the original crab's
out.paint = await ev(`(()=>{try{const w=${F},C=w.AtlasCrabClass,v=w.AtlasMapPainter.view();if(!w.AtlasCrabBody||!v||!C||!C.chosen())return null;
  const col=(id)=>C.colour(id,v.H.T,w.AtlasComicAccents&&w.AtlasComicAccents.ACCENTS);
  const count=(rgb)=>{const c=w.document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');
    w.AtlasCrabBody.draw(g,80,95,4,w.AtlasCrabBody.pose(0,1,1),v.H,0,(g,x,y,rx,ry,r,a0,a1)=>g.ellipse(x,y,rx,ry,r||0,a0||0,a1===undefined?2*Math.PI:a1));const d=g.getImageData(0,0,160,160).data;let n=0;
    for(let i=0;i<d.length;i+=4){if(d[i+3]>200&&Math.abs(d[i]-rgb[0])+Math.abs(d[i+1]-rgb[1])+Math.abs(d[i+2]-rgb[2])<18)n++}return n};
  const gh=w.AtlasVisitorGhost;w.AtlasVisitorGhost=false;const r={ironclaw:count(col('ironclaw')),lantern:count(col('lantern'))};w.AtlasVisitorGhost=gh;return r}catch(e){return {err:String(e.stack||e).slice(0,300)}}})()`);
if (!out.paint || typeof out.paint.ironclaw !== 'number' || out.paint.ironclaw < 300 || out.paint.lantern > out.paint.ironclaw / 4) { fails.push('the map does not draw your crab in its class colour: ' + JSON.stringify(out.paint)); }
out.army = await ev(`(()=>{const p=${F}.document.getElementById('crab-class-line');return p?p.textContent:null})()`);
if (out.army !== null && !/Ironclaw/.test(out.army)) { fails.push('the Army panel names another crab: ' + out.army); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'new-game', sabotage: SAB || null, viewport: [W, H], out }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'new_game_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('new_game_browser: green');
setTimeout(() => process.exit(0), 100);
