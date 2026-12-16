// timeline_browser.mjs · SOLAR-D3 (2026-12-16): time × actions, measured, in three views; the Business test's steps; the
// node panels' spans; Read aloud only with a voice of this device. Laws, at 390×844 and 1280×800:
//   · Business: the steps list starts at «Consent» with nothing done; the timeline is a closed disclosure that opens by
//     keyboard; reading the manifest is a measured span (ms = end − start, on the page's clock); its JSON parses with
//     schema preceptoros.timeline/1; no weight before consent; the deeper tools wait for a first result;
//   · OpenWorld: locking an answer with no model on the device records a NOT RUN span, never a time;
//   · Read aloud: with only network voices on the device, nothing is spoken and the live line says why;
//   · reduced motion: bars are drawn at their length.
// SABOTAJE=tiempo_inventado writes a fixed time; voz_remota lets a network voice speak; paso_solo marks steps done
// before anyone pressed. Each RED.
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
    if (SAB === 'tiempo_inventado' && n === '/assets/timeline.js') { body = Buffer.from(String(body).replace('r.t1 = now(); r.ms = r.t1 - r.t0;', 'r.t1 = now(); r.ms = 120;')); }
    if (SAB === 'voz_remota' && n === '/assets/timeline.js') { body = Buffer.from(String(body).replace('.filter(function (v) { return v.localService; })', '')); }
    if (SAB === 'paso_solo' && n === '/assets/business_trial.js') { body = Buffer.from(String(body).replace('  step(0);', '  step(2);')); }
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
const key = async (k) => { const c = { Enter: 13, Tab: 9, ' ': 32 }[k]; await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: c, text: k === 'Enter' ? '\r' : k === ' ' ? ' ' : undefined }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: c }); await wait(120); };
const size = (W, H) => cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
const rm = (on) => cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] });
// a device whose only voice needs the network: what a page must never use
await cmd('Page.enable');
await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try { const fake = [{ name: 'Cloud voice', lang: 'en-US', localService: false, voiceURI: 'cloud' }]; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => fake, cancel() {}, speak(u) { window.__spoken = (window.__spoken || 0) + 1; } } }); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; } catch (e) {}` });
for (const [W, H] of [[390, 844], [1280, 800]]) {
  await size(W, H); await rm(false); requests.length = 0;
  await go('/business/'); await ev(`(document.getElementById('try').scrollIntoView(),1)`);
  await until(`!!document.querySelector('#trial .tl')&&AtlasTimeline.list().some(s=>/manifest/.test(s.name)&&s.status==='done')`, 6000);
  const b = await ev(`(()=>{const st=[...document.querySelectorAll('.tr-steps li')].map(l=>l.dataset.state||'');const L=AtlasTimeline.list();const m=L.find(s=>/manifest/.test(s.name));let j=null;try{j=JSON.parse(AtlasTimeline.json())}catch(e){}return {st,m,schema:j&&j.schema,n:j&&j.steps.length,open:document.querySelector('#trial .tl').open,more:document.querySelector('.tr-more').children.length,sum:document.querySelector('.tl-sum').textContent}})()`);
  out['biz' + W] = b;
  if (!b || JSON.stringify(b.st) !== '["now","","",""]') { fails.push(W + ': the steps do not start at Consent with nothing done: ' + JSON.stringify(b && b.st)); }
  if (!b || !b.m || b.m.ms !== b.m.t1_ms - b.m.t0_ms || b.m.ms < 0 || b.m.status !== 'done') { fails.push(W + ': the manifest span is not measured on the page clock: ' + JSON.stringify(b && b.m)); }
  if (!b || b.schema !== 'preceptoros.timeline/1' || b.open || b.more !== 0 || !/^Timeline · \d+ step/.test(b.sum)) { fails.push(W + ': the timeline is not a closed, readable, machine-parseable view, or the tools show before a result: ' + JSON.stringify(b)); }
  await ev(`(document.querySelector('.tl-sum').focus(),1)`); await key('Enter');
  const opened = await ev(`document.querySelector('#trial .tl').open`);
  if (!opened) { fails.push(W + ': the timeline does not open by keyboard'); }
  await ev(`(document.querySelectorAll('.tl-b')[0].focus(),1)`); await key('Enter'); await wait(200);
  const sp = await ev(`({spoken:window.__spoken||0,live:document.querySelector('.tl-live').textContent})`);
  if (sp.spoken || !/no voice on this device works without the network/.test(sp.live)) { fails.push(W + ': Read aloud used a network voice or did not say why it stayed silent: ' + JSON.stringify(sp)); }
  if (requests.some((u) => HEAVY.test(u))) { fails.push(W + ': weights or the engine fetched before consent'); }
  // OpenWorld: a round with no model is a NOT RUN span
  await go('/openworld/'); await until(`!!(window.AtlasMapPainter&&AtlasMapPainter.view&&AtlasMapPainter.view())`, 20000); await wait(1200);
  await ev(`(document.getElementById('gp-town').click(),1)`); await until(`document.querySelectorAll('#building-sheet .bs-node').length===3`, 6000);
  await ev(`(document.querySelector('[data-node-id=node-coliseum-manifest].bs-node').click(),1)`); await wait(300);
  await ev(`(document.querySelector('#building-sheet [data-option=manifest]').click(),1)`); await until(`!!document.querySelector('.np-lock')&&!!window.AtlasTimeline&&!!document.querySelector('.np-tl .tl')`, 6000);
  await ev(`(document.querySelectorAll('.np-opt input')[0].click(),document.querySelector('.np-lock').click(),1)`); await until(`!!document.querySelector('.np-result')`, 4000);
  const o = await ev(`(()=>{const s=AtlasTimeline.list().filter(x=>/^Model answers/.test(x.name));return {s,read:[...document.querySelectorAll('.np-result .np-b')].some(b=>b.textContent==='Read aloud')}})()`);
  out['ow' + W] = o;
  if (!o || !o.s.length || o.s[0].status !== 'NOT RUN' || o.s[0].note !== 'model not on this device' || !o.read) { fails.push(W + ': a round with no model is not a NOT RUN span with Read aloud: ' + JSON.stringify(o)); }
  if (requests.some((u) => HEAVY.test(u))) { fails.push(W + ': weights or the engine fetched without consent in OpenWorld'); }
  // reduced motion: bars at their length at once
  await rm(true); await go('/business/'); await ev(`(document.getElementById('try').scrollIntoView(),1)`); await until(`AtlasTimeline.list().some(s=>/manifest/.test(s.name)&&s.status==='done')`, 6000); await wait(100);
  const bar = await ev(`(()=>{const f=document.querySelector('.tl-fill');return f?[f.style.transform,f.dataset.share]:null})()`);
  if (!bar || Math.abs(parseFloat(bar[0].slice(7)) - parseFloat(bar[1])) > 1e-4) { fails.push(W + ': with reduced motion a bar is not drawn at its length: ' + JSON.stringify(bar)); }
  await rm(false);
}
const foreign = requests.filter((u) => !u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:'));
if (foreign.length) { fails.push('requests left the origin: ' + foreign.slice(0, 5).join(', ')); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
console.log(JSON.stringify({ piece: 'timeline', sabotage: SAB || null, out }));
ws.close(); chrome.close(); server.close();
if (fails.length) { console.log('RED - ' + fails.join('\nRED - ')); process.exit(1); }
console.log('timeline_browser: green');
