// loratelier_browser.mjs · LORAPP-ICM-WEB-1216: the same public LoRAtelier register discovered from Business (inside
// «PreceptorOS Help») and from OpenWorld (the Workshop), from one file, with one gate (assets/loratelier.js). Laws:
//   · nothing of the register is read until a person asks; nothing heavy; nothing leaves the origin;
//   · Business, 320/390/1280 and a 640 px window (a 1280 px screen at 200 % zoom): «What is LoRAtelier?» in Help lists
//     two records, both «past record» with the reason in words, with no run control inside; Escape closes Help and
//     the focus goes back to the exact control that opened it; no sideways scroll;
//   · OpenWorld, 390/1280: the Workshop's «Read the LoRAtelier register» (≥ 44 px) opens a region named «LoRAtelier
//     register» in the accessibility tree, with the same two records in the same words as Business (parity); Escape
//     closes it and the focus goes back to that button;
//   · reduced motion: Help appears without moving.
// SABOTAJE=registro_actual shows an unverifiable record as current; paridad_rota changes OpenWorld's words;
// foco_suelto drops the focus on Escape; carga_temprana reads the register at load. Each RED.
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { resolve, extname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { launchChrome } from './chrome_launch.mjs';
const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SAB = process.env.SABOTAJE || '';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webm': 'video/webm' };
const server = createServer((req, res) => {
  try {
    let n = new URL(req.url, 'http://l').pathname; if (n.endsWith('/')) { n += 'index.html'; }
    if (n === '/sw.js' || n.startsWith('/api/')) { res.writeHead(404); res.end(); return; }
    let file = n, body = readFileSync(resolve(PUBLIC, '.' + file));
    if (SAB === 'registro_actual' && n === '/assets/loratelier.js') { body = Buffer.from(String(body).replace("else if (a.state === 'APPROVED' && a.revision === e.revision) { current = true; }", "else if (a.state === 'APPROVED' || a.state === 'NOT_VERIFIABLE') { current = true; }")); }
    if (SAB === 'paridad_rota' && n === '/game/node_places.js') { body = Buffer.from(String(body).replace("reg.appendChild(root.AtlasLoRAtelier.render(doc, pr));", "pr.entries.forEach(function (e) { e.evidence = 'improved'; }); reg.appendChild(root.AtlasLoRAtelier.render(doc, pr));")); }
    if (SAB === 'foco_suelto' && n === '/game/node_places.js') { body = Buffer.from(String(body).replace("function shut() { reg.hidden = true; b.setAttribute('aria-expanded', 'false'); b.focus(); }", "function shut() { reg.hidden = true; b.setAttribute('aria-expanded', 'false'); }")); }
    if (SAB === 'carga_temprana' && n === '/assets/help.js') { body = Buffer.from(String(body).replace("  root.AtlasHelp = {", "  root.fetch('/models/loratelier.json');\n  root.AtlasHelp = {")); }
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



const HEAVY = /\/models\/web-node\/(?!manifest\.json)|\/vendor\/wllama\/|\.gguf|web_node_brain\.js/;
const REG = /loratelier\.(json|js)/;
const key = async (k) => { const c = { Enter: 13, Tab: 9, Escape: 27 }[k]; await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: c, text: k === 'Enter' ? '\r' : undefined }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: c }); await wait(150); };
const size = (W, H) => cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
const rm = (on) => cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] });
const axOf = async (expr) => { const o = (await cmd('Runtime.evaluate', { expression: expr })).result.result.objectId; const n = (await cmd('DOM.describeNode', { objectId: o })).result.node.backendNodeId; const t = await cmd('Accessibility.getPartialAXTree', { backendNodeId: n, fetchRelatives: false }); const a = t.result.nodes[0]; return { role: a.role && a.role.value, name: a.name && a.name.value }; };
await cmd('Accessibility.enable');
let bizLines = null;
for (const [W, H] of [[320, 640], [390, 844], [1280, 800], [640, 400]]) {
  await size(W, H); await rm(false); requests.length = 0;
  await go('/business/'); await wait(400);
  const tag = 'Business ' + W + ': ';
  if (requests.some((u) => REG.test(u))) { fails.push(tag + 'the register was read before anyone asked'); }
  await ev(`(document.getElementById('ph-open').focus(),1)`); await key('Enter'); await wait(200);
  await ev(`(document.querySelector('[data-topic=loratelier]').focus(),1)`); await key('Enter');
  if (!await until(`document.querySelectorAll('#ph .lr-item').length===2`, 6000)) { fails.push(tag + 'Help does not list the register\'s two records'); continue; }
  const b = await ev(`(()=>{const it=[...document.querySelectorAll('#ph .lr-item')];return {shown:it.map(i=>i.dataset.record+':'+i.dataset.shown),lines:it.map(i=>i.querySelector('.lr-line').textContent),runs:document.querySelectorAll('#ph .ph-register button, #ph .ph-register a').length,scroll:document.documentElement.scrollWidth<=innerWidth+1,live:document.querySelector('.ph-live').textContent}})()`);
  out['biz' + W] = b.shown;
  if (JSON.stringify(b.shown) !== '["nav0:HISTORICAL","web-guide:HISTORICAL"]' || b.runs || !b.lines.every((l) => /shown as a past record, because its approval cannot be checked from this page/.test(l))) { fails.push(tag + 'the register is not two past records with their reason and nothing to run: ' + JSON.stringify(b)); }
  if (!b.scroll) { fails.push(tag + 'the page scrolls sideways'); }
  if (!/NAV0, revision/.test(b.live)) { fails.push(tag + 'the register is not announced in words'); }
  bizLines = bizLines || b.lines;
  await key('Escape'); await wait(150);
  const f = await ev(`({open:!document.getElementById('ph').hidden,focus:document.activeElement.id})`);
  if (f.open || f.focus !== 'ph-open') { fails.push(tag + 'Escape does not give the focus back to the launcher: ' + JSON.stringify(f)); }
  if (requests.some((u) => HEAVY.test(u))) { fails.push(tag + 'weights or the engine were fetched'); }
}
await rm(true); await size(390, 844); await go('/business/'); await ev(`(document.getElementById('ph-open').click(),1)`); await wait(100);
if (await ev(`document.getElementById('ph').getAnimations().length`)) { fails.push('with reduced motion Help still animates'); }
await rm(false);
for (const [W, H] of [[390, 844], [1280, 800]]) {
  await size(W, H); requests.length = 0;
  await go('/openworld/'); await until(`!!(window.AtlasMapPainter&&AtlasMapPainter.view&&AtlasMapPainter.view())`, 20000); await wait(1200);
  const tag = 'OpenWorld ' + W + ': ';
  await ev(`(document.getElementById('gp-town').click(),1)`); await until(`!!document.querySelector('#building-sheet .bs-card')`, 6000);
  await ev(`([...document.querySelectorAll('#building-sheet .bs-card')].find(b=>/^Workshop/.test(b.textContent)).click(),1)`);
  if (!await until(`!!document.querySelector('.lr-open')`, 6000)) { fails.push(tag + 'the Workshop has no register button'); continue; }
  if (requests.some((u) => REG.test(u))) { fails.push(tag + 'the register was read before anyone asked'); }
  const sz = await ev(`(()=>{const r=document.querySelector('.lr-open').getBoundingClientRect();return [r.width,r.height]})()`);
  if (sz[0] < 44 || sz[1] < 44) { fails.push(tag + 'the register button is under 44 px: ' + sz); }
  await ev(`(document.querySelector('.lr-open').focus(),1)`); await key('Enter');
  if (!await until(`document.querySelectorAll('#lr-region .lr-item').length===2`, 6000)) { fails.push(tag + 'the register does not open with its two records'); continue; }
  const o = await ev(`({lines:[...document.querySelectorAll('#lr-region .lr-line')].map(x=>x.textContent),exp:document.querySelector('.lr-open').getAttribute('aria-expanded'),st:document.querySelector('.lr-status').textContent,runs:document.querySelectorAll('#lr-region button, #lr-region a').length})`);
  const ax = await axOf(`document.getElementById('lr-region')`);
  out['ow' + W] = { ax, exp: o.exp };
  if (JSON.stringify(o.lines) !== JSON.stringify(bizLines)) { fails.push(tag + 'parity broken: OpenWorld does not say what Business says: ' + JSON.stringify(o.lines)); }
  if (o.exp !== 'true' || o.runs || !/^2 records read/.test(o.st) || ax.role !== 'region' || ax.name !== 'LoRAtelier register') { fails.push(tag + 'the register region is not named, announced or free of run controls: ' + JSON.stringify({ o, ax })); }
  await ev(`(document.getElementById('lr-region').focus(),1)`); const inside = await ev(`document.activeElement.id`); await key('Escape'); await wait(150);
  const e = await ev(`({hidden:document.getElementById('lr-region').hidden,focus:document.activeElement.classList.contains('lr-open'),sheet:!document.getElementById('building-sheet').hidden})`);
  if (inside !== 'lr-region' || !e.hidden || !e.focus || !e.sheet) { fails.push(tag + 'Escape does not close the register and give the focus back to its button: ' + JSON.stringify(e)); }
  if (requests.some((u) => HEAVY.test(u))) { fails.push(tag + 'weights or the engine were fetched'); }
}
const foreign = requests.filter((u) => !u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:'));
if (foreign.length) { fails.push('requests left the origin: ' + foreign.slice(0, 5).join(', ')); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
console.log(JSON.stringify({ piece: 'loratelier', sabotage: SAB || null, out }));
ws.close(); chrome.close(); server.close();
if (fails.length) { console.log('RED - ' + fails.join('\nRED - ')); process.exit(1); }
console.log('loratelier_browser: green');
