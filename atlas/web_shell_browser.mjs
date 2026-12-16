// web_shell_browser.mjs · SOLAR-D2-WEB-SHELL-01 (Sovereign via Dots, 2026-12-16): the PreceptorOS mark top left on the
// cover, Business and OpenWorld, and the blue crab with volume behind an explicit press. Laws, at 320×640, 390×844 and
// 1280×800:
//   · each page has one link home (href "/") named «PreceptorOS», at least 44×44 px, inside the screen, reachable by Tab,
//     with the flat crab (the app icon, icon-192.png: one face for every icon, 2026-11-14); keyboard focus looks exactly like hover (same outline and background);
//   · on the map the mark never covers a button of the top bar, and Places still lists the three nodes;
//   · the crab with volume is not fetched before the press; Enter on «Volume» brings it (layers by depth), the pointer
//     moves them, Enter again brings the flat crab back; with reduced motion the button is hidden and the crab stays flat;
//   · initial load (gzip bytes of everything fetched before any input): at most 3 KB over #1118 on the cover and
//     Business, 2 KB on OpenWorld (measured: +2,763, +2,757, +1,448); every asset ≤ 25 MiB; no request leaves the origin; the two doors still lead to
//     /business/ and /community/.
// SABOTAJE=foco_mudo drops focus from the hover look; volumen_temprano fetches the volume crab on load; logo_ancho lays
// the mark over the bar; sin_calma moves the crab under reduced motion. Each RED.
import { createServer } from 'node:http'; import { gzipSync } from 'node:zlib';
import { statSync } from 'node:fs';
import { readFileSync } from 'node:fs'; import { resolve, extname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { launchChrome } from './chrome_launch.mjs';
const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SAB = process.env.SABOTAJE || '';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webm': 'video/webm' };
const server = createServer((req, res) => {
  try {
    let n = new URL(req.url, 'http://l').pathname; if (n.endsWith('/')) { n += 'index.html'; }
    if (n === '/sw.js' || n.startsWith('/api/')) { res.writeHead(404); res.end(); return; }
    let file = n, body = readFileSync(resolve(PUBLIC, '.' + file));
    if (SAB === 'foco_mudo' && n === '/assets/brand.css') { body = Buffer.from(String(body).replace('.ps-brand-home:hover,.ps-brand-home:focus-visible,.ps-volume:hover,.ps-volume:focus-visible{', '.ps-brand-home:hover,.ps-volume:hover{')); }
    if (SAB === 'volumen_temprano' && n === '/assets/brand.js') { body = Buffer.from(String(body).replace("  root.AtlasBrand = {", "  root.fetch('/assets/crab-volume.svg');\n  root.AtlasBrand = {")); }
    if (SAB === 'logo_ancho' && n === '/assets/brand.css') { body = Buffer.from(String(body).replace('.ps-brand--map{position:fixed;z-index:40;left:10px;top:70px;', '.ps-brand--map{position:fixed;z-index:40;left:10px;top:14px;')); }
    if (SAB === 'sin_calma' && n === '/assets/brand.js') { body = Buffer.from(String(body).replace('function calm() { return !!(mq && mq.matches); }', 'function calm() { return false; }')); }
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

// gzip B of everything fetched before any input on #1118 (7cbcbb5) at 390×844, measured by this law with MEASURE=1,
// plus the allowance this unit asked for: brand.css and, on the cover and Business, brand.js.
const BUDGET = { '/': 39048 + 3072, '/business/': 44920 + 3072, '/openworld/': 598593 + 2048 };
const gz = (p) => { const f = resolve(PUBLIC, '.' + (p.endsWith('/') ? p + 'index.html' : p)); try { return gzipSync(readFileSync(f), { level: 9 }).length; } catch { return 0; } };
const raw = (p) => { const f = resolve(PUBLIC, '.' + (p.endsWith('/') ? p + 'index.html' : p)); try { return statSync(f).size; } catch { return 0; } };
const key = async (k, shift) => { const c = { Enter: 13, Tab: 9 }[k]; await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: c, modifiers: shift ? 8 : 0, text: k === 'Enter' ? '\r' : undefined }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: c, modifiers: shift ? 8 : 0 }); await wait(80); };
const size = (W, H) => cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
const rm = (on) => cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] });
const LOOK = `(s=>{const c=getComputedStyle(s);return c.outlineColor+'|'+c.outlineStyle+'|'+c.outlineWidth+'|'+c.backgroundColor})`;

for (const [W, H] of [[320, 640], [390, 844], [1280, 800]]) {
  await size(W, H); await rm(false);
  for (const page of ['/', '/business/', '/openworld/']) {
    requests.length = 0;
    await go(page); if (page === '/openworld/') { await until(`!!(window.AtlasMapPainter&&AtlasMapPainter.view&&AtlasMapPainter.view())`, 20000); await wait(1200); }
    const tag = W + ' ' + page + ': ';
    // initial load: before any input
    const loaded = [page].concat(requests.filter((u) => u.startsWith(ORIGIN)).map((u) => new URL(u).pathname));
    const bytes = [...new Set(loaded)].reduce((s, p) => s + gz(p), 0), big = loaded.filter((p) => raw(p) > 25 * 1024 * 1024);
    if (W === 390) { out['load ' + page] = bytes; if (!process.env.MEASURE && bytes > BUDGET[page]) { fails.push(tag + 'initial load ' + bytes + ' B gzip is over its budget ' + BUDGET[page]); } }
    if (big.length) { fails.push(tag + 'assets over 25 MiB: ' + big.join(', ')); }
    if (loaded.some((p) => /crab-volume/.test(p))) { fails.push(tag + 'the crab with volume was fetched before anyone asked'); }
    if (process.env.MEASURE) { continue; }
    const m = await ev(`(()=>{const a=[...document.querySelectorAll('a.ps-brand-home')];if(a.length!==1)return {n:a.length};const r=a[0].getBoundingClientRect(),img=a[0].querySelector('img');return {n:1,href:a[0].getAttribute('href'),name:a[0].getAttribute('aria-label')||a[0].textContent,w:r.width,h:r.height,l:r.left,r:r.right,t:r.top,img:img&&new URL(img.src).pathname,alt:img&&img.getAttribute('alt'),sx:document.documentElement.scrollWidth<=innerWidth+1,vol:!!document.querySelector('.ps-volume')}})()`);
    if (!m || m.n !== 1 || m.href !== '/' || !/PreceptorOS/.test(m.name) || m.w < 44 || m.h < 44 || m.l < 0 || m.r > W || m.t < 0 || m.img !== '/assets/icon-192.png' || m.alt !== '') { fails.push(tag + 'the home mark is not one 44 px link named PreceptorOS with the flat crab, inside the screen: ' + JSON.stringify(m)); continue; }
    if (page !== '/openworld/' && !m.sx) { fails.push(tag + 'the page scrolls sideways'); }
    // keyboard: Tab reaches the mark; focus looks like hover
    await ev(`(document.activeElement&&document.activeElement.blur(),window.focus(),1)`);
    let hit = false; for (let i = 0; i < 6 && !hit; i++) { await key('Tab'); hit = await ev(`document.activeElement&&document.activeElement.classList.contains('ps-brand-home')`); }
    if (!hit) { fails.push(tag + 'Tab does not reach the home mark within six presses'); continue; }
    await wait(450); const focusLook = await ev(`(${LOOK})(document.activeElement)`), fv = await ev(`document.activeElement.matches(':focus-visible')`);
    await ev(`(document.activeElement.blur(),1)`);
    const c = await ev(`(()=>{const r=document.querySelector('.ps-brand-home').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
    await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0], y: c[1] }); await wait(450);
    const hoverLook = await ev(`(${LOOK})(document.querySelector('.ps-brand-home'))`);
    await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: H - 2 }); await wait(450);
    const restLook = await ev(`(${LOOK})(document.querySelector('.ps-brand-home'))`);
    await wait(0); const focusLook2 = focusLook;
    if (!fv || focusLook2 !== hoverLook || hoverLook === restLook) { fails.push(tag + 'keyboard focus does not look like hover: ' + JSON.stringify({ fv, focusLook, hoverLook, restLook })); }
    if (page === '/openworld/') {
      const clash = await ev(`(()=>{const a=document.querySelector('.ps-brand-home').getBoundingClientRect();return [...document.querySelectorAll('#map-communication button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&!(r.right<=a.left||r.left>=a.right||r.bottom<=a.top||r.top>=a.bottom)}).map(b=>b.id)})()`);
      if (clash.length) { fails.push(tag + 'the mark covers buttons of the top bar: ' + clash.join(', ')); }
      await ev(`(document.getElementById('gp-town').click(),1)`);
      if (!await until(`document.querySelectorAll('#building-sheet .bs-node').length===3`, 6000)) { fails.push(tag + 'Places no longer lists the three nodes'); }
    } else {
      const doors = await ev(`[...document.querySelectorAll('a[href="/business/"],a[href="/community/"]')].length`);
      if (page === '/' && doors < 2) { fails.push(tag + 'the two doors are not both on the cover'); }
      // the volume crab: by keyboard, then the pointer, then back
      await ev(`(document.querySelector('.ps-volume').focus(),1)`); await key('Enter');
      const on = await until(`document.querySelector('.ps-volume').getAttribute('aria-pressed')==='true'&&!!document.querySelector('.ps-crab svg [data-depth]')`, 4000);
      await cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0] + 160, y: c[1] + 120 }); await wait(300);
      const moved = await ev(`(()=>{const s=document.querySelector('.ps-crab svg');return s?[s.style.transform,document.querySelector('.ps-crab [data-part=eyes]').style.transform]:null})()`);
      await ev(`(document.querySelector('.ps-volume').focus(),1)`); await key('Enter');
      const off = await ev(`({p:document.querySelector('.ps-volume').getAttribute('aria-pressed'),img:!!document.querySelector('.ps-crab img'),svg:!!document.querySelector('.ps-crab svg')})`);
      out['volume ' + W + page] = { on, moved, off };
      if (!on || !moved || !/rotateY\(\d/.test(moved[0]) || !/translate\(/.test(moved[1]) || off.p !== 'false' || !off.img || off.svg) { fails.push(tag + 'the volume crab does not come by keyboard, follow the pointer and go back: ' + JSON.stringify(out['volume ' + W + page])); }
      // reduced motion: no button, a press does nothing, nothing fetched
      await rm(true); requests.length = 0; await go(page);
      const r = await ev(`(()=>{const b=document.querySelector('.ps-volume');const d=getComputedStyle(b).display;b.click();return {d,p:b.getAttribute('aria-pressed'),svg:!!document.querySelector('.ps-crab svg')}})()`);
      await wait(500);
      if (!r || r.d !== 'none' || r.p !== 'false' || r.svg || requests.some((u) => /crab-volume/.test(u))) { fails.push(tag + 'with reduced motion the crab is not kept flat: ' + JSON.stringify(r)); }
      await rm(false);
    }
  }
}
const foreign = requests.filter((u) => !u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:'));
if (foreign.length) { fails.push('requests left the origin: ' + foreign.slice(0, 5).join(', ')); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
console.log(JSON.stringify({ piece: 'web-shell', sabotage: SAB || null, out }));
ws.close(); chrome.close(); server.close();
if (fails.length) { console.log('RED - ' + fails.join('\nRED - ')); process.exit(1); }
console.log('web_shell_browser: green');
