// act_yield_browser.mjs · slice A on the real page (2026-12-12): a held building earns while the crab walks, and the crab
// collects it at its door into the purse that summons. The holding is a fixture (the ledger's own conquer call on a real
// map building); winning it in a fight is reef_path_browser.mjs's law, not this one's.
// Laws: after N steps the card's «waiting» is exactly what the ledger's copper and light grew by; far from the door Collect
// is disabled and says why; at the door Collect moves exactly that into the purse (Army's line) and out of the ledger;
// the same act cannot be collected twice; the summon button does not move when the purse changes; Places says the
// Customs is yours (text and name); no page error.
// SABOTAJE=doble serves a purse that forgets which acts it took: the second press grants again, red.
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
    if (SAB === 'doble' && n === '/game/visitor_eggs.js') { body = Buffer.from(String(body).replace('harvested[act] = true;', '')); }
    if (SAB === 'doble' && n === '/game/act_yield.js') { body = Buffer.from(String(body).replace("waiting[id] = [w[0] - t[0], w[1] - t[1], w[2], w[3]];", '')); }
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
if (!(await until("!!(document.getElementById('gp-play') && window.AtlasOpenworldView)", 15000))) { fails.push('the page never became playable'); }
await ev("document.getElementById('gp-play').click()"); await wait(400); await ev("document.getElementById('welcome-play')?.click()");
if (!(await until("!!(window.AtlasHoldings && AtlasHoldings.api && AtlasHoldings.api.holdings && window.AtlasActYield && window.AtlasGarrisonCard && AtlasHoldingsLive.step() !== null && /Copper \\d+ ·/.test(document.getElementById('visitor-play')?.textContent||''))", 20000))) { fails.push('no signed visit with its ledger and act yield'); }
const purse = () => ev("(()=>{const m=/Copper (\\d+) · Light (\\d+)/.exec(document.getElementById('visitor-play')?.textContent||'');return m?[+m[1],+m[2]]:null})()");
const bal = () => ev('AtlasHoldings.api.balances()');
// the fixture: the ledger holds the nearest customs (3 copper + 2 light per step), guarded by 2 waves at 95 %
const pick = await ev(`(()=>{const V=AtlasMapPainter.view(),w=AtlasOpenworldView().controls.walker(),d=(a,b)=>(Math.abs(a.q-b.q)+Math.abs(a.r-b.r)+Math.abs(a.q-b.q+a.r-b.r))/2;const m=V.world.markList.filter(x=>x.id==='customs').sort((a,b)=>d(a,w)-d(b,w))[0];if(!m)return null;const k=AtlasHoldingsLive.key('b:customs:'+m.q+','+m.r);AtlasHoldings.api.grant(3,500,AtlasHoldingsLive.step());return {q:m.q,r:m.r,ok:AtlasHoldings.api.conquer(k,'customs',2,950),w:[w.q,w.r],dist:d(m,w)}})()`);
out.pick = pick; if (!pick || !pick.ok) { fails.push('no customs to hold: ' + JSON.stringify(pick)); }
const stepAway = async (n) => { for (let i = 0; i < n; i++) { await ev(`(()=>{const c=AtlasOpenworldView().controls,a=c.walker(),F=AtlasMapFog,D=F.toward(a,{q:${pick.q},r:${pick.r}}).reverse();for(const x of D){c.step(x);const b=c.walker();if(b.q!==a.q||b.r!==a.r)break}return 1})()`); await wait(330); } };
const stepTo = async () => { for (let i = 0; i < 60; i++) { const d = await ev(`(()=>{const c=AtlasOpenworldView().controls,a=c.walker();return AtlasActYield.hexDist(a,{q:${pick.q},r:${pick.r}})})()`); if (d <= 1) { return d; } await ev(`(()=>{const c=AtlasOpenworldView().controls,a=c.walker(),D=AtlasMapFog.toward(a,{q:${pick.q},r:${pick.r}});for(const x of D.slice(0,3)){c.step(x);const b=c.walker();if(b.q!==a.q||b.r!==a.r)break}return 1})()`); await wait(330); } return 99; };
if (pick && pick.ok) {
const summonAt = async () => { await ev("AtlasSea.press('cat-Army')"); await wait(600); const r = await ev("(()=>{const b=document.getElementById('visitor-summon-tc1'),v=document.getElementById('voices');if(!b||!b.getClientRects().length)return null;v.scrollTop=0;const r=b.getBoundingClientRect(),p=v.getBoundingClientRect();return [Math.round(r.top-p.top),Math.round(r.left-p.left)]})()"); await ev("AtlasSea.press('cat-Army')"); await wait(300); return r; };
const openSheet = async () => { await ev(`(()=>{AtlasMapAura.select(document,document.getElementById('surface'),'${pick.q},${pick.r}');AtlasBuildingSheet.open('customs');return 1})()`); await until("!!document.getElementById('ay-collect')", 4000); };
  await wait(300); const b0 = await bal(), s0 = await ev('AtlasHoldingsLive.step()');
  await stepAway(6); await wait(400);
  const b1 = await bal(), s1 = await ev('AtlasHoldingsLive.step()');
  const id = await ev(`AtlasHoldingsLive.key('b:customs:${pick.q},${pick.r}')`), wt = (await ev('AtlasActYield.waiting()'))[id] || [0, 0, 0, 0];
  out.walked = { steps: s1 - s0, ledgerGrew: [b1.copper - b0.copper, b1.light - b0.light], waiting: wt };
  if (s1 - s0 < 3) { fails.push('the crab did not walk: ' + (s1 - s0) + ' steps'); }
  if (wt[0] !== b1.copper - b0.copper || wt[1] !== b1.light - b0.light || wt[0] + wt[1] <= 0) { fails.push('waiting is not what the ledger earned: ' + JSON.stringify(out.walked)); }
  // far from the door: the card says why it cannot collect
  await ev(`(()=>{AtlasMapAura.select(document,document.getElementById('surface'),'${pick.q},${pick.r}');AtlasBuildingSheet.open('customs');return 1})()`);
  if (!(await until("!!document.getElementById('ay-collect')", 4000))) { fails.push('the held customs shows no Earned by acts card: ' + JSON.stringify(await ev("({gc:!!document.getElementById('gc-card'),sheet:!document.getElementById('building-sheet')?.hidden,sel:document.getElementById('surface').dataset.sel,G:!!window.AtlasGarrisonCard,head:document.getElementById('bs-h')?.textContent})"))); }
  else {
    out.far = await ev("(()=>{const b=document.getElementById('ay-collect');return {dis:b.disabled,text:b.textContent,lines:[...document.querySelectorAll('#ay-card p')].map(p=>p.textContent)}})()");
    if (!out.far.dis || !/Walk to its door/.test(out.far.text)) { fails.push('far from the door Collect is not disabled with its cause: ' + JSON.stringify(out.far)); }
    if (!/^Each step you walk, it yields 2 copper \+ 1 light\.$|^Each step you walk, it yields \d+ copper \+ \d+ light\.$/.test(out.far.lines[0] || '')) { fails.push('the card does not say what one step yields: ' + out.far.lines[0]); }
  }
  await ev("(document.querySelector('#building-sheet .bs-bar > .bs-tool:last-child, #building-sheet .panel-x')?.click(),1)"); await wait(300);
  out.door = await stepTo(); await wait(400);
  await ev(`(()=>{AtlasMapAura.select(document,document.getElementById('surface'),'${pick.q},${pick.r}');AtlasBuildingSheet.open('customs');return 1})()`);
  await until("!!document.getElementById('ay-collect') && !document.getElementById('ay-collect').disabled", 4000);
  const p0 = await purse(), b2 = await bal(), w2 = (await ev('AtlasActYield.waiting()'))[id];
  const sum0 = await summonAt(); await openSheet(); out.summonBefore = sum0;
  const at = await ev("(()=>{const b=document.getElementById('ay-collect');return b?{dis:b.disabled,text:b.textContent,act:b.dataset.act}:null})()"); out.atDoor = at;
  if (!at || at.dis) { fails.push('at the door Collect is not enabled: ' + JSON.stringify(at) + ' door ' + out.door); }
  else {
    await ev("document.getElementById('ay-collect').click()"); await wait(400);
    const p1 = await purse(), b3 = await bal(), say = await ev("document.getElementById('ay-say')?.textContent");
    const got = [p1[0] - p0[0], p1[1] - p0[1]], gave = [b2.copper - b3.copper, b2.light - b3.light];
    out.collect = { waiting: w2, got, gave, say };
    if (got[0] !== Math.min(w2[0], b2.copper) || got[1] !== Math.min(w2[1], b2.light) || gave[0] !== got[0] || gave[1] !== got[1]) { fails.push('Collect did not move exactly what waited: ' + JSON.stringify(out.collect)); }
    if (!/^Collected .* into your purse\./.test(say || '')) { fails.push('Collect said nothing: ' + say); }
    // the same act again: nothing more
    const again = await ev("(()=>{const b=document.getElementById('ay-collect');return b?{dis:b.disabled,text:b.textContent}:null})()"); out.again = again;
    if (again && !again.dis) { await ev("document.getElementById('ay-collect').click()"); await wait(300); }
    const p2 = await purse(); if (p2[0] !== p1[0] || p2[1] !== p1[1]) { fails.push('the same act was collected twice: ' + JSON.stringify([p1, p2])); }
    // the dispatch itself, replayed: the purse refuses an act it already took
    const replay = await ev(`(()=>{const d={act:${JSON.stringify(at.act)},copper:1,light:1};document.getElementById('visitor-play').dispatchEvent(new CustomEvent('visitor:harvest',{detail:d}));return !!d.state})()`);
    if (replay) { fails.push('the purse took the same act key twice'); }
    const sum1 = await summonAt(); out.summonAfter = sum1;
    if (!sum0 || !sum1) { fails.push('Army shows no summon button to measure: ' + JSON.stringify([sum0, sum1])); }
    else if (Math.abs(sum0[0] - sum1[0]) > 1 || Math.abs(sum0[1] - sum1[1]) > 1) { fails.push('the summon button jumped when the purse changed: ' + JSON.stringify([sum0, sum1])); }
  }
}
if (pick && pick.ok) {
  // Places names it: the Customs card says «1 yours», in its text and its name
  await ev("(document.getElementById('building-sheet') && !document.getElementById('building-sheet').hidden && document.querySelector('#building-sheet .panel-x, #building-sheet [aria-label=Close]')?.click(),1)"); await wait(300);
  await ev("document.getElementById('gp-town')?.click()"); await wait(900);
  out.places = await ev("(()=>{const b=document.querySelector('#building-sheet .bs-card[data-option=customs]');return b?{text:b.textContent,name:b.getAttribute('aria-label')||b.textContent}:null})()");
  if (!out.places || !/live · 1 yours/.test(out.places.text) || (out.places.name.match(/· 1 yours/g) || []).length !== 1) { fails.push('Places does not say the Customs is yours: ' + JSON.stringify(out.places)); }
}
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'act-yield', sabotage: SAB || null, viewport: [W, H], out }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'act_yield_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('act_yield_browser: green');
setTimeout(() => process.exit(0), 100);
