// help_seal_browser.mjs · SHOWCASE-HELP-1216 (Sovereign via Dots). Laws, at 320×640, 390×844 and 1280×800:
//   · Business: «PreceptorOS Help» is a launcher, bottom right, closed at load; nothing of the test (its scripts, the
//     engine, the weights) is fetched before it is asked for; Enter opens it with focus on its heading; it fits inside
//     the screen (at most 60 % of the height, inside the width) and scrolls inside; its messages say they are written
//     text, not a live model, and nothing claims Queen; «Try a model» shows the one existing test (one #trial, moved,
//     never copied) with its exact download size; Escape closes it and gives focus back to what opened it (the
//     launcher, or the hero's «Try»); Read aloud with only network voices speaks nothing and says why; no microphone is
//     ever asked; the accessibility tree names it a dialog «PreceptorOS Help»; reduced motion: no animation.
//   · OpenWorld: the three nodes in Places carry their Acho seal; the Choir, locked until a conquest, says so and
//     links no node; a node's panel shows its seal, «Listen to its seal» and that the Map guide is a comparative test.
// SABOTAJE=ayuda_abierta opens it at load; foco_perdido drops focus on close; test_duplicado copies the test;
// queen_falsa labels written text as Queen; conquista_inventada opens the Choir's links without a conquest. Each RED.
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
    if (SAB === 'ayuda_abierta' && n === '/assets/help.js') { body = Buffer.from(String(body).replace("box.id = 'ph'; box.hidden = true;", "box.id = 'ph';")); }
    if (SAB === 'foco_perdido' && n === '/assets/help.js') { body = Buffer.from(String(body).replace('back.focus(); opener = null;', 'opener = null;')); }
    if (SAB === 'test_duplicado' && n === '/assets/help.js') { body = Buffer.from(String(body).replace('trySlot.appendChild(trial);', 'trySlot.appendChild(trial.cloneNode(true));')); }
    if (SAB === 'queen_falsa' && n === '/assets/help.js') { body = Buffer.from(String(body).replace("'PreceptorOS · written text'", "'Queen · live'")); }
    if (SAB === 'conquista_inventada' && n === '/game/node_places.js') { body = Buffer.from(String(body).replace('return !(C && C.locked && m) || C.locked(m);', 'return false;')); }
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
const TRIALJS = /node_trials\.js|business_trial\.js|timeline\.js/;
const key = async (k, mods) => { const c = { Enter: 13, Tab: 9, Escape: 27 }[k]; await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: c, modifiers: mods || 0, text: k === 'Enter' ? '\r' : undefined }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: c }); await wait(150); };
const size = (W, H) => cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
const rm = (on) => cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] });
await cmd('Page.enable'); await cmd('Accessibility.enable');
await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try { window.__mic = 0; if (navigator.mediaDevices) { navigator.mediaDevices.getUserMedia = function () { window.__mic++; return Promise.reject(new Error('blocked')); }; } const fake = [{ name: 'Cloud voice', lang: 'en-US', localService: false }]; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => fake, cancel() {}, speak() { window.__spoken = (window.__spoken || 0) + 1; } } }); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; } catch (e) {}` });
for (const [W, H] of [[320, 640], [390, 844], [1280, 800]]) {
  await size(W, H); await rm(false); requests.length = 0;
  await go('/business/'); await wait(400);
  const tag = W + ': ';
  const s0 = await ev(`({open:!document.getElementById('ph').hidden,trials:document.querySelectorAll('#trial').length,inside:!!document.querySelector('#ph #trial'),door:!!document.querySelector('#try .ph-door button'),launch:(()=>{const r=document.getElementById('ph-open').getBoundingClientRect();return [r.right<=innerWidth,r.bottom<=innerHeight,r.width>=44,r.height>=44,r.right>=document.documentElement.clientWidth-24]})()})`);
  if (!s0 || s0.open || s0.trials !== 1 || !s0.inside || !s0.door || s0.launch.some((x) => !x)) { fails.push(tag + 'Help is not a closed launcher bottom right holding the one test: ' + JSON.stringify(s0)); }
  if (requests.some((u) => TRIALJS.test(u) || HEAVY.test(u))) { fails.push(tag + 'the test or the model was fetched before anyone asked: ' + requests.filter((u) => TRIALJS.test(u) || HEAVY.test(u)).join(', ')); }
  await ev(`(document.getElementById('ph-open').focus(),1)`); await key('Enter'); await wait(300);
  const s1 = await ev(`(()=>{const p=document.getElementById('ph'),r=p.getBoundingClientRect(),b=p.querySelector('.ph-body');return {focus:document.activeElement.id,rect:[r.left,r.top,r.right,r.bottom],h:r.height/innerHeight,scroll:getComputedStyle(b).overflowY,who:[...p.querySelectorAll('.ph-who')].map(x=>x.textContent),text:p.innerText}})()`);
  if (!s1 || s1.focus !== 'ph-h' || s1.rect[0] < 0 || s1.rect[1] < 0 || s1.rect[2] > W || s1.rect[3] > H || s1.h > 0.6 || s1.scroll !== 'auto') { fails.push(tag + 'Help does not open by keyboard into a compact, scrolling window inside the screen: ' + JSON.stringify(s1 && { focus: s1.focus, rect: s1.rect, h: s1.h, scroll: s1.scroll })); }
  if (!s1 || !s1.who.length || s1.who.some((w) => w !== 'PreceptorOS · written text') || !/fixed text, not a live model/.test(s1.text) || /Queen ·|Queen is (live|here|connected)/.test(s1.text)) { fails.push(tag + 'Help does not say its text is written, or claims Queen: ' + JSON.stringify(s1 && s1.who)); }
  const ax = await cmd('Accessibility.getPartialAXTree', { backendNodeId: (await cmd('DOM.describeNode', { objectId: (await cmd('Runtime.evaluate', { expression: "document.getElementById('ph')" })).result.result.objectId })).result.node.backendNodeId, fetchRelatives: false });
  const axn = ax.result && ax.result.nodes && ax.result.nodes[0];
  out['ax' + W] = axn && { role: axn.role && axn.role.value, name: axn.name && axn.name.value };
  if (!axn || axn.role.value !== 'dialog' || axn.name.value !== 'PreceptorOS Help') { fails.push(tag + 'the accessibility tree does not name it a dialog «PreceptorOS Help»: ' + JSON.stringify(out['ax' + W])); }
  await ev(`([...document.querySelectorAll('.ph-msg .ph-b')][0].click(),1)`); await wait(200);
  const sp = await ev(`({spoken:window.__spoken||0,live:document.querySelector('.ph-live').textContent,mic:window.__mic})`);
  if (sp.spoken || !/no voice on this device works without the network/.test(sp.live) || sp.mic) { fails.push(tag + 'Read aloud used a network voice, stayed silent without saying why, or asked for a microphone: ' + JSON.stringify(sp)); }
  await ev(`(document.querySelector('[data-topic=try]').focus(),1)`); await key('Enter');
  await until(`!!(document.querySelector('#ph .tr-run')&&document.querySelector('#ph .tr-run').dataset.bytes)`, 8000);
  const s2 = await ev(`({bytes:+document.querySelector('#ph .tr-run').dataset.bytes,trials:document.querySelectorAll('#trial').length,runs:document.querySelectorAll('.tr-run').length,visible:document.querySelector('#ph .tr-run').getBoundingClientRect().width>0})`);
  const man = JSON.parse(readFileSync(resolve(PUBLIC, 'models/web-node/manifest.json'))), BYTES = man.runtime.concat(man.chunks).reduce((a, e) => a + e.bytes, 0);
  if (!s2 || s2.bytes !== BYTES || s2.trials !== 1 || s2.runs !== 1 || !s2.visible) { fails.push(tag + '«Try a model» does not show the one existing test with its exact size: ' + JSON.stringify(s2)); }
  if (requests.some((u) => HEAVY.test(u))) { fails.push(tag + 'weights or the engine fetched before the test\'s own consent'); }
  await key('Escape'); await wait(200);
  const s3 = await ev(`({open:!document.getElementById('ph').hidden,focus:document.activeElement.id,exp:document.getElementById('ph-open').getAttribute('aria-expanded')})`);
  if (!s3 || s3.open || s3.focus !== 'ph-open' || s3.exp !== 'false') { fails.push(tag + 'Escape does not close Help and give focus back to the launcher: ' + JSON.stringify(s3)); }
  // the hero's «Try» opens Help at the test and gets the focus back
  await ev(`(scrollTo(0,0),document.querySelector('.biz-hero .biz-primary').focus(),1)`); await key('Enter'); await wait(300);
  const s4 = await ev(`({open:!document.getElementById('ph').hidden,tryShown:!document.querySelector('.ph-try').hidden})`);
  await key('Escape'); await wait(200);
  const back = await ev(`document.activeElement===document.querySelector('.biz-hero .biz-primary')`);
  if (!s4.open || !s4.tryShown || !back) { fails.push(tag + 'the hero\'s Try does not open Help at the test and get focus back: ' + JSON.stringify([s4, back])); }
  await rm(true); await go('/business/'); await ev(`(document.getElementById('ph-open').click(),1)`); await wait(100);
  const anim = await ev(`document.getElementById('ph').getAnimations().length`);
  if (anim) { fails.push(tag + 'with reduced motion Help still animates'); }
  await rm(false);
}
// OpenWorld: seals, the Choir's honest lock, the panel's note
await size(390, 844); await go('/openworld/'); await until(`!!(window.AtlasMapPainter&&AtlasMapPainter.view&&AtlasMapPainter.view())`, 20000); await wait(1200);
await ev(`(document.getElementById('gp-town').click(),1)`); await until(`document.querySelectorAll('#building-sheet .bs-node').length===3`, 6000);
const o1 = await ev(`[...document.querySelectorAll('#building-sheet .bs-node')].map(b=>!!b.querySelector('svg.nt-seal[aria-hidden=true] path'))`);
if (JSON.stringify(o1) !== '[true,true,true]') { fails.push('the nodes in Places do not carry their Acho seal: ' + JSON.stringify(o1)); }
await ev(`([...document.querySelectorAll('#building-sheet .bs-card')].find(b=>/^Choir/.test(b.textContent)).click(),1)`); await wait(600);
const o2 = await ev(`(()=>{const x=document.querySelector('#building-sheet .bs-nodes');return x?{for:x.dataset.for,links:x.querySelectorAll('button').length,text:x.innerText}:null})()`);
if (!o2 || o2.for !== 'choir:locked' || o2.links !== 0 || !/opens with a conquest/.test(o2.text)) { fails.push('the Choir, locked until a conquest, links nodes or does not say why: ' + JSON.stringify(o2)); }
await ev(`(document.querySelector('#building-sheet .bs-tool').click(),1)`); await wait(400);
await ev(`(document.querySelector('[data-node-id=node-hostel-guide].bs-node').click(),1)`); await wait(400);
await ev(`(document.querySelector('[data-option=guide-node]').click(),1)`); await until(`!!document.querySelector('.np .np-note')`, 6000);
await ev(`([...document.querySelectorAll('.np .np-b')].find(b=>/Listen/.test(b.textContent)).click(),1)`); await wait(800);
const o3 = await ev(`({seal:!!document.querySelector('.np-h svg.nt-seal'),note:document.querySelector('.np-note').textContent,status:document.querySelector('.np-status').textContent})`);
if (!o3.seal || !/comparative test model, not a guide/.test(o3.note) || !/^(Playing the seal of|NO_DATA)/.test(o3.status)) { fails.push('a node panel lacks its seal, its sound or the comparative note: ' + JSON.stringify(o3)); }
const foreign = requests.filter((u) => !u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:'));
if (foreign.length) { fails.push('requests left the origin: ' + foreign.slice(0, 5).join(', ')); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
console.log(JSON.stringify({ piece: 'help-seal', sabotage: SAB || null, out }));
ws.close(); chrome.close(); server.close();
if (fails.length) { console.log('RED - ' + fails.join('\nRED - ')); process.exit(1); }
console.log('help_seal_browser: green');
