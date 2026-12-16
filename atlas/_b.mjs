import { createServer } from 'node:http'; import { readFileSync, writeFileSync } from 'node:fs'; import { resolve, extname } from 'node:path';
import { launchChrome } from './chrome_launch.mjs';
const PUBLIC = new URL('../public/', import.meta.url).pathname, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const server = createServer((q, s) => { try { let n = new URL(q.url, 'http://l').pathname; if (n.endsWith('/')) n += 'index.html'; if (n === '/sw.js') { s.writeHead(404); s.end(); return; } const f = resolve(PUBLIC, '.' + n); s.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f)); } catch { s.writeHead(404); s.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const chrome = launchChrome(0); let t = null; for (let i = 0; i < 70 && !t; i++) { await wait(200); try { t = await (await fetch('http://127.0.0.1:' + await chrome.debugPort() + '/json')).json(); } catch {} }
const ws = new WebSocket(t.find((x) => x.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let seq = 0; const P = new Map(); ws.addEventListener('message', (e) => { const x = JSON.parse(e.data); if (x.id && P.has(x.id)) { P.get(x.id)(x); P.delete(x.id); } });
const cmd = (m, p = {}) => new Promise((r) => { const id = ++seq; P.set(id, r); ws.send(JSON.stringify({ id, method: m, params: p })); });
const shot = async (name) => { const s = await cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync('/tmp/x/biz/' + name + '.png', Buffer.from(s.result.data, 'base64')); };
const [W, H] = (process.env.WH || '1280,800').split(',').map(Number);
await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
if (process.env.RM) { await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); }
await cmd('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/business/' }); await wait(2500);
for (const id of (process.env.IDS || 'top,catalog,model-nav0,read,solar,integrate').split(',')) {
  if (id === 'top') { await cmd('Runtime.evaluate', { expression: 'scrollTo(0,0)' }); } else if (id.startsWith('ev-')) { await cmd('Runtime.evaluate', { expression: `document.querySelector('#${id.slice(3)} .mc-evidence').scrollIntoView({block:'center'})` }); } else { await cmd('Runtime.evaluate', { expression: `document.getElementById('${id}').scrollIntoView({block:'start'})` }); }
  await wait(1200); await shot('m-' + W + (process.env.RM ? '-rm' : '') + '-' + id);
}
ws.close(); chrome.close(); server.close();
