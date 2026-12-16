// crab_svg.mjs · the blue crab of the mark with volume, from the same strokes as the app icon (SOLAR-D2-WEB-SHELL-01,
// Sovereign via Dots, 2026-12-16). The flat crab every page shows is the app icon itself (icon-192.png: one face for
// every icon, Sovereign 2026-11-14); this writes only its volume twin, same geometry and frame:
//   public/assets/crab-volume.svg  the same crab with volume: a shadow under it, light on the shell and claws, a deeper
//                                  pool, and its parts in layers (data-depth) so brand.js can part them under the
//                                  pointer. Fetched only after the person presses «Volume».
//   node atlas/emblem/crab_svg.mjs            → says what would change
//   node atlas/emblem/crab_svg.mjs --write    → writes the file
//   node atlas/emblem/crab_svg.mjs --check    → exits 1 if what is published is not what this generates
// Colours come from the recorded crab (comic_tokens via crab_body.js); nothing is painted by hand. Deterministic.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const POSE = { raise: 0.75, open: 0.85 }; // the emblem's pose (bin/icons_from_emblem.py POSES.emblema)
const rec = JSON.parse(execFileSync('node', [ROOT + 'atlas/emblem/crab_strokes.mjs', JSON.stringify([POSE])], { encoding: 'utf8' }));
const ops = rec.drawings[0];
const rgb = (s) => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(s); return [1, 2, 3].map((i) => parseInt(m[i], 16)); };
const hex = (c) => '#' + c.map((v) => ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2)).join('');
const mix = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k);
const n = (v) => (Math.round(v * 10) / 10).toString(); // a tenth of a unit in a 100-unit tile: below a device pixel up to 1000 px

// The frame: a 100 × 100 tile, the pool 96 wide, the crab 78 % of the pool, a touch low (bin/icons_from_emblem.py).
const xs = ops.flatMap((o) => o.subs.flatMap((s) => s.pts.map((p) => p[0]))), ys = ops.flatMap((o) => o.subs.flatMap((s) => s.pts.map((p) => p[1])));
const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
const D = 96, k = D * 0.78 / (x1 - x0), ox = 50 - (x0 + x1) / 2 * k, oy = 50 - (y0 + y1) / 2 * k + D * 0.03;
const P = (p) => n(ox + p[0] * k) + ' ' + n(oy + p[1] * k);
const pool = hex(mix(rgb(rec.cyan), rgb(rec.paper), 0.55)), rim = hex(mix(rgb(rec.sea), rgb(rec.ink), 0.35));
const ink = rec.ink, paper = rec.paper;

function path(o) {
  return o.subs.filter((s) => o.op === 'stroke' || s.pts.length > 2).map((s) => 'M' + s.pts.map(P).join('L') + (s.closed || o.op === 'fill' ? 'Z' : '')).join('');
}
function shape(o, extra) {
  const a = o.alpha < 1 ? ' opacity="' + n(o.alpha) + '"' : '';
  if (o.op === 'fill') { return '<path d="' + path(o) + '" fill="' + o.color + '"' + a + (extra || '') + '/>'; }
  return '<path d="' + path(o) + '" fill="none" stroke="' + o.color + '" stroke-width="' + n(Math.max(1, o.width * k)) + '" stroke-linecap="round" stroke-linejoin="round"' + a + (extra || '') + '/>';
}
// Parts by where they sit: legs (strokes below and beside the shell), claws (top corners), eyes (dark and light dots up
// top), shell (the rest). Only the volume file groups them; the flat file keeps the painter's order exactly.
function part(o) {
  const pts = o.subs.flatMap((s) => s.pts), cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const w = Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0]));
  if (o.op === 'stroke' && cy > -10 && Math.abs(cx) > 5 && w < 12) { return 'legs'; }
  if (Math.abs(cx) > 11 && cy < -12) { return 'claws'; }
  if (cy < -12 && Math.abs(cx) <= 11 && w < 9) { return 'eyes'; }
  return 'shell';
}
// the shell's own blues (not the ink rims, not the paper eyes): where light and shade fall
const isBlue = (c) => { const [r, g, b] = rgb(c); return b > r + 40 && b > 150 && r < 150; };
const DEPTH = { legs: 0.4, shell: 1, claws: 1.6, eyes: 1.9 };

const head = (title, body) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="' + title + '">' + body + '</svg>\n';
const flat = head('PreceptorOS blue crab',
  '<circle cx="50" cy="50" r="' + n(D / 2 - 1.7) + '" fill="' + pool + '" stroke="' + rim + '" stroke-width="' + n(D * 0.035) + '"/>' + ops.map((o) => shape(o)).join(''));

const groups = { legs: [], shell: [], claws: [], eyes: [] };
ops.forEach((o) => groups[part(o)].push(o));
const lit = hex(mix(rgb(paper), rgb(rec.cyan), 0.2));
const vol = head('PreceptorOS blue crab, in volume',
  '<defs>' +
  '<radialGradient id="pool" cx="42%" cy="36%" r="70%"><stop offset="0" stop-color="' + hex(mix(rgb(pool), rgb(paper), 0.5)) + '"/><stop offset=".7" stop-color="' + pool + '"/><stop offset="1" stop-color="' + hex(mix(rgb(pool), rgb(rec.sea), 0.6)) + '"/></radialGradient>' +
  '<radialGradient id="shine" cx="34%" cy="26%" r="62%"><stop offset="0" stop-color="' + lit + '" stop-opacity=".85"/><stop offset=".45" stop-color="' + lit + '" stop-opacity=".18"/><stop offset="1" stop-color="' + lit + '" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="' + ink + '" stop-opacity="0"/><stop offset="1" stop-color="' + ink + '" stop-opacity=".42"/></linearGradient>' +
  '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
  '</defs>' +
  '<circle cx="50" cy="50" r="' + n(D / 2 - 1.7) + '" fill="url(#pool)" stroke="' + rim + '" stroke-width="' + n(D * 0.035) + '"/>' +
  '<ellipse cx="50" cy="' + n(oy + y1 * k + 1.5) + '" rx="' + n((x1 - x0) * k * 0.42) + '" ry="5" fill="' + ink + '" opacity=".28" filter="url(#soft)" data-depth="0"/>' +
  ['legs', 'shell', 'claws', 'eyes'].map((g) => '<g data-part="' + g + '" data-depth="' + DEPTH[g] + '">' +
    groups[g].map((o) => shape(o)).join('') +
    (g === 'shell' || g === 'claws' ? groups[g].filter((o) => o.op === 'fill' && isBlue(o.color)).map((o) => shape({ ...o, color: 'url(#shine)', alpha: 1 }) + shape({ ...o, color: 'url(#under)', alpha: 1 })).join('') : '') +
    '</g>').join(''));

const OUT = { 'public/assets/crab-volume.svg': vol }; // `flat` is the icon's crab in SVG: kept for comparison, not published
const mode = process.argv[2] || '';
let stale = 0;
for (const [f, text] of Object.entries(OUT)) {
  let now = ''; try { now = readFileSync(ROOT + f, 'utf8'); } catch {}
  const same = now === text;
  if (!same) { stale++; }
  if (mode === '--write' && !same) { writeFileSync(ROOT + f, text); }
  console.log((same ? 'same    ' : mode === '--write' ? 'written ' : 'differs ') + f + ' · ' + Buffer.byteLength(text) + ' B');
}
if (mode === '--check' && stale) { console.log('crab_svg: RED · published SVG is not what the emblem generates'); process.exit(1); }
