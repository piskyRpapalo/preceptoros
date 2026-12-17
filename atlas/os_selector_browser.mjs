import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome } from './chrome_launch.mjs';
const ROOT=fileURLToPath(new URL('../public/',import.meta.url));
const SAB=process.env.SABOTAJE||'',errors=[],results=[],outside=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(p,msg)=>{if(!p)errors.push(msg)};
let srv,ch,ws,id=0;const pend=new Map();
try{
 srv=createServer((req,res)=>{
  try{
   let path=decodeURIComponent(new URL(req.url,'http://local').pathname);
   if(path.endsWith('/'))path+='index.html';
   const file=resolve(ROOT,'.'+path);if(!file.startsWith(resolve(ROOT))){res.writeHead(403);res.end();return;}
   let body=readFileSync(file);
   if(path==='/get-the-app/index.html'&&SAB==='fake-msi')body=Buffer.from(String(body).replace('href="/business/"','href="https://example.test/fake.msi"'));
   const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
   res.writeHead(200,{'content-type':types[extname(file)]||'text/plain','cache-control':'no-store'});res.end(body);
  }catch{res.writeHead(404);res.end();}
 });await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+srv.address().port,cdpPort=9620+(process.pid%70);
 ch=launchChrome(cdpPort);let pages;
 for(let i=0;i<80&&!pages&&!ch.failure();i++){await wait(125);try{pages=await(await fetch('http://127.0.0.1:'+cdpPort+'/json')).json();}catch{}}
 if(!pages)throw Error(ch.diagnostic());
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
 ws.addEventListener('message',m=>{
  const x=JSON.parse(m.data);
  if(x.id&&pend.has(x.id)){pend.get(x.id)(x);pend.delete(x.id)}
  if(x.method==='Runtime.exceptionThrown')errors.push('JavaScript exception');
  if(x.method==='Network.requestWillBeSent'){let u=x.params.request.url;if(u.startsWith('http')&&!u.startsWith(origin))outside.push(u)}
 });
 const cd=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async source=>{const r=await cd('Runtime.evaluate',{expression:source,awaitPromise:true,returnByValue:true});return r.result?.result?.value};
 await cd('Runtime.enable');await cd('Page.enable');await cd('Network.enable');
 for(const width of [390,420,1280]){
  await cd('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<600});
  await cd('Page.navigate',{url:origin+'/get-the-app/'});
  let ready=false;for(let n=0;n<120&&!ready;n++){await wait(80);ready=!!await ev('document.readyState==="complete" && !!document.getElementById("retired-downloads")')}
  ok(ready,width+' page not loaded');if(!ready)continue;
  const got=JSON.parse(await ev(`JSON.stringify((()=>{const nav=document.querySelector('[aria-label="Public destinations"]');return {links:[...nav.querySelectorAll('a')].map(a=>[a.getAttribute('href'),a.offsetWidth,a.offsetHeight]),overflow:document.documentElement.scrollWidth>innerWidth};})())`));
  ok(got.links.map(x=>x[0]).join() === '/business/,/models/catalog.json,/openworld/',width+' incorrect public destinations');
  ok(got.links.every(x=>x[1]>=44&&x[2]>=44),width+' small touch target');
  ok(!got.overflow,width+' horizontal overflow');
  await ev(`document.querySelector('[aria-label="Public destinations"] a').focus()`);
  ok(await ev(`document.activeElement?.closest('[aria-label="Public destinations"]') !== null`),width+' keyboard focus');
  if(got.links[0][0]==='/business/'){
    await cd('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
    await cd('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    for(let n=0;n<30&&!await ev('location.pathname==="/business/"');n++) await wait(50);
    ok(await ev('location.pathname==="/business/"'),width+' Enter failed');
  }
  results.push({width,links:got.links});

 }
 ok(outside.length===0,'unexpected third-party network on page load');
 console.log(JSON.stringify({piece:'distribution-3os-browser',sabotage:SAB||null,receipt:errors.length?'ROJO':'VERDE',results,unexpected_external:outside.length,errors}));
}catch(e){errors.push(String(e));console.log(JSON.stringify({piece:'distribution-3os-browser',receipt:'ROJO',errors}))}
finally{try{ws?.close()}catch{}try{await ch?.close()}catch{}try{srv?.close()}catch{}}
if(errors.length)process.exitCode=1;
