// WEB-FOUR-DOORS-01: the homepage has exactly four main actions, each honest, offline on open, with no fake /app link.
// Offline and deterministic: reads the page and the scripts on disk; the sabotages prove the checker rejects each lie.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
const gate=createRequire(import.meta.url)('../public/game/launch_gate.js');
const release=JSON.parse(read('public/release.json'));
const INSTALLER=/(?:\.apk\b|github\.com[^\s'"<>]+\/releases\/download\/|\/install\.(?:sh|ps1)\b)/i;

// Returns the list of breaches (empty = clean). `html` is the homepage, `js` the scripts it loads.
export function violations(html, js) {
  const out = [];
  // Since 2026-12-13 (Sovereign: the app is no longer part of the game) the homepage carries no install or guide links;
  // three_actions.js and create_companion.js keep their laws for /get-the-app/, where they still serve.
  const row = (html.match(/<nav aria-label="Installation and guides"[\s\S]*?<\/nav>/) || [''])[0];
  const actions = [...row.matchAll(/<a id="([a-z-]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
  if (/OpenWorld Today/.test(html) || /id="(native-app-cta|dayd-download|ta-update|dayd-companion)"/.test(html)) out.push('the app is still offered on the homepage');
  if (/dayd-building|#building-draft/i.test(html)) out.push('building proposal is on the landing');
  if (actions.length) out.push('unexpected installation or guide links: ' + JSON.stringify(actions));
  if (/href="\/app(\.html)?\/?"/.test(html) || /<a [^>]*>\s*(Open the app|Open PreceptorOS app)/i.test(html)) out.push('a link to a public /app exists');
  if (/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|navigator\.sendBeacon)\b/.test(js.companion)) out.push('Create Companion makes a network request');
  // An affirmative claim only: «is registered» / «has been registered». «Not registered until…» is the honest sentence.
  if (/\b(is|was|has been|are|now)\s+(now\s+)?(registered|registrad[oa])\b/i.test(js.companion_text || '')) out.push('Create Companion claims a registration');
  if (!js.companion.includes('Nothing was sent') || !js.companion.includes('NO_DATA')) out.push('Create Companion does not say nothing is sent or what is NO_DATA');
  if (INSTALLER.test(html + js.three)) out.push('retired APK or installer offer');
  if (!js.companion.includes("e.key === 'Escape'")) out.push('Create Companion cannot be closed with Escape');
  if (!js.three.includes('Public app downloads have been retired.') || !js.three.includes('Use only your existing trusted installation and retain local data.')) out.push('APP update lacks trusted instructions or may destroy local data');
  // No network access or destructive update through dormant OS choices.
  if (/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket)\b|(?:localStorage|sessionStorage)\s*\.\s*(?:clear|removeItem)\s*\(/.test(js.three)) out.push('unauthorized network or destructive update');
  if (/hexelion/i.test(html + js.three + js.companion)) out.push('the public product promises Hexelion');
  if (/Not measured yet/.test(html)) out.push('the old "Not measured yet" block is still on the homepage');
  return out;
}

const html = read('public/community/index.html');
const js = { three: read('public/assets/three_actions.js'), companion: read('public/assets/create_companion.js'), companion_text: read('public/assets/create_companion.js') };

test('the landing offers no app and the download scripts keep their honest laws', () => {
  assert.deepEqual(violations(html, js), []);
});

test('the script lists are cached so the offline copy has the same panel', () => {
  assert.ok(read('public/sw-listas.js').includes("'/assets/create_companion.js'"));
});

test('sabotage: an extra guide link, a public /app link, a network call and a false registration are rejected', () => {
  const fifth = html.replace('<section id="new-game"', '<nav aria-label="Installation and guides"><a id="ta-extra" href="/get-the-app/">Extra</a></nav>\n<section id="new-game"');
  assert.notEqual(fifth, html, 'extra-link sabotage must change the install guides');
  const link = html.replace('<p class="go">', '<p class="go"><a href="/app/">Open the app</a> ');
  const net = { ...js, companion: js.companion + '\nfetch("https://example.invalid/x");' };
  const lie = js.companion.replace('Nothing was sent.', 'Nothing was sent. Your companion is registered.');
  const claim = { ...js, companion: lie, companion_text: lie };
  const wrongUpdate = { ...js, three: js.three.replace("update: { lines: ['Use only your existing trusted installation and retain local data.'] }", "update: { lines:['Update now'],link:['/get-the-app/hostile.apk','Download APK'] }") };
  assert.notEqual(wrongUpdate.three, js.three, 'the update sabotage must change the route');
  assert.ok(violations(html, wrongUpdate).some((v) => /retired APK/.test(v)), 'wrong APK update route not caught');
  assert.ok(violations(fifth, js).some((v) => /unexpected installation/.test(v)), 'extra link not caught');
  assert.ok(violations(link, js).some((v) => /public \/app/.test(v)), 'public /app link not caught');
  assert.ok(violations(html, net).some((v) => /network/.test(v)), 'network call not caught');
  assert.ok(violations(html, claim).some((v) => /registration/.test(v)), 'false registration not caught');
});

// Exercise the actual dormant OS picker in a small offline DOM: no assumption
// that a retired app CTA remains reachable on the real public landing.
function renderChoices(source) {
 const ids=new Map();
 class El {constructor(tag='div'){this.tagName=tag;this.children=[];this.textContent='';this.hidden=false;this.events={};this.attrs={};} append(...x){this.children.push(...x)} replaceChildren(){this.children=[]}get lastChild(){return this.children.at(-1)} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,f){this.events[k]=f} querySelector(){return null} focus(){} }
 const get=id=>{if(!ids.has(id))ids.set(id,new El());return ids.get(id)};
 const noNetwork=()=>{throw Error('network forbidden')}; const ctx={document:{getElementById:get,createElement:t=>new El(t)},window:{PreceptorPwa:{instalada:()=>false,instalable:()=>false}},navigator:{},addEventListener(){},fetch:noNetwork,XMLHttpRequest:noNetwork,WebSocket:noNetwork};
 vm.runInNewContext(source,ctx);const result=[];
 for(const mode of ['get','update']){
  get(mode==='get'?'ta-app':'ta-update').events.click();
  for(const os of ['android','ubuntu','windows']){
   get('ta-panel').events.change({target:{name:'ta-os',value:os}});
   const scan=e=>[e,...e.children.flatMap(scan)];const nodes=scan(get('ta-out'));
   result.push({mode,os,text:nodes.map(n=>n.textContent).join(' '),links:nodes.filter(n=>n.tagName==='a').map(n=>n.href)});
  }
 }
 return result;
}
test('all six dormant get/update OS render paths offer no installer; forged metadata cannot enable native or model lanes',()=>{
 const rows=renderChoices(js.three);assert.equal(rows.length,6);
 for(const r of rows){assert.deepEqual(r.links,[]);assert.match(r.text,r.mode==='get'?/Public app downloads have been retired/:/retain local data/);assert.doesNotMatch(r.text,INSTALLER)}
 for(const os of ['android','linux','windows','ios','mac'])for(const android of [release.native,{...release.native,url:'https://example.invalid/evil.apk',publicado:true}]){
  const v=gate.vista({os,android,pwa:{instalable:true},cerebros:[{id:'fixture',sha256:null}],carga:[]});assert.deepEqual(gate.valida(v),[]);assert.equal(v.carriles[0].boton.activo,true);assert.equal(v.carriles[1].boton.activo,false);assert.equal(v.carriles[2].boton.activo,false);
 }
 const bad=js.three.replace("get: { lines: ['Public app downloads have been retired.'] }","get: { lines:['Download now'],link:['/get-the-app/evil.apk','Download'] }");assert.notEqual(bad,js.three);assert.ok(renderChoices(bad).some(r=>r.links.some(x=>INSTALLER.test(x))));assert.ok(violations(html,{...js,three:bad}).some(v=>/retired APK/.test(v)));
 assert.ok(violations(html,{...js,three:js.three+'\nlocalStorage.clear();'}).some(v=>/destructive update/.test(v)));
});
