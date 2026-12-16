// help.js · «PreceptorOS Help» (SHOWCASE-HELP-1216, Sovereign via Dots): a compact help window, bottom right on Business,
// closed when the page loads. In one window: a written presentation of the project, short answers that point to each
// part of the page, and «Try a model», where the existing browser test lives (the one #trial: moved here, never copied;
// its scripts load only when it is opened, and its weights only after its own consent).
// Honesty: every answer here is fixed text written by us, labelled so. Queen, the intended presenter, is not connected
// to this page (no approved connection exists for the web): nothing here is Queen, and the Map guide in the test is a
// different, small comparative model. Voice: only after a press, only with a voice of this device (localService); no
// microphone, ever. Keyboard: the launcher opens it and focus goes to its heading; Escape or Close shuts it and focus
// returns to whatever opened it. Not modal: the page stays usable behind it. No network, no storage, no clock.
(function (root) {
  'use strict';
  var doc = root.document, trial = doc.getElementById('trial'), tryS = doc.getElementById('try');
  if (!doc.body || doc.getElementById('ph')) { return; }
  // The answers: written text, short, each pointing at the section of the page that says it in full.
  var TOPICS = [
    ['what', 'What is PreceptorOS?', 'PreceptorOS builds local-first software from a solar-first workshop in Lisbon. This page is the business side; OpenWorld, the other door, is a public game on the same evidence.', '#main', 'The start of this page'],
    ['offer', 'What do you offer?', 'Custom software and specialised models for one workflow of yours, which you can run privately on your own machines.', '#offer', 'What we offer'],
    ['method', 'How do you build?', 'One task, one reference to beat, one evaluation on held-out cases, one documented delivery with its limits.', '#method', 'How we build'],
    ['governance', 'How do you govern AI?', 'Explicit limits, traceability and a person who decides. Every figure is measured, with its unit and source, or it says NO_DATA.', '#governance', 'AI governance'],
    ['benchmarks', 'What have you measured?', 'Five dated tests, each with its question, method, sample, result and what it does not show, and a link to the public evidence.', '#benchmarks', 'Benchmarks'],
    ['loratelier', 'What is LoRAtelier?', 'LoRAtelier is the app in our workshop where small local models are trained and compared. This page shows only what it chooses to publish: the records below, read now from its public register. None is shown as current here, because approval is checked elsewhere; the Map guide\'s test runs only under «Try a model».', '#catalog', 'Loratelier, the proof'],
    ['workflow', 'How do I start?', 'Tell us one workflow: what goes in, what a good result is, and how you check it today. We start from there.', '#integrate', 'Bring us a workflow']
  ];
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function button(cls, text) { var b = el('button', cls, text); b.type = 'button'; return b; }

  var launch = button('ph-launch', 'PreceptorOS Help'); launch.id = 'ph-open';
  launch.setAttribute('aria-expanded', 'false'); launch.setAttribute('aria-controls', 'ph');
  var box = el('section', 'ph'); box.id = 'ph'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'false'); box.setAttribute('aria-labelledby', 'ph-h');
  var head = el('div', 'ph-head'), h = el('h2', 'ph-h', 'PreceptorOS Help'); h.id = 'ph-h'; h.tabIndex = -1;
  var close = button('ph-close', 'Close'); close.setAttribute('aria-label', 'Close PreceptorOS Help');
  head.appendChild(h); head.appendChild(close);
  var body = el('div', 'ph-body'), log = el('ol', 'ph-log'); log.setAttribute('aria-label', 'Conversation');
  var live = el('p', 'ph-live'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  var chips = el('div', 'ph-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Ask about');
  var trySlot = el('div', 'ph-try'); trySlot.hidden = true;
  body.appendChild(log); body.appendChild(trySlot); body.appendChild(chips);
  box.appendChild(head); box.appendChild(body); box.appendChild(live);
  doc.body.appendChild(box); doc.body.appendChild(launch);

  // The one test moves here; its section keeps the explanation, the limits and a door to this window.
  if (trial && tryS) {
    trySlot.appendChild(trial);
    var door = el('p', 'ph-door'), open = button('biz-primary ph-door-b', 'Open the test in PreceptorOS Help');
    open.addEventListener('click', function () { show(open); ask('try'); });
    door.appendChild(open); tryS.insertBefore(door, tryS.querySelector('.tr-h'));
  }

  function voice() {
    var S = root.speechSynthesis; if (!S || !S.getVoices) { return null; }
    var vs = S.getVoices().filter(function (v) { return v.localService; });
    return vs.filter(function (v) { return /^en/.test(v.lang || ''); })[0] || vs[0] || null;
  }
  function speak(text) {
    var v = voice();
    if (!v) { live.textContent = 'Read aloud: no voice on this device works without the network, so nothing was read.'; return; }
    var u = new root.SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; root.speechSynthesis.cancel(); root.speechSynthesis.speak(u);
  }
  // say(text, link) → one written message in the log, labelled as written text, with Read aloud and its section.
  function say(text, href, label) {
    var li = el('li', 'ph-msg'); li.appendChild(el('p', 'ph-who', 'PreceptorOS · written text')); li.appendChild(el('p', 'ph-text', text));
    var row = el('p', 'ph-row'), r = button('ph-b', 'Read aloud'); r.addEventListener('click', function () { speak(text); }); row.appendChild(r);
    if (href) { var a = el('a', 'ph-link', label || 'Open the section'); a.href = href; row.appendChild(a); }
    li.appendChild(row); log.appendChild(li); live.textContent = text;
    body.scrollTop = body.scrollHeight;
    return li;
  }
  // register(li) → the LoRAtelier public register under the message (loratelier.js, loaded now; two same-origin files).
  function register(li) {
    var box = el('div', 'ph-register'); box.textContent = 'Reading the register…'; li.appendChild(box);
    function go() { root.AtlasLoRAtelier.load().then(function (p) { box.textContent = ''; box.appendChild(root.AtlasLoRAtelier.render(doc, p)); live.textContent = p.ok ? p.entries.map(root.AtlasLoRAtelier.line).join(' ') : (p.why || 'NO_DATA'); body.scrollTop = body.scrollHeight; }); }
    if (root.AtlasLoRAtelier) { go(); return; }
    var sc = doc.createElement('script'); sc.src = '/assets/loratelier.js'; sc.onload = go; sc.onerror = function () { box.textContent = 'NO_DATA · the register could not be read now.'; }; doc.head.appendChild(sc);
  }
  function you(text) { var li = el('li', 'ph-msg ph-you'); li.appendChild(el('p', 'ph-who', 'You')); li.appendChild(el('p', 'ph-text', text)); log.appendChild(li); }
  function ask(id) {
    if (id === 'try') {
      you('Try a model');
      say('Here is the test. It is the small Map guide, a comparative model, run on your device; nothing is downloaded until you press its button. In our own evaluation it chose A every time it answered and got 2 of 12 right, so read it as a test, not as advice.');
      trySlot.hidden = false;
      if (root.AtlasTrialLoad) { root.AtlasTrialLoad(); }
      root.setTimeout(function () { trySlot.scrollIntoView({ block: 'start' }); }, 0);
      return;
    }
    var t = TOPICS.filter(function (x) { return x[0] === id; })[0]; if (!t) { return; }
    you(t[1]); var msg = say(t[2], t[3], t[4]);
    if (id === 'loratelier') { register(msg); }
  }
  TOPICS.concat([['try', 'Try a model']]).forEach(function (t) {
    var b = button('ph-chip' + (t[0] === 'try' ? ' ph-chip-try' : ''), t[1]); b.dataset.topic = t[0];
    b.addEventListener('click', function () { ask(t[0]); }); chips.appendChild(b);
  });

  var opener = null, greeted = false;
  function show(from) {
    opener = from || launch; box.hidden = false; launch.setAttribute('aria-expanded', 'true'); doc.documentElement.classList.add('ph-on');
    if (!greeted) { greeted = true; say('Hello. This is a written guide to PreceptorOS: fixed text, not a live model. Queen, our presenter, is not connected to this page yet. Choose a question below, or try a model.'); }
    h.focus();
  }
  function hide() {
    box.hidden = true; launch.setAttribute('aria-expanded', 'false'); doc.documentElement.classList.remove('ph-on');
    if (root.speechSynthesis && root.speechSynthesis.cancel) { root.speechSynthesis.cancel(); }
    var back = opener && doc.contains(opener) ? opener : launch; back.focus(); opener = null;
  }
  launch.addEventListener('click', function () { if (box.hidden) { show(launch); } else { hide(); } });
  close.addEventListener('click', hide);
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); hide(); } });
  // The page's own «Try» links open the window at the test (the section stays for reading).
  [].forEach.call(doc.querySelectorAll('a[href="#try"].biz-primary'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); show(a); ask('try'); });
  });
  root.AtlasHelp = { show: show, hide: hide, ask: ask, TOPICS: TOPICS };
}(window));
