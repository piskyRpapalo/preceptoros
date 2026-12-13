// tide_lights_browser.mjs · slice E (2026-12-12): the AI player's eye sees the story's thresholds. A player using only
// window.AtlasSea signs a visit; notes then arrive one by one through the seal call a won challenge makes
// (AtlasGuardianChallenges.seal, the fixture: winning the fight is reef_path_browser.mjs's law, and a seal's own rules are
// guardian_challenges'). Laws, after each note: look() and the page agree on the tide line, the light flags (data-lights),
// the Tide button's «N of 5 notes», the Song of the Shell's count; at 3 the Lab is lit and Babel is not, at 5 both; the
// act text is told when a threshold is crossed; at three, Quest says why in one sentence (want, foe, what changed); the map is drawn with the Lab's glow (the Lab is brighter lit than after the seals are reset, read on the same frame of view).
// SABOTAJE=apagado serves a story whose Lab needs four notes: red at three.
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
    if (SAB === 'apagado' && n === '/game/silent_tide.js') { body = Buffer.from(String(body).replace('return { lab: n >= 3, babel: n >= 5 };', 'return { lab: n >= 4, babel: n >= 5 };')); }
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
const W = +(process.env.W || 390), H = +(process.env.H || 844), fails = [], rows = [];
await cmd('Runtime.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
await cmd('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/openworld/' + (process.env.Q || '?capital-only=1') });
if (!(await until("!!(window.AtlasSea && window.AtlasSilentTide && window.AtlasGuardianChallenges && window.AtlasSeaLog)", 20000))) { fails.push('the story and the agent never loaded'); }
for (const id of ['gp-play', 'welcome-play']) { const r = await ev(`AtlasSea.press(${JSON.stringify(id)})`); if (r && r.error) { fails.push(id + ': ' + r.error); } }
// five real guardian houses of the Capital, as the seal keys a won challenge uses
const keys = await ev("AtlasMapPainter.view().world.markList.filter(m=>m.capital&&m.id!=='tower'&&m.id!=='doctor').slice(0,5).map(m=>'b:'+m.id+':'+m.q+','+m.r)");
if (!keys || keys.length < 5) { fails.push('fewer than five guardian houses: ' + JSON.stringify(keys)); }
// the Lab's glow: the brightness of the map around the Lab before and after its threshold, read on a still map
const labLight = () => ev(`(()=>{const V=AtlasMapPainter.view(),m=V.world.markList.find(x=>x.capital&&x.id==='doctor');const s=document.getElementById('surface');if(!m)return null;const k=V.G.k,c=V.world.cells.at[m.q+','+m.r],h0=V.P(m.q,m.r),p=V.turn(h0.x,h0.y);const x=Math.round(V.G.cx+p.x*k),y=Math.round(V.G.cy+p.y*k-((c?V.height(c)*V.HSTEP:0)+30)*k),R=Math.max(8,Math.round(20*k));if(x-R<0||y-R<0||x+R>s.width||y+R>s.height)return -1;const d=s.getContext('2d').getImageData(x-R,y-R,2*R,2*R).data;let t=0;for(let i=0;i<d.length;i+=4)t+=d[i]+d[i+1]+d[i+2];return Math.round(t/(d.length/4))})()`);
for (let n = 1; n <= 5 && keys && keys.length >= 5; n++) {
  await ev(`AtlasGuardianChallenges.seal(${JSON.stringify(keys[n - 1])})`); await wait(500);
  const L = await ev('AtlasSea.look()');
  const page = await ev("(()=>{const s=document.getElementById('surface'),b=document.getElementById('tb-lore');return {tide:s.dataset.tide,lights:s.dataset.lights,aria:b&&b.getAttribute('aria-label'),state:document.getElementById('tide-state')?.textContent||null}})()");
  const want = n >= 5 ? 'lab babel' : n >= 3 ? 'lab' : '';
  rows.push({ n, lights: L.lights, page: page.lights, tide: page.tide, said: (L.said || '').slice(0, 90) });
  if (L.lights !== want || page.lights !== want) { fails.push(`${n} notes: the lights are «${L.lights}» / «${page.lights}», the story says «${want}»`); }
  if (!new RegExp(' ' + n + ' of 5 notes ').test(page.aria || '')) { fails.push(`${n} notes: the Tide button says «${page.aria}»`); }
  if (!new RegExp(n + ' of 5 notes').test(L.song || '')) { fails.push(`${n} notes: the Song says «${L.song}»`); }
  if (page.state && page.state !== L.tide) { fails.push(`${n} notes: #tide-state «${page.state}» and look() «${L.tide}» disagree`); }
  if (n === 3 && !/Lab/.test(L.tide + ' ' + (L.said || ''))) { fails.push('at three notes nothing tells that the Lab wakes: ' + L.tide + ' · ' + L.said); }
  if (n === 3) {
    await ev("(document.getElementById('tb-quest').click(),1)"); await wait(600);
    const why = await ev("document.querySelector('#voices .tide-quest .tide-why, .tide-quest .tide-why')?.textContent || null");
    rows.push({ quest: why });
    if (!why || !/^Your crab wants the sea's song back: 3 of 5 notes\. The Undertow scattered them, and .+ keeps the next one\. Because of you: 3 notes home, the Lab is lit\.$/.test(why)) { fails.push('Quest does not say why in one sentence at three notes: ' + why); }
    await ev("(document.getElementById('tb-quest').click(),1)"); await wait(300);
  }
  if (n === 5 && !/Babel/.test(L.tide + ' ' + (L.said || ''))) { fails.push('at five notes nothing tells that Babel sings: ' + L.tide + ' · ' + L.said); }
}
// one step out and back makes the map draw again (it draws when something changes); then read the Lab, lit and unlit
const redraw = async () => { const home = await ev("AtlasOpenworldView().controls.walker()"); for (const t of [{ q: home.q + 2, r: home.r }, home]) { await ev(`(()=>{const c=AtlasOpenworldView().controls,a=c.walker();for(const x of AtlasMapFog.toward(a,${JSON.stringify(t)})){c.step(x);const b=c.walker();if(b.q!==a.q||b.r!==a.r)break}return 1})()`); await wait(700); } await wait(500); };
await redraw(); const lab1 = await labLight();
await ev('AtlasGuardianChallenges.reset()'); await redraw(); const lab0 = await labLight();
if (lab0 === -1 || lab1 === -1) { if (W >= 1000) { fails.push('the Lab is outside a desktop view'); } } // on a phone the Lab can sit outside the view: the flags above still hold
else if (lab0 == null || lab1 == null || !(lab1 >= lab0 + 8)) { fails.push(`the map is not brighter at the Lab once it is lit (${lab0} → ${lab1})`); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'tide-lights', sabotage: SAB || null, viewport: [W, H], lab: [lab0, lab1], rows }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'tide_lights_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('tide_lights_browser: green');
setTimeout(() => process.exit(0), 100);
