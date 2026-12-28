// APP-WEB-DOOR R4 · owner 2026-12-28: public app downloads retired. Historical
// checksums prove past bytes, not a current offer. No credentials or network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import worker from '../worker/index.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(path.join(ROOT,p),'utf8');
const html=read('public/get-the-app/index.html'), RELEASE=JSON.parse(read('public/release.json'));
const APK_SHA='8db3176a20ed973dab1f28642972bb97ab1ccd70ddbc7cf95f7a44affc7c4d8b';
const NATIVE_SHA='f0ba5f9349231310514c83a91ba2410df8e0420494182940be9bf6adf0fd2a09';
const PRIVATE=/(127\.0\.0\.1|localhost|\b10\.\d+\.\d+\.\d+|\b192\.168\.\d+\.\d+|\b100\.\d+\.\d+\.\d+|\/api\/|21434)/i;
const OFFER=/(?:\.apk(?:\b|%2e)|\/releases\/download\/|(?:^|\/)install\.(?:sh|ps1)(?:\b|$))/i;
const POSITIVE=/\b(?:node is live|registered remotely|approved automatically|a local AI is included|your (?:node|companion) is registered|automatically registers|Windows (?:is |was )?tested|Android installs the PreceptorOS app)\b/i;
const attrs=s=>[...s.matchAll(/\b(href|src|action|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].map(m=>[m[1].toLowerCase(),m[2]??m[3]??m[4]]);
function decoded(x){try{return decodeURIComponent(x)}catch{return x}}
export function violations(page, release){
 const out=[]; const n=release.native||{}, a=release.android||{};
 if(!page.includes('id="retired-downloads"')||!page.includes('We no longer offer a downloadable PreceptorOS application.'))out.push('retirement notice missing');
 for(const [k,v] of attrs(page)){
  const u=decoded(v);if(OFFER.test(u))out.push('public installer link');
  if(k!=='href' && (/^(?:https?:|\/\/|data:|blob:)/i.test(u)||u.startsWith('javascript:')))out.push('external asset/endpoint');
  if(k==='href' && /^\/app(?:\/|\.html|$)/i.test(u))out.push('public app promotion');
 }
 if(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?:https?:|\/\/)|<link\b[^>]*href=["'](?:https?:|\/\/)[^>]*rel=["']stylesheet["']/i.test(page))out.push('external stylesheet');
 if(PRIVATE.test(decoded(page)))out.push('private address or API route');
 if(POSITIVE.test(page)||/\b(?:node registration is automatic|public MINI includes a model)\b/i.test(page))out.push('false registration or model/LIVE claim');
 if(!page.includes('visiting never registers or approves a node')||!page.includes('nothing has been submitted, registered or published'))out.push('registration boundary absent');
 if(!page.includes('Keep your existing trusted origin and local data.')||!page.includes('Do not clear storage or identity keys to force an update.')||!page.includes('This public site does not inspect, install or update software on your device.'))out.push('trusted update boundary absent');
 if(n.estado!=='RETIRED'||n.publicado!==false||'url' in n||'source_url' in n||n.sha256!==NATIVE_SHA||n.bytes!==123715732||n.package!=='org.preceptoros.app')out.push('forged native publication or fingerprint');
 if(a.assets?.[0]?.nombre!=='PreceptorOS-android-1.0.1.apk'||a.assets[0].sha256!==APK_SHA||a.assets[0].bytes!==1340742||a.assets.some(x=>'url' in x||'source_url' in x))out.push('historical APK fingerprint or new offer');
 for(const u of ['/business/','/models/catalog.json','/openworld/'])if(!attrs(page).some(([k,v])=>k==='href'&&v===u))out.push('missing public destination '+u);
 return out;
}
test('retired page, exact historical fingerprints, no public or private installer paths',()=>assert.deepEqual(violations(html,RELEASE),[]));
async function workerRetires(w){
 let hits=0; const env={ASSETS:{fetch(){hits++;return new Response('asset')}}};
 for(const method of ['GET','HEAD'])for(const name of ['PreceptorOS-android-1.0.1.apk','PreceptorOS-android-0.3.1-v24.apk','unknown.apk']){
  const r=await w.fetch(new Request('https://preceptoros.org/get-the-app/'+name,{method}),env);if(r.status!==302||r.headers.get('location')!=='https://preceptoros.org/get-the-app/#retired-downloads')return false;
 }
 return hits===0&&(await w.fetch(new Request('https://preceptoros.org/app/'),env)).status===200&&hits===1;
}
test('no APK physical public offer and old GET/HEAD URLs always redirect without asset bytes',async()=>{
 const walk=d=>readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[x.name]);
 assert.ok(!walk(path.join(ROOT,'public')).some(x=>/\.apk$/i.test(x)));assert.ok(await workerRetires(worker));
 // Mutate only a local in-memory Worker module; imports resolve to the exact
 // original local files, no public traffic, and the same checker must fail.
 const original=read('worker/index.js');const bad=original.replace("if ((request.method === 'GET' || request.method === 'HEAD') &&", "if (false && (request.method === 'GET' || request.method === 'HEAD') &&");assert.notEqual(bad,original);
 const isolated=bad.replace(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+pathToFileURL(path.resolve(ROOT,'worker',p)).href+"'");
 const m=await import('data:text/javascript;base64,'+Buffer.from(isolated).toString('base64'));assert.equal(await workerRetires(m.default),false);
});
// Actual current SW fetch handler, with old cached APK present: no intercept
// or cache lookup. This is not a claim about a browser still running pre-retirement code.
function swRefusesCache(source){
 const handlers={};let intercepted=0,cacheHits=0;
 const ctx=vm.createContext({URL,Request,Response,Date,console,importScripts(){},self:{location:{origin:'https://preceptoros.org'},addEventListener(k,f){handlers[k]=f}},caches:{open(){cacheHits++;throw Error('old APK cache accessed')}},fetch(){throw Error('real network forbidden')}});
 try{vm.runInContext(source,ctx);handlers.fetch({request:new Request('https://preceptoros.org/get-the-app/PreceptorOS-android-1.0.1.apk'),respondWith(){intercepted++},waitUntil(){}});return intercepted===0&&cacheHits===0}catch{return false}
}
test('new controller never serves stale APK cache; removed retirement guard fails the checker',()=>{
 const source=read('public/sw.js');assert.ok(swRefusesCache(source));
 const bad=source.replace(/^.*if \(\/\^\\\/get-the-app\\\/[^\n]+return;.*$/m,'');assert.notEqual(bad,source);assert.equal(swRefusesCache(bad),false);
 assert.doesNotMatch(read('public/sw-listas.js'),/\.apk["']/i);
});
test('sabotage detects restored public APK, installer, private API, fake LIVE, registration, external script and destructive update',()=>{
 for(const [injection,reason] of [['<a href="/get-the-app/false.apk">Download</a>','public installer'],['<a href="/get-the-app/install.sh">Install</a>','public installer'],['<a href="http://127.0.0.1:8740/app">Private</a>','private address'],['<p>Node is live; your companion is registered.</p>','false registration'],['<script src="https://example.invalid/a.js"></script>','external asset'],['<script>fetch("http://'+[192,168,0,1].join('.')+'/api/x")</script>','private address']])assert.ok(violations(html+injection,RELEASE).some(x=>x.includes(reason)),reason);
 for(const [old,repl] of [['Do not clear storage or identity keys to force an update.','Clear storage and identity keys now.'],['We no longer offer a downloadable PreceptorOS application.','Download the app now.']]){const bad=html.replace(old,repl);assert.notEqual(bad,html);assert.ok(violations(bad,RELEASE).length)}
 for(const patch of [{publicado:true},{estado:'LIVE'},{url:'https://example.invalid/false.apk'},{sha256:'fake'}])assert.ok(violations(html,{...RELEASE,native:{...RELEASE.native,...patch}}).some(x=>x.includes('forged native')));
});
