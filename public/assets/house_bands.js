// house_bands.js · the two doors and Loratelier take their colours from the house vocabulary, never from raw
// literals (VT9 sweep): comic_tokens.js gives ink, paper, ocean and cyan; comic_accents.js gives vermilion and comic
// yellow. This writes them as CSS variables on <html>; without it the sheets fall back to system colours.
(function (root) {
  'use strict';
  var T = root.AtlasComicTokens, A = root.AtlasComicAccents, s = root.document && root.document.documentElement.style;
  if (!s || !T || !T.NEUTRAL) { return; }
  var N = T.NEUTRAL, ac = (A && A.ACCENTS) || {}, v = (ac.vermilion || {}).bands || {}, y = (ac['comic yellow'] || {}).bands || {};
  var set = { '--ink': N.ink, '--paper': N.paper, '--ocean': N.ocean, '--cyan': N.cyan, '--sun': y.base, '--sun-glow': y.brillo, '--red': v.base, '--red-deep': v.sombra };
  Object.keys(set).forEach(function (k) { if (set[k]) { s.setProperty(k, set[k]); } });
}(window));
