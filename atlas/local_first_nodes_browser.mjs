// local_first_nodes_browser.mjs · the local-first cover, the Business scene and test, and the three OpenWorld nodes
// (Sovereign 2026-12-16, PORTADA GREEN LOCAL-FIRST + NODOS DE OPENWORLD). Laws:
//   · / and /business/ say «Local-first software. Solar-first engineering.»; the cover carries no «honest workshop» and
//     no NO_DATA; Business's hero says no «play» or «challenge»; a full-screen scene (horizon, panel rows, light) sits
//     behind the text, aria-hidden; its light moves with the scroll, and stays put with reduced motion;
//   · Business «Try our locally crafted models» is a direct test outside the game: it names the download (the exact
//     bytes of the pinned manifest) and fetches no weight, no runtime and no engine before the click; a device without
//     WebAssembly is told so, with no run button and no result;
//   · OpenWorld: Places lists three nodes with stable ids; Enter on each reaches its building with the node focused,
//     and a tap on that building on the map opens the same building; both games play a whole round (decision, result,
//     rematch, next case) by keyboard, announced in a polite status; the model that did not run scores nothing; the
//     guide asks for consent with the same bytes; no weight is fetched; at 1280×800 and 390×844.
// REAL=1 (local evidence, heavy: ~115 MB): consents, runs the model once on Business and once in a game, and reports.
// SABOTAJE=pesos_antes downloads on load; punto_falso scores a model that did not run; nodo_perdido sends a node to
// the wrong building; escena_viva moves the scene under reduced motion. Each RED.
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
    if (SAB === 'pesos_antes' && n === '/assets/business_trial.js') { body = Buffer.from(String(body).replace("  run.addEventListener('click', function () {", "  NT.install(root, function () {});\n  run.addEventListener('click', function () {")); }
    if (SAB === 'punto_falso' && n === '/game/node_trials.js') { body = Buffer.from(String(body).replace("m = { status: 'not_run', pick: null, correct: false, points: 0 }", "m = { status: 'not_run', pick: null, correct: false, points: 1 }")); }
    if (SAB === 'nodo_perdido' && n === '/game/node_trials.js') { body = Buffer.from(String(body).replace("id: 'node-coliseum-manifest', building: 'coliseum'", "id: 'node-coliseum-manifest', building: 'doctor'")); }
    if (SAB === 'escena_viva' && n === '/assets/solar_scene.js') { body = Buffer.from(String(body).replace('if (mq && mq.matches) { place(REST); return; }', '')); }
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
const NODES = [['node-hostel-guide', 'hostel', 'guide-node'], ['node-coliseum-manifest', 'coliseum', 'manifest'], ['node-doctor-riddle', 'doctor', 'riddle']];
const HEAVY = /\/models\/web-node\/(?!manifest\.json)|\/vendor\/wllama\/|\.gguf|web_node_brain\.js/;
const heavy = () => requests.filter((u) => HEAVY.test(u));
const key = async (k) => { const c = { Enter: 13, Tab: 9, ' ': 32 }[k]; await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: c, text: k === 'Enter' ? '\r' : k === ' ' ? ' ' : undefined }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: c }); await wait(120); };
const man = JSON.parse(readFileSync(resolve(PUBLIC, 'models/web-node/manifest.json'))); const BYTES = man.runtime.concat(man.chunks).reduce((s, e) => s + e.bytes, 0);
const HEAD = 'Local-first software. Solar-first engineering.';
const size = (W, H) => cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
const rm = (on) => cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] });

// 1 · the cover and Business: words and the scene
for (const [W, H] of [[1280, 800], [390, 844]]) {
  await size(W, H); await rm(false);
  await go('/');
  const c = await ev(`({h1:document.querySelector('h1').textContent.trim(),text:document.body.innerText,scene:!!document.querySelector('.solar-scene[aria-hidden=true] svg .ss-near')})`);
  if (!c || c.h1 !== HEAD || /honest workshop/i.test(c.text) || /NO_DATA/.test(c.text) || !c.scene) { fails.push(W + ': the cover is not «' + HEAD + '» with its scene and without «honest workshop» or NO_DATA: ' + JSON.stringify(c && { h1: c.h1, scene: c.scene })); }
  await go('/business/');
  const b = await ev(`({h1:document.querySelector('h1').textContent.trim(),hero:document.querySelector('.biz-hero').innerText+' '+document.title,cta:document.querySelector('.biz-hero .biz-primary').textContent,scene:!!document.querySelector('.solar-scene[aria-hidden=true] svg .ss-glint'),l0:document.querySelector('.ss-light').getAttribute('transform')})`);
  await ev(`(scrollTo(0, document.documentElement.scrollHeight/2), 1)`); await wait(400);
  const l1 = await ev(`document.querySelector('.ss-light').getAttribute('transform')`), r1 = await ev(`document.querySelector('.ss-near').getAttribute('transform')`);
  if (!b || b.h1 !== HEAD || /\b(play|challenge)/i.test(b.hero) || b.cta !== 'Try our locally crafted models' || !b.scene) { fails.push(W + ': the Business hero is not the local-first one: ' + JSON.stringify(b && { h1: b.h1, cta: b.cta, scene: b.scene })); }
  if (!l1 || l1 === b.l0 || !r1 || r1 === 'translate(0 0.0)') { fails.push(W + ': the scene does not answer the scroll (light ' + b.l0 + ' → ' + l1 + ', near row ' + r1 + ')'); }
  await rm(true); await go('/business/');
  const s0 = await ev(`document.querySelector('.ss-light').getAttribute('transform')`); await ev(`(scrollTo(0, 2400), 1)`); await wait(400);
  const s1 = await ev(`[document.querySelector('.ss-light').getAttribute('transform'),document.querySelector('.ss-near').getAttribute('transform')]`);
  if (!s1 || s1[0] !== s0 || s1[1] !== 'translate(0 0.0)') { fails.push(W + ': with reduced motion the scene still moves: ' + JSON.stringify([s0, s1])); }
  await ev(`(document.getElementById('try').scrollIntoView(),1)`); await until(`!!(document.querySelector('.tr-run')&&document.querySelector('.tr-run').dataset.bytes)`, 8000); // the test loads near its section (SOLAR-D3)
  const t = await ev(`(()=>{const r=document.querySelector('.tr-run');return {text:r.textContent,bytes:+r.dataset.bytes,hidden:r.hidden,note:document.querySelector('.tr-note').textContent,in:!!document.querySelector('#try #trial'),scroll:document.documentElement.scrollWidth<=innerWidth}})()`);
  out['trial' + W] = t;
  if (!t || t.hidden || t.bytes !== BYTES || !t.note.includes((BYTES / 1e6).toFixed(1) + ' MB') || !t.in) { fails.push(W + ': the Business test does not name the exact download before consent: ' + JSON.stringify(t) + ' vs ' + BYTES); }
  if (!t.scroll) { fails.push(W + ': Business scrolls sideways'); }
  await rm(false);
}
if (heavy().length) { fails.push('weights or the engine were fetched before any consent: ' + heavy().join(', ')); }
// 1b · a device without WebAssembly: told so, no run button, nothing pretended
await cmd('Page.enable'); await cmd('Page.addScriptToEvaluateOnNewDocument', { source: 'try { Object.defineProperty(window, "WebAssembly", { value: undefined, configurable: true }); } catch (e) {}' }).then(async (r) => {
  await go('/business/'); await ev(`(document.getElementById('try').scrollIntoView(),1)`); await until(`!!document.getElementById('trial').dataset.device`, 8000);
  const x = await ev(`({dev:document.getElementById('trial').dataset.device,hidden:document.querySelector('.tr-run').hidden,note:document.querySelector('.tr-note').textContent,out:document.querySelector('.tr-out').children.length})`);
  if (!x || x.dev !== 'incompatible' || !x.hidden || !/cannot run/.test(x.note) || x.out) { fails.push('a device without WebAssembly is not told plainly, or something is shown in its place: ' + JSON.stringify(x)); }
  await cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: r.result.identifier });
});

// 2 · OpenWorld: the three nodes by Places, by keyboard and by a tap on the map, and the two games
for (const [W, H] of [[1280, 800], [390, 844]]) {
  await size(W, H); await go('/openworld/'); await until(`!!(window.AtlasMapPainter&&AtlasMapPainter.view&&AtlasMapPainter.view())`, 20000); await wait(1500);
  const places = async () => { await ev(`(()=>{const s=document.getElementById('building-sheet');if(s.hidden)document.getElementById('gp-town').click();else{const b=s.querySelector('.bs-tool');if(!b.hidden)b.click();}return 1})()`); return until(`document.querySelectorAll('#building-sheet .bs-node').length===3`); };
  if (!await places()) { fails.push(W + ': Places does not list three nodes'); continue; }
  const ids = await ev(`[...document.querySelectorAll('#building-sheet .bs-node')].map(b=>b.dataset.nodeId+'|'+b.dataset.building)`);
  if (JSON.stringify(ids) !== JSON.stringify(NODES.map((n) => n[0] + '|' + n[1]))) { fails.push(W + ': the nodes in Places are not the three stable ids: ' + JSON.stringify(ids)); }
  for (const [id, b, opt] of NODES) {
    await places(); await ev(`(document.querySelector('[data-node-id=${id}]').focus(),1)`); await key('Enter'); await wait(300);
    const k = await ev(`({at:document.getElementById('building-sheet').dataset.at,opt:document.activeElement.dataset.option})`);
    if (!k || k.at !== b || k.opt !== opt) { fails.push(W + ': ' + id + ' by keyboard does not reach ' + b + ' with its node focused: ' + JSON.stringify(k)); }
    await ev(`(document.getElementById('building-sheet').hidden||document.querySelector('#building-sheet .bs-tool').click(),1)`);
    const tap = await ev(`(()=>{const MP=AtlasMapPainter,v=MP.view(),w=v.world;AtlasMapChunks.landmarks(w);const m=w.markList.find(x=>x.id==='${b}'&&x.town&&!x.fog);if(!m)return {none:1};const s=document.getElementById('surface'),r=s.getBoundingClientRect(),G=v.G,k=G.k,h0=v.P(m.q,m.r),p=v.turn(h0.x,h0.y),x=G.cx+p.x*k,y=G.cy+p.y*k-(v.height(w.cells.at[m.q+','+m.r])*v.HSTEP+12)*k;const sheet=document.getElementById('building-sheet');sheet.hidden=true;s.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:r.left+x*r.width/s.width,clientY:r.top+y*r.height/s.height}));return {at:sheet.dataset.at,open:!sheet.hidden,has:!!sheet.querySelector('[data-option=${opt}]')}})()`);
    await until(`document.getElementById('building-sheet').dataset.at==='${b}'`, 3000);
    const t2 = await ev(`({at:document.getElementById('building-sheet').dataset.at,open:!document.getElementById('building-sheet').hidden,has:!!document.querySelector('#building-sheet [data-option=${opt}]')})`);
    if (!t2 || t2.at !== b || !t2.open || !t2.has) { fails.push(W + ': a tap on the ' + b + ' on the map does not open the place its node is in: ' + JSON.stringify([tap, t2])); }
  }
  // the two games: decision → result → rematch → next case, by keyboard
  for (const [id, , opt] of NODES.slice(1)) {
    await places(); await ev(`(document.querySelector('[data-node-id=${id}]').click(),1)`); await wait(200);
    await ev(`(document.querySelector('#building-sheet [data-option=${opt}]').focus(),1)`); await key('Enter');
    if (!await until(`document.activeElement&&document.activeElement.id==='np-h'`, 6000)) { fails.push(W + ': ' + id + ' does not open with its heading focused'); continue; }
    const g = await ev(`(()=>{const st=document.querySelector('.np-status');return {role:st.getAttribute('role'),live:st.getAttribute('aria-live'),clue:document.querySelector('.np-clue').textContent,lock:document.querySelector('.np-lock').disabled}})()`);
    await ev(`(document.querySelectorAll('.np-opt input')[1].focus(),1)`); await key(' '); await ev(`(document.querySelector('.np-lock').focus(),1)`); await key('Enter');
    await until(`!!document.querySelector('.np-result .np-line')`, 4000); await until(`!!(document.querySelector('.np-consent')&&document.querySelector('.np-consent').dataset.bytes)`, 4000);
    const r1 = await ev(`({model:document.querySelector('.np-result').dataset.model,line:document.querySelector('.np-line').textContent,status:document.querySelector('.np-status').textContent,tally:document.querySelector('.np-tally').textContent,consent:(document.querySelector('.np-consent')||{}).dataset})`);
    await ev(`([...document.querySelectorAll('.np-result .np-b')].find(b=>/Rematch/.test(b.textContent)).focus(),1)`); await key('Enter');
    const again = await ev(`({clue:document.querySelector('.np-clue').textContent,focus:document.activeElement.tagName})`);
    const keyIdx = await ev(`(()=>{const c=AtlasNodeTrials.GAMES[AtlasNodeTrials.node('${id}').game].cases.find(x=>x.clue===document.querySelector('.np-clue').textContent);return c.key})()`);
    await ev(`(document.querySelectorAll('.np-opt input')[${'${keyIdx}'}].click(),document.querySelector('.np-lock').click(),1)`.replace('${keyIdx}', keyIdx));
    await until(`!!document.querySelector('.np-result .np-line')`, 4000);
    const r2 = await ev(`({line:document.querySelector('.np-line').textContent,tally:document.querySelector('.np-tally').textContent})`);
    await ev(`([...document.querySelectorAll('.np-result .np-b')].find(b=>/Next case/.test(b.textContent)).click(),1)`); await wait(200);
    const next = await ev(`document.querySelector('.np-clue').textContent`);
    out[id + W] = { g, r1, again, r2, next };
    const ok = g && g.role === 'status' && g.live === 'polite' && g.lock === true && r1.model === 'not_run' && /NOT RUN, no points/.test(r1.line) && r1.status === r1.line && /model 0 /.test(r1.tally)
      && again.clue === g.clue && /right, 1 point/.test(r2.line) && /you 1 · model 0 over 2 rounds \(model asked in 0\)/.test(r2.tally) && next && next !== g.clue && +(r1.consent && r1.consent.bytes) === BYTES;
    if (!ok) { fails.push(W + ': ' + id + ' does not play a whole round honestly: ' + JSON.stringify(out[id + W])); }
  }
  // the guide: a bounded task asks for consent with the same bytes, and nothing runs without it
  await places(); await ev(`(document.querySelector('[data-node-id=node-hostel-guide]').click(),1)`); await wait(200);
  await ev(`(document.querySelector('#building-sheet [data-option=guide-node]').click(),1)`); await until(`!!document.querySelector('.np-ask')`, 6000);
  await ev(`(document.querySelector('.np-ask').click(),1)`); await until(`!!(document.querySelector('.np-consent')&&document.querySelector('.np-consent').dataset.bytes)`, 4000);
  const gd = await ev(`({model:document.querySelector('.np-result').dataset.model,bytes:+document.querySelector('.np-consent').dataset.bytes,text:document.querySelector('.np-consent').textContent})`);
  if (!gd || gd.model !== 'not_run' || gd.bytes !== BYTES) { fails.push(W + ': the guide does not wait for consent with the exact bytes: ' + JSON.stringify(gd)); }
  const wide = await ev(`[...document.querySelectorAll('.np, .np *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length`);
  if (wide) { fails.push(W + ': ' + wide + ' node elements spill past the screen'); }
}
if (heavy().length) { fails.push('weights or the engine were fetched without consent: ' + heavy().join(', ')); }

// 3 · REAL=1: the model itself, once in Business and once in a game (local evidence; ~115 MB)
if (process.env.REAL) {
  await size(1280, 800); await go('/business/'); await ev(`(document.getElementById('try').scrollIntoView(),1)`); await until(`!!(document.querySelector('.tr-run')&&document.querySelector('.tr-run').dataset.bytes)`, 8000);
  await ev(`(document.querySelector('.tr-run').click(),1)`);
  await until(`!!document.querySelector('.tr-out').dataset.result`, 600000);
  out.realBusiness = await ev(`({result:document.querySelector('.tr-out').dataset.result,out:document.querySelector('.tr-out').innerText})`);
  if (!out.realBusiness || !/^(correct|wrong|abstained)$/.test(out.realBusiness.result)) { fails.push('REAL: the Business test did not run the model: ' + JSON.stringify(out.realBusiness)); }
  await go('/openworld/'); await until(`!!(window.AtlasMapPainter&&AtlasMapPainter.view&&AtlasMapPainter.view())`, 20000); await wait(1500);
  await ev(`(document.getElementById('gp-town').click(),1)`); await until(`document.querySelectorAll('.bs-node').length===3`);
  await ev(`(document.querySelector('[data-node-id=node-doctor-riddle]').click(),1)`); await wait(200); await ev(`(document.querySelector('[data-option=riddle]').click(),1)`); await until(`!!document.querySelector('.np-consent')||!!document.querySelector('.np-lock')`, 6000);
  await ev(`(document.querySelectorAll('.np-opt input')[0].click(),document.querySelector('.np-lock').click(),1)`); await until(`!!document.querySelector('.np-consent:not([disabled])')`, 6000);
  await ev(`(document.querySelector('.np-consent').click(),1)`);
  await until(`[...document.querySelectorAll('.np-result')].some(r=>r.dataset.model&&r.dataset.model!=='not_run')`, 600000);
  out.realGame = await ev(`({model:[...document.querySelectorAll('.np-result')].pop().dataset.model,line:document.querySelector('.np-line').textContent,raw:(document.querySelector('.np-raw')||{}).textContent})`);
  if (!out.realGame || !/^(answered|abstained)$/.test(out.realGame.model)) { fails.push('REAL: the game did not ask the model: ' + JSON.stringify(out.realGame)); }
}
const foreign = requests.filter((u) => !u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:'));
if (foreign.length) { fails.push('requests left the origin: ' + foreign.slice(0, 5).join(', ')); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
console.log(JSON.stringify({ piece: 'local-first-nodes', sabotage: SAB || null, out }));
ws.close(); chrome.close(); server.close();
if (fails.length) { console.log('RED - ' + fails.join('\nRED - ')); process.exit(1); }
console.log('local_first_nodes_browser: green');
