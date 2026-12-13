// Reef halls (Sovereign 2026-12-13: «me encantaría que hicieses más edificios, como el grande de la foto; dales el perfil
// que cuadre con el juego»). The node's town hall (town_plan.js hall) is the model: hexagonal tiers with ink outlines and
// lit faces, a roof, lit windows and a lantern. Each landmark kind of the reef city gets its own hall in that style:
//   hostel        · Driftwood Inn     · three stacked tiers, round portholes, a cone-shell roof and a pennant
//   coliseum      · Coral Ring        · a low ring wall of arches round a sand floor, two watch posts
//   choir         · Shell Choir       · a hall under a ribbed scallop dome, sound rings above it
//   workshop      · Rack Forge        · a squat forge and two vent chimneys breathing ember bubbles
//   tower         · Babel             · a slim three-tier lighthouse, a spire and its light
//   agora         · Native Terraces   · three terraces of table coral stepping up to a kelp fan
//   customs       · MCP Gate          · two gate towers under one arch, the passage between them
//   visitor-house · Visitor's Rest    · a small cottage under a cone-shell roof, one round window
//   doctor        · the Lab           · a round hall under a glass dome, a pearl of light inside
// House bands only (front-door seals as the map already tones each kind, neutral ink and paper, gold windows); an NPC's
// hall is grey and dark, as the plain prisms were. Pure drawing: no clock, no random numbers, no I/O.
(function (root) {
  'use strict';
  var KINDS = { hostel: 'Driftwood Inn', coliseum: 'Coral Ring', choir: 'Shell Choir', workshop: 'Rack Forge', tower: 'Babel',
    agora: 'Native Terraces', customs: 'MCP Gate', 'visitor-house': "Visitor's Rest", doctor: 'the Lab' };
  // Pure: grey(rgb) → the same light as one grey (an NPC's hall).
  function grey(c) { var l = Math.round(c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11); return [l, l, l]; }
  // Pure: spec(kind) → the hall's plan: tiers [radius, height] in hex steps, and its roof. Measured by the cases file.
  var SPEC = {
    hostel: { tiers: [[0.7, 0.62], [0.56, 0.5], [0.42, 0.42]], roof: 'cone', win: 'port', flag: 1 },
    coliseum: { tiers: [[0.92, 0.36]], roof: 'ring', win: 'arch' },
    choir: { tiers: [[0.76, 0.66]], roof: 'scallop', win: 'tall' },
    workshop: { tiers: [[0.8, 0.5]], roof: 'chimneys', win: 'tall' },
    tower: { tiers: [[0.5, 0.8], [0.38, 0.7], [0.28, 0.6]], roof: 'spire', win: 'port' },
    agora: { tiers: [[0.9, 0.22], [0.66, 0.22], [0.42, 0.22]], roof: 'fan', win: 'none' },
    customs: { tiers: [[0.8, 0.3]], roof: 'gate', win: 'none' },
    'visitor-house': { tiers: [[0.56, 0.44]], roof: 'cone', win: 'port' },
    doctor: { tiers: [[0.72, 0.5]], roof: 'glass', win: 'tall' }
  };
  function spec(kind) { return SPEC[kind] || null; }
  // Pure: height(kind) → how tall the hall stands, in hex steps (for the cases and the label's place).
  function height(kind) { var s = SPEC[kind]; if (!s) { return 0; } return s.tiers.reduce(function (a, t) { return a + t[1]; }, 0) + ({ cone: 0.5, spire: 0.9, scallop: 0.55, glass: 0.5, gate: 0.9, chimneys: 0.6, fan: 0.5, ring: 0.1 })[s.roof]; }

  // draw(g, kind, x, y, step, sq, H, tone, fog, lit) → true when drawn. (x, y) the cell top's centre; step one hex in px.
  function draw(g, kind, x, y, step, sq, H, tone, fog, lit) {
    var S = SPEC[kind]; if (!S || !g || !H || step < 9) { return false; }
    var T = H.T, F = T.FRONT_DOOR, paper = H.rgbOf(T.NEUTRAL.paper), inkc = H.rgbOf(T.NEUTRAL.ink), ink = H.css(inkc), L = lit || 1;
    var wall = H.mix(H.rgbOf(F[tone] || F.cyan), paper, 0.45), roof = H.mix(H.rgbOf(F[tone] || F.cyan), inkc, 0.12);
    var gold = H.rgbOf(F['PROPUESTA.base'] || T.NEUTRAL.paper), dark = H.shade(paper, 0.5);
    if (fog) { wall = grey(wall); roof = grey(roof); gold = dark; }
    var light = function (c, k) { return H.css(H.shade(c, k * L)); };
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = Math.max(1, step * 0.035);
    function ring(cx, cy, rad) { var P = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; P.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a) * sq]); } return P; }
    function prism(cx, cy, rad, h, col) {
      var P = ring(cx, cy, rad);
      for (var i = 0; i < 6; i++) { var A = P[i], E = P[(i + 1) % 6]; if ((A[1] + E[1]) / 2 < cy) { continue; }
        g.fillStyle = light(col, A[0] + E[0] < 2 * cx ? 0.95 : 0.72); g.beginPath(); g.moveTo(A[0], A[1] - h); g.lineTo(E[0], E[1] - h); g.lineTo(E[0], E[1]); g.lineTo(A[0], A[1]); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = light(col, 1.1); g.beginPath(); P.forEach(function (p, j) { g[j ? 'lineTo' : 'moveTo'](p[0], p[1] - h); }); g.closePath(); g.fill(); g.stroke();
      return cy - h;
    }
    function windows(cy, rad, h, kind2) { // on the two front faces, below the tier's top
      if (kind2 === 'none') { return; }
      g.fillStyle = H.css(gold); [-0.5, 0.5].forEach(function (s) {
        var wx = x + s * rad * 0.8, wy = cy + rad * sq * 0.55 - h * 0.6;
        g.beginPath();
        if (kind2 === 'port') { g.arc(wx, wy, Math.max(1.2, rad * 0.13), 0, 7); }
        else if (kind2 === 'arch') { var aw = rad * 0.14; g.moveTo(wx - aw, wy + h * 0.3); g.lineTo(wx - aw, wy); g.arc(wx, wy, aw, Math.PI, 0); g.lineTo(wx + aw, wy + h * 0.3); g.closePath(); }
        else { g.rect(wx - rad * 0.07, wy - h * 0.18, rad * 0.14, h * 0.4); }
        g.fill(); g.stroke();
      });
    }
    function dome(cx, cy, rx, ry, col) { g.fillStyle = light(col, 1); g.beginPath(); g.moveTo(cx - rx, cy); for (var i = 0; i <= 16; i++) { var a = Math.PI + Math.PI * i / 16; g.lineTo(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); }
    function lamp(cx, cy, r) {
      if (!fog) { var gl = g.createRadialGradient(cx, cy, 1, cx, cy, r * 5); gl.addColorStop(0, H.css(gold.concat(200))); gl.addColorStop(1, H.css(gold.concat(0))); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, r * 5, 0, 7); g.fill(); }
      g.fillStyle = H.css(gold); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
    }
    // a soft shadow on the seabed, then the tiers from the ground up
    g.fillStyle = H.css(inkc.concat(46)); g.beginPath(); g.ellipse(x + step * 0.1, y + step * sq * 0.3, step * S.tiers[0][0] * 1.25, step * S.tiers[0][0] * sq, 0, 0, 7); g.fill();
    var top = y, cols = [wall, H.shade(wall, 1.05), H.shade(wall, 1.1)];
    if (S.roof === 'gate') { // two towers and an arch: the passage stands on the cell's middle
      [-1, 1].forEach(function (sd) { var t = prism(x + sd * step * 0.5, y, step * 0.28, step * 0.9, wall); dome(x + sd * step * 0.5, t, step * 0.24, step * 0.2, roof); });
      g.fillStyle = light(roof, 1); g.beginPath(); g.moveTo(x - step * 0.36, y - step * 0.62); g.quadraticCurveTo(x, y - step * 1.12, x + step * 0.36, y - step * 0.62);
      g.lineTo(x + step * 0.36, y - step * 0.5); g.quadraticCurveTo(x, y - step * 0.92, x - step * 0.36, y - step * 0.5); g.closePath(); g.fill(); g.stroke();
      lamp(x, y - step * 0.98, step * 0.06); g.restore(); return true;
    }
    S.tiers.forEach(function (t, i) { var rad = step * t[0], h = step * t[1], base = top; top = prism(x, top, rad, h, cols[i % 3]); windows(base, rad, h, i === 0 && S.roof === 'tall' ? 'tall' : S.win); });
    var r = step * S.tiers[S.tiers.length - 1][0];
    if (S.roof === 'cone') { g.fillStyle = light(roof, 1); g.beginPath(); g.moveTo(x - r * 0.98, top); g.lineTo(x, top - step * 0.5); g.lineTo(x + r * 0.98, top); g.closePath(); g.fill(); g.stroke();
      for (var w = 1; w <= 2; w++) { g.beginPath(); g.moveTo(x - r * 0.98 * (1 - w / 3), top - step * 0.5 * w / 3); g.lineTo(x + r * 0.98 * (1 - w / 3), top - step * 0.5 * w / 3); g.stroke(); } // the shell's whorls
      if (S.flag) { var fy = top - step * 0.9; g.beginPath(); g.moveTo(x, top - step * 0.5); g.lineTo(x, fy); g.stroke(); g.fillStyle = H.css(fog ? dark : H.rgbOf(F.cyan)); g.beginPath(); g.moveTo(x, fy); g.lineTo(x + step * 0.28, fy + step * 0.08); g.lineTo(x, fy + step * 0.16); g.closePath(); g.fill(); g.stroke(); } }
    else if (S.roof === 'spire') { dome(x, top, r * 0.95, r * 0.6, roof); g.fillStyle = light(roof, 0.9); g.beginPath(); g.moveTo(x - r * 0.3, top - r * 0.5); g.lineTo(x, top - step * 0.9); g.lineTo(x + r * 0.3, top - r * 0.5); g.closePath(); g.fill(); g.stroke(); lamp(x, top - r * 0.55, step * 0.07); }
    else if (S.roof === 'scallop') { var ry = step * 0.55; dome(x, top, r * 0.98, ry, roof);
      for (var k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(x, top); g.lineTo(x + Math.sin(k / 3.6 * 1.45) * r * 0.95, top - Math.cos(k / 3.6 * 1.45) * ry); g.stroke(); } // the shell's ribs
      if (!fog) { g.strokeStyle = H.css(gold.concat(150)); [0.28, 0.42].forEach(function (s) { g.beginPath(); g.arc(x, top - ry - step * 0.05, step * s, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }); } }
    else if (S.roof === 'glass') { var gr = step * 0.5; g.fillStyle = H.css(H.mix(H.rgbOf(F.cyan), paper, 0.4).concat(150)); g.beginPath(); g.moveTo(x - r * 0.9, top); for (var j = 0; j <= 16; j++) { var a = Math.PI + Math.PI * j / 16; g.lineTo(x + r * 0.9 * Math.cos(a), top + gr * Math.sin(a)); } g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - r * 0.45, top - gr * 0.86); g.lineTo(x - r * 0.45, top); g.moveTo(x + r * 0.45, top - gr * 0.86); g.lineTo(x + r * 0.45, top); g.stroke();
      lamp(x, top - gr * 0.4, step * 0.09); }
    else if (S.roof === 'chimneys') { [[-0.32, 0.62], [0.26, 0.46]].forEach(function (c) { var cx = x + c[0] * step, ch = c[1] * step, t2 = prism(cx, top - step * 0.04, step * 0.14, ch, H.shade(roof, 0.9));
        if (!fog) { g.fillStyle = H.css(gold.concat(170)); [0.1, 0.22, 0.36].forEach(function (d, n) { g.beginPath(); g.arc(cx + (n % 2 ? 0.04 : -0.03) * step, t2 - d * step, (0.03 + n * 0.012) * step, 0, 7); g.fill(); }); } }); }
    else if (S.roof === 'fan') { g.strokeStyle = light(fog ? dark : H.mix(H.rgbOf(F['LIVE.base'] || F.cyan), inkc, 0.2), 1); g.lineWidth = Math.max(1, step * 0.05);
      for (var f = -2; f <= 2; f++) { g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x + f * step * 0.08, top - step * 0.3, x + f * step * 0.16, top - step * 0.5); g.stroke(); } }
    else if (S.roof === 'ring') { var rr = step * S.tiers[0][0] * 0.72; g.fillStyle = light(H.mix(paper, gold, 0.25), 0.95); g.beginPath(); g.ellipse(x, top, rr, rr * sq, 0, 0, 7); g.fill(); g.stroke(); // the sand floor
      [-1, 1].forEach(function (sd) { var t = prism(x + sd * step * 0.78, y - step * 0.05, step * 0.13, step * 0.62, H.shade(wall, 0.95)); lamp(x + sd * step * 0.78, t - step * 0.06, step * 0.045); }); }
    g.restore(); return true;
  }
  var api = { KINDS: KINDS, SPEC: SPEC, spec: spec, height: height, draw: draw, grey: grey };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.AtlasReefHalls = api;
  // install(): wrap map_chunks' building() once (as capital_art.js does): a landmark of the reef city that is open, not the
  // Capital's, not a dwelling and not a far dot stands as its hall; everything else goes through untouched.
  function install() {
    var LM = root.AtlasMapChunks; if (!LM || LM.reefHalls) { return !!LM; }
    var b = LM.building; LM.reefHalls = true;
    LM.building = function (g, m, x, top, o, H) {
      var C = root.AtlasOwCalm, LS = root.AtlasLanternsea;
      if (!m || m.capital || !SPEC[m.id] || (m.won && !m.fog) || !o || !o.corner || !(o.k * 48 > 12) || (C && C.locked && C.locked(m)) || (m.fog && LS && LS.dwelling && LS.dwelling(g, m, x, top, o))) { return b.apply(this, arguments); }
      var sx = 0, sy = 0; o.corner.forEach(function (q) { sx = Math.max(sx, Math.abs(q[0])); sy = Math.max(sy, Math.abs(q[1])); });
      if (sx > 0 && draw(g, m.id, x, top, sx * 0.92, Math.min(1, sy / sx), H, m.tone, !!m.fog, o.lit)) { return; }
      return b.apply(this, arguments);
    };
    var MP = root.AtlasMapPainter, ow = root.AtlasOpenworldView && root.AtlasOpenworldView(); if (MP && MP.resetCache) { MP.resetCache(); } if (ow && ow.redraw) { ow.redraw(); } // rebake with the halls
    return true;
  }
  if (!install()) { var tries = 0, t = root.setInterval(function () { if (install() || ++tries > 40) { root.clearInterval(t); } }, 250); }
})(typeof window !== 'undefined' ? window : globalThis);
