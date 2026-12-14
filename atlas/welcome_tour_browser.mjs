// welcome_tour_browser.mjs · the linear welcome tour and its game feel (Sovereign 2026-12-14: «FTUE linear RPG + game
// feel»), at 360 × 740 with Ironclaw, driven by the AI player's own hands (window.AtlasSea) wherever a button is the beat.
// Laws:
//   · time to first meaningful input: from New game's confirm (the welcome's enter) to the Move beat < 60 s;
//   · Beat 1 Move: one line ≤ 12 words, one control outlined, Skip at hand, the chrome it does not need rests (Audio
//     and Settings never); one step on the map is the success: a ring on the crab's hex and «First step»;
//   · beacon and summon: «+N copper», «+1 troop» with motes; nothing jumps (the card, the purse line and the summon
//     buttons keep their places within 1 px) and the camera is not moved by any of it;
//   · Beat 3 the first fight on the map: the practice wave through the card's Go and the outlined challenge;
//   · Beat 4 the first note (a seal written through the game's own guardian challenges): «+1 note · 1 of 5», the note
//     flies to Tide, and screen readers hear «Seal won. Notes 1 of 5.»; the conquest beat names the nearest guardian;
//   · Beat 6 the horizon «3 notes light the Lab», Quest outlined; Beat 7 the hand-off: the story card opens;
//   · Calm: the same gains answer still (no motes, no flight, no flash, a still ring, no sound) with the same words;
//   · the juice keeps the frame rate: frames in 1.5 s while gains answer ≥ 85 % of an idle 1.5 s;
//   · Old Whelk speaks the beats from the bottom (the top under 660 px tall): his plate, his portrait (aria-hidden), the
//     box above sticks and dock and never over the middle of the sea, where the crab stands;
//   · Skip was at hand at every beat; Skip ends the tour and a reload does not replay it.
// SABOTAJE=salto_skip|sin_marca|camara|salto|ruido|sin_viejo|sobre_stick: a dead Skip, no outline, a camera moved by juice,
// a pop that pushes the card, juice that ignores Calm, no Old Whelk, his box over the sticks: each RED. SHOTS=dir writes beats 1, 3 and 4 (and Calm) for the eye.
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
    const SABS = { salto_skip: ['/game/first_adventure.js', "skip.addEventListener('click', function () { stop(); put('skipped'); draw(); });", ''],
      sin_marca: ['/game/first_adventure.js', "el.dataset.faNext = '1';", ''],
      camara: ['/game/game_feel.js', "var t = tier(g.what), still = calm()", "if (root.AtlasMapPan && root.AtlasMapPan.move) { root.AtlasMapPan.move(80, 30); } var t = tier(g.what), still = calm()"],
      salto: ['/game/game_feel.js', "stage.appendChild(pop);", "pop.style.position = 'static'; (doc.getElementById('fa') || stage).appendChild(pop); root.__gfJump = function () { var f = doc.getElementById('fa'); if (f && pop.parentNode !== f) { f.appendChild(pop); } }; root.setInterval(root.__gfJump, 100);"],
      ruido: ['/game/game_feel.js', "function calm() { return", "function calm() { return false && "],
      sin_viejo: ['/game/crab_class.js', ", ['old-whelk', 'old_whelk.js', 'AtlasOldWhelk']", ''],
      sobre_stick: ['/game/old_whelk.js', 'return Math.max(8, Math.round(bottom - t + 8));', 'return 8;'] };
    if (SABS[SAB] && n === SABS[SAB][0]) { body = Buffer.from(String(body).replace(SABS[SAB][1], SABS[SAB][2])); }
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
const W = +(process.env.W || 360), H = +(process.env.H || 740), fails = [], out = { skipAt: {} }, SHOTS = process.env.SHOTS || '';
await cmd('Runtime.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
const shot = async (name) => { if (!SHOTS) { return; } const d = (await cmd('Page.captureScreenshot', { format: 'png' })).result?.data; if (d) { (await import('node:fs')).writeFileSync(SHOTS + '/' + name + '-' + W + '.png', Buffer.from(d, 'base64')); } };
const fa = () => ev(`(()=>{const f=document.getElementById('fa');const n=document.querySelector('[data-fa-next]');return f?{hidden:f.hidden,shown:!!f.getClientRects().length,step:f.dataset.step,line:(f.querySelector('.fa-line')||{}).textContent,skip:!!(document.getElementById('fa-skip')&&document.getElementById('fa-skip').getClientRects().length),next:n?n.id||n.className:null}:null})()`);
const logOf = async () => { const r = await ev(`JSON.stringify(window.AtlasGameFeel ? AtlasGameFeel.log() : [])`); try { return JSON.parse(r) || []; } catch { return []; } };
const keep = (s) => { if (s && !s.hidden && s.shown) { out.skipAt[s.step] = s.skip; } }; // a panel over the card hides it; Skip is then in Help
await cmd('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/openworld/?colony=alone&crab=ironclaw' });
await until("!!(window.AtlasWelcome&&AtlasWelcome.enter&&window.AtlasSea)", 20000);
await ev(`(localStorage.clear(),1)`); await cmd('Page.reload'); await until("!!(window.AtlasWelcome&&AtlasWelcome.enter&&window.AtlasSea)", 20000);
const t0 = Date.now();
await ev(`(async()=>{await AtlasWelcome.enter(true,false);return 1})()`);
if (!(await until("!!document.getElementById('fa')&&!document.getElementById('fa').hidden&&document.getElementById('fa').dataset.step==='meet'&&!!window.AtlasGameFeel", 60000))) { fails.push('the Move beat never came'); }
out.ttfi = Date.now() - t0; if (out.ttfi >= 60000) { fails.push('time to first meaningful input ' + out.ttfi + ' ms'); }
await wait(500); out.openAtMeet = await ev(`({open:[...document.querySelectorAll('#map dialog[open], #map .bs-sheet:not([hidden]), #map .revela, #voices.map-voices:not([hidden])')].map(e=>e.id||e.className),disp:getComputedStyle(document.getElementById('fa')).display,chain:(()=>{const c=[];for(let e=document.getElementById('fa');e;e=e.parentElement){const cs=getComputedStyle(e);if(cs.display==='none'||e.hidden)c.push((e.id||e.tagName)+':'+cs.display+(e.hidden?':H':''))}return c})(),inMap:!!document.getElementById('fa').closest('#map'),rect:JSON.stringify(document.getElementById('fa').getBoundingClientRect())})`);
let s = await fa(); keep(s); out.move = s;
const bar = await ev(`(()=>{const o=(id)=>{const e=document.getElementById(id);return e?+getComputedStyle(e).opacity:null};return {quiet:document.documentElement.dataset.tourQuiet||null,events:o('tb-echoes'),chat:o('tb-line'),audio:o('tb-sound'),settings:o('gp-letters'),quest:o('tb-quest')}})()`); out.chrome = bar;
if (!(s && s.line.split(/\s+/).length <= 12 && s.skip && s.next === 'fa-ok')) { fails.push('the Move beat is not one short line with one outlined control and Skip: ' + JSON.stringify(s)); }
if (!(bar.quiet && bar.events < 0.5 && bar.chat < 0.5 && bar.audio === 1 && bar.settings === 1)) { fails.push('the chrome the Move beat does not need does not rest (or Audio/Settings rest): ' + JSON.stringify(bar)); }
// Old Whelk (old_whelk.js): the card is his dialogue box at the bottom, above the sticks and the dock, plate and portrait
await wait(500); out.guide = await ev(`(()=>{const f=document.getElementById('fa'),R=(e)=>e&&e.getClientRects().length?e.getBoundingClientRect():null,b=R(f),n=f.querySelector('.wh-name'),p=f.querySelector('.wh-face'),pr=R(p),st=R(document.getElementById('stage')),tops=['#view-joystick','#character-joystick','#gamepad .gp-mid'].map(q=>R(document.querySelector(q))).filter(r=>r&&r.height).map(r=>Math.round(r.top));return {name:n&&getComputedStyle(n).display!=='none'?n.textContent:null,face:!!(pr&&pr.width>=80&&p.getAttribute('aria-hidden')==='true'),bottom:b&&Math.round(b.bottom),top:b&&Math.round(b.top),stage:st&&Math.round(st.height),stTop:st&&Math.round(st.top),mid:st&&Math.round(st.top+st.height/2),short:innerHeight<=660,tops}})()`);
{ const g = out.guide, low = Math.min(...g.tops, g.bottom + 1e6); if (!(g.name === 'Old Whelk' && g.face && g.bottom <= low - 4 && (g.short ? g.top - g.stTop < g.stage * 0.3 : g.bottom - g.stTop > g.stage * 0.55) && (g.bottom < g.mid - 30 || g.top > g.mid + 30))) { fails.push('Old Whelk does not speak from the bottom (plate, portrait, box above the sticks and the dock): ' + JSON.stringify(g)); } }
const cam = () => ev(`(()=>{const G=AtlasMapPainter.view().G;return [Math.round(G.cx),Math.round(G.cy)]})()`);
out.moveDbg = []; const pos = () => ev(`(()=>{const w=AtlasOpenworldView().controls.walker(),G=AtlasMapPainter.view().G;return [w.q,w.r,Math.round(G.cx),Math.round(G.cy),document.activeElement&&document.activeElement.id]})()`);
for (const d of ['right', 'down', 'left', 'up']) { out.moveDbg.push(await pos()); await ev(`AtlasSea.walk('${d}')`); await wait(250); s = await fa(); if (s.step !== 'meet') { break; } }
await wait(80); await shot('beat1-move');
const L1 = await logOf(); out.moveFeel = L1.find((x) => x.what === 'move') || null;
if (!(['beacon', 'summon'].includes(s.step) && out.moveFeel && out.moveFeel.ring === true && out.moveFeel.words === 'First step')) { fails.push('one step on the map is not the Move beat\'s success with a ring: ' + JSON.stringify({ step: s.step, feel: out.moveFeel })); }
keep(s);
// beacon and summon, through the sea: gains answer, nothing jumps, the camera stays
const rects = () => ev(`(()=>{const r=(q)=>{const e=document.querySelector(q);if(!e||!e.getClientRects().length)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]};return {fa:r('#fa'),line:r('#fa .fa-line'),summon:r('#visitor-summon-tc1'),purse:r('#visitor-play .purse, #visitor-copper, #visitor-play [data-purse]')}})()`);
await wait(1200); const camA = await cam(); let jumps = [];
for (let i = 0; i < 40; i++) {
  s = await fa(); keep(s); if (s.step === 'practice' || s.hidden) { break; }
  const L = await ev('AtlasSea.look()'); const id = L.next || (L.choices.find((c) => /^visitor-summon-tc1$|^visitor-beacon$/.test(c.id)) || {}).id;
  if (!id) { await wait(600); continue; }
  const kids = () => ev(`[...document.querySelectorAll('#visitor-play > *, #visitor-play .controls > *, #visitor-play [class*=controls] > *')].slice(0,14).map(e=>(e.id||e.tagName+'.'+e.className).slice(0,24)+':'+Math.round(e.getBoundingClientRect().height))`);
  const k0 = await kids(); const before = await rects(); await ev(`AtlasSea.press(${JSON.stringify(id)})`); await wait(700); const after = await rects(); const k1 = await kids(); if (id === 'visitor-summon-tc1') { (out.kids = out.kids || []).push([k0, k1]); }
  const sameStep = (await fa()).step === s.step; ['fa', 'summon'].filter((k) => k !== 'fa' || sameStep).forEach((k) => { if (before[k] && after[k] && before[k].some((v, j) => Math.abs(v - after[k][j]) > 1)) { jumps.push(k + ' moved on ' + id + ': ' + before[k] + ' → ' + after[k]); } });
}
out.jumps = jumps; const camB = await cam(); out.camera = [camA, camB];
if (jumps.length) { fails.push('something jumped while gains answered: ' + jumps.slice(0, 2).join(' | ')); }
if (!(await until("document.getElementById('fa').dataset.step==='practice'&&!document.getElementById('fa-go').disabled", 60000))) { fails.push('the practice beat never opened: ' + (await fa()).step); }
await wait(900); const L2 = await logOf(); out.gains = L2.map((x) => x.what + ':' + x.words);
if (!L2.some((x) => x.what === 'copper') || !L2.some((x) => x.what === 'troop' && x.motes > 0)) { fails.push('the beacon or the hatch did not answer in the body: ' + JSON.stringify(out.gains)); }
// Beat 3: the first fight on the map (the practice wave): Go, then the outlined challenge
await ev(`(()=>{const b=document.querySelector('#map .cats button[aria-pressed="true"]');if(b)b.click();return 1})()`); await wait(600);
s = await fa(); keep(s); out.go = await ev(`AtlasSea.press('fa-go').then(r=>r&&r.error||'ok')`);
await until("!!document.querySelector('[data-fa-next]')&&document.querySelector('[data-fa-next]').id==='bs-challenge'", 30000);
await ev(`AtlasSea.press('bs-challenge')`); await wait(1800); await shot('beat3-fight');
out.fight = await ev(`!!document.querySelector('#stage > dialog[open]')`);
for (let i = 0; i < 90; i++) { s = await fa(); if (['conquest', 'town', 'explore'].includes(s.step)) { break; } const n = await ev(`(()=>{const e=document.querySelector('#stage > dialog[open] [data-fa-next]');if(!e)return null;e.click();return e.textContent})()`); await wait(1000); }
if (!['conquest', 'town', 'explore'].includes((await fa()).step)) { fails.push('the practice fight did not move the tour on: ' + JSON.stringify(await fa())); }
await ev(`(document.querySelectorAll('#stage > dialog[open]').forEach(d=>d.close()),1)`); await wait(600);
s = await fa(); keep(s); if (s.step === 'conquest') { await wait(900); } out.heard = JSON.parse(await ev(`JSON.stringify(AtlasGameFeel.heard())`)); out.nearest = out.heard.find((t) => /^Nearest guardian/.test(t)) || null; out.realWin = s.step !== 'conquest';
// a practice that already freed a building (a real win) can pass the conquest beat before it is drawn: then nothing to name
if ((!out.realWin || 'conquest' in out.skipAt) && !/^Nearest guardian: .+, \d+ hex(es)?\.$/.test(out.nearest || '')) { fails.push('the conquest beat does not name the nearest guardian for screen readers: ' + out.nearest); }
// Beat 4: a first win and a first note (fixtures through the game's own state), answered large
if (!out.realWin) { await ev(`(()=>{const l=AtlasMapPainter.view().world.markList.filter(m=>m.fog);l[0].won=true;AtlasFirstAdventure.draw();return 1})()`); await wait(1600); }
const camN0 = await cam(); const hud = () => ev(`(()=>{const r=(q)=>{const e=document.querySelector(q);if(!e||!e.getClientRects().length)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)].join()};return {tide:r('#tb-lore'),quest:r('#tb-quest')}})()`); const hud0 = await hud();
await ev(`(()=>{const G=AtlasGuardianChallenges,l=AtlasMapPainter.view().world.markList.filter(m=>m.fog);G.seal('b:'+l[1].id+':'+l[1].q+','+l[1].r);return G.count()})()`); await wait(250); await shot('beat4-note');
const hud1 = await hud(); out.hud = [hud0, hud1]; out.popFlow = await ev(`(()=>{const p=document.getElementById('gf-pop');return p?{pos:getComputedStyle(p).position,inCard:!!p.closest('#fa'),chips:p.children.length}:null})()`);
// the card may grow with its own news line (acho_grammar #fa-news); the pop never takes a place in it, and the Tide and Quest buttons stay put
if (hud0.tide !== hud1.tide || hud0.quest !== hud1.quest || !out.popFlow || !/^(absolute|fixed)$/.test(out.popFlow.pos) || out.popFlow.inCard) { fails.push('the note pop takes a place in the layout, or the Tide dots moved: ' + JSON.stringify({ hud: out.hud, pop: out.popFlow })); }
await wait(900); const camN1 = await cam(); out.camera = [camN0, camN1];
if (camN0.join() !== camN1.join()) { fails.push('the juice moved the camera (free camera stolen): ' + JSON.stringify(out.camera)); }
await wait(500); const L3 = await logOf(); out.note = L3.find((x) => x.what === 'note') || null; out.win = L3.find((x) => x.what === 'win') || null;
out.noteLive = await ev(`document.getElementById('gf-live').textContent`);
if (!(out.win && out.win.tier === 'large' && out.note && out.note.words === '+1 note · 1 of 5' && out.note.flight === true && out.note.motes > 0)) { fails.push('the first win or note does not answer large: ' + JSON.stringify({ win: out.win, note: out.note })); }
out.heard = JSON.parse(await ev(`JSON.stringify(AtlasGameFeel.heard())`)); if (!out.heard.some((t) => /^Seal won\. Notes 1 of 5\.$/.test(t))) { fails.push('screen readers do not hear the seal: ' + JSON.stringify(out.heard)); }
// Beat 6 and 7: horizon, then the story takes the hand
s = await fa(); keep(s);
out.endLoop = []; for (let i = 0; i < 6; i++) { s = await fa(); keep(s); out.endLoop.push(s.step + ':' + s.shown + ':' + s.next); if (s.hidden) { break; } if (s.step === 'town' || s.step === 'explore') { if (s.step === 'explore') { await wait(400); await shot('beat6-horizon'); } await ev(`AtlasSea.press('fa-ok')`); await wait(900); } else { await wait(600); } }
const L4 = await logOf(); out.horizon = L4.find((x) => x.what === 'horizon') || null;
if (!out.horizon) { fails.push('the horizon beat did not light the Lab line'); }
out.handoff = await ev(`(AtlasStoryPath&&AtlasStoryPath.draw(),{tour:localStorage.getItem('preceptoros.tour'),story:!!document.getElementById('sp')&&!document.getElementById('sp').hidden})`);
if (!(out.handoff && out.handoff.tour === 'done' && out.handoff.story)) { fails.push('the tour does not hand off to the story: ' + JSON.stringify(out.handoff)); }
// the juice keeps the frame rate
out.fps = await ev(`(async()=>{const count=(ms)=>new Promise(r=>{let n=0;const t=performance.now();const f=()=>{n++;if(performance.now()-t<ms)requestAnimationFrame(f);else r(n)};requestAnimationFrame(f)});
  const idle=await count(1500);const G=AtlasGuardianChallenges,l=AtlasMapPainter.view().world.markList.filter(m=>m.fog);setTimeout(()=>G.seal('b:'+l[2].id+':'+l[2].q+','+l[2].r),50);setTimeout(()=>{l[3].won=true},400);
  const busy=await count(1500);return {idle,busy}})()`);
if (!(out.fps && out.fps.busy >= 0.85 * out.fps.idle)) { fails.push('the juice drops the frame rate: ' + JSON.stringify(out.fps)); }
// Calm: the same gains, answered still
await ev(`(AtlasAccessKit.state().motion||AtlasAccessKit.toggle('motion'),1)`); await wait(300);
await ev(`(()=>{const G=AtlasGuardianChallenges,l=AtlasMapPainter.view().world.markList.filter(m=>m.fog);G.seal('b:'+l[4].id+':'+l[4].q+','+l[4].r);return 1})()`); await wait(1200); await shot('calm-note');
const L5 = await logOf(); out.calm = L5.filter((x) => x.what === 'note').pop() || null;
if (!(out.calm && out.calm.still === true && out.calm.motes === 0 && out.calm.flight === 'still' && out.calm.flash === false && out.calm.sound === 'quiet' && /notes? · \d of 5/.test(out.calm.words))) { fails.push('under Calm the note still moves, flashes or sounds: ' + JSON.stringify(out.calm)); }
// Skip at every beat; Skip ends it; a reload does not replay it
out.skipEvery = Object.entries(out.skipAt);
if (!out.skipEvery.length || out.skipEvery.some(([, v]) => !v)) { fails.push('Skip was not at hand at every beat: ' + JSON.stringify(out.skipAt)); }
await ev(`(AtlasFirstAdventure.resume(),1)`); await wait(500); await ev(`(document.getElementById('fa-skip').click(),1)`); await wait(400);
out.skip = await ev(`({tour:localStorage.getItem('preceptoros.tour'),hidden:document.getElementById('fa').hidden})`);
await cmd('Page.reload'); await until("!!window.AtlasFirstAdventure", 20000); await wait(1500);
out.reload = await ev(`({tour:localStorage.getItem('preceptoros.tour'),hidden:!document.getElementById('fa')||document.getElementById('fa').hidden})`);
if (!(out.skip.tour === 'skipped' && out.skip.hidden && out.reload.tour === 'skipped' && out.reload.hidden)) { fails.push('Skip does not end the tour, or a reload replays it: ' + JSON.stringify({ skip: out.skip, reload: out.reload })); }
if (errors.length) { fails.push('page errors: ' + errors.slice(0, 3).join(' | ')); }
ws.close(); chrome.close(); server.close();
console.log(JSON.stringify({ piece: 'welcome-tour', sabotage: SAB || null, viewport: [W, H], out }));
if (fails.length) { console.error((SAB ? 'SABOTAJE ' + SAB + ' ' : '') + 'welcome_tour_browser: RED\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('welcome_tour_browser: green');
setTimeout(() => process.exit(0), 100);
