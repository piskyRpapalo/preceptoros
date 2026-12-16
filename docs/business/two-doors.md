# Two doors: Business and Community

Sovereign commission of 2026-12-15 («CLAUDE CODE · PRECEPTOROS WEB · BUSINESS + COMMUNITY»), built as a candidate on branch `business/intro-loratelier`. Merge and deploy need the Sovereign's decision on this exact head.

## Route map

| Route | What it is | Status |
|---|---|---|
| `/` | The two doors: Business and OpenWorld, both in the first screen. One stylesheet (`/assets/doors.css`), no script, no video, no motion of its own. | New |
| `/business/` | Loratelier, the professional face. One promise, «Try a model» as the first action, the catalog by function, how to read a card, the topics, and integration through approved public links. | New |
| `/community/` | The game's landing exactly as it was at `/` (New game · five crabs · the mounted world), plus a closed «From the LAB» panel that draws the same model cards. | Moved from `/` |
| `/openworld/` and every deep route | Unchanged. Nothing is put in front of a visitor who arrives on a deep route. | Unchanged |
| `/models/catalog.json` | The one public model contract (`preceptoros.model-card/1`). | New |

Other changes that follow from the move:

- PWA `start_url` is now `/community/`, so an installed app still opens the game.
- The service worker precaches `/community/`, `/business/` and their assets through the landing list in `sw-listas.js`. `/community/` is a critical shell route next to `/`, `/openworld/` and `/get-the-app/`.
- `sitemap.py` announces both new pages.
- `llms.txt` describes the two doors.
- The nine language portals still answer 301 to `/`. `/play/` still answers 301 to `/openworld/`.

## One contract, two faces

A card is model id + version + task + evaluation version + receipt. Its four states are never merged:

1. listed;
2. verified in the LAB;
3. reproducible demo with a receipt;
4. live demo available.

Both faces draw cards with the same module, `public/assets/model_card.js`, which reads the same file. That module holds the only card logic, and it adds no datasets and no metrics of its own. Business mounts it on load. Community mounts it only when «From the LAB» opens. Reading a card never touches the crab, the map or the visit.

Energy is shown in separate rows:

- inference energy;
- training energy;
- a note that separates energy observed at the rack from Wh attributable to one run.

Each row reads `NO_DATA (cause)` until someone measures it.

### Cards in this cut

**NAV0, version 2026-12-15**

| Field | Value |
|---|---|
| Architecture | Dense network 2→32→32→5 |
| Parameters | 1,317 |
| Checkpoint | 8.09 kB |
| LAB result | 878/881 |
| Deterministic rule | 881/881 |
| Verdict | The rule wins. NAV0 is a shadow guide to compare against, never a replacement for the rule. |
| Receipt | SHA-256 of the checkpoint, `cec0a51c…9b9ffc` |
| Reproducible demo | Not available: weights and evaluation set not published |
| Live demo | Not available: no authorized public node |

Provenance: the owner's LAB relay of 2026-12-15, read with the Sovereign's direction from the owner's local Pre-centro. Only the public numbers and the digest are published. Host names, disk paths, services and ports stay private.

**Map guide, version 20261109-Q4_K_M**

| Field | Value |
|---|---|
| Model | SmolLM2-135M-Instruct with a LoRA adapter, Q4_K_M |
| Size | 105,453,984 bytes in five chunks |
| Runs on | The visitor's CPU, through wllama |
| Score | 19/32 against the base model's 2/32 |
| LAB verification | Not verified: the score is declared by the manifest and was not re-run in the LAB |
| Reproducible demo | Available in `/openworld/`, with the receipt `/models/web-node/manifest.json` |
| Live demo | Not available: it runs only in the visitor's browser |
| Release rights of the tuned weights | NO_DATA: not reviewed |

## What was reused from the old LoRAtelier

| Piece | Status | What happened to it |
|---|---|---|
| The LoRAtelier name and the idea of comparing a base model with its adapter | Reused | It is the compared-with row of every card. |
| `data/loratelier_schema.json` (the old block contract: state, measured, contract) | Adapted | Its «measured or NO_DATA» rule became the card states. The schema itself is Spanish prose and is not served. |
| `public/models/web-node/manifest.json` | Reused as a receipt | Unchanged. |
| The old pages `benchmark.html`, `community.html`, `playground.html`, `profile.html` (only drafts remain in `translation_drafts/`) | Retired | Not revived. |
| Tests retired in `config/pruebas-retiradas.json` (for example «el loratelier compara base contra adaptador») | Retired | Not revived. |
| Non-native chatbots, downloads and the old chat flows | Retired | Not reactivated. `/chat/` and `/downloads/` are untouched. |

## Privacy and the network

The new pages fetch only same-origin files. The browser law records every request and fails if one leaves the origin. There is:

- no request to the rack, Pre-centro, Telemetry or a private endpoint;
- no form;
- no personal data;
- no new authority.

Integration goes through the public Mesa on GitHub and the LAB's benchmark guide.

`atlas/business/model_service_adapter.mjs` is a copy for a future public service and is neither served nor wired:

- It names two operations, `card` and `demo`, behind the frontier the site already declares (`https://api.preceptoros.org`).
- It answers `NO_DATA (no_authorized_public_node)` and opens no connection until a node is authorized.

## Tests

`atlas/business_doors_browser.mjs` checks, at 320×568, 360×740 and 1280×800:

- **The intro.** Both doors are in the first screen with their names and promises. Tab goes to the skip link, then Business, then OpenWorld. Nothing moves.
- **Business.** There is one h1 and «Try a model» is the first action. NAV0 says the rule wins, with both numbers. The guide says it is not verified. There are four separate states and no live claim. Energy reads NO_DATA. Every target is at least 44 px.
- **Community.** The landing is intact: five crabs, the door to `/openworld/` and its own canonical. Its cards carry the same contracts as Business, byte for byte.
- **Failure and privacy.** A missing catalog reads NO_DATA and draws no card. Nothing leaves the origin.

It has three sabotages, each RED: `vivo` (a catalog that claims a live NAV0), `dos_fuentes` (Community reads a second catalog) and `una_puerta` (the OpenWorld door below the fold).

`atlas/puros/model_card_cases.mjs` holds the pure laws:

- complete contracts;
- four states;
- NAV0's numbers;
- NO_DATA formatting;
- no private address or path in the catalog;
- the closed adapter.

`test_web.py`:

- `Puerta` follows the landing to `/community/`.
- `DosPuertas` holds the root: two doors, no script, one stylesheet, a canonical address for each door.

The six landing browser tests navigate to `/community/`.

## The page ceiling (signed)

`test_web.Estructura.test_maximo_ocho_paginas` allowed 10 content pages, and raising it needs a signature. The Sovereign signed the fourth amnesty in chat on 2026-12-15 (PR #1116): from 10 to 12, for `/business/` and `/community/`. The 13th page still needs a signature.

## Editorial finish of /business/ (Sovereign 2026-12-15)

- **Background that follows the scroll.** Each section names a tone (`paper`, `cyan`, `ocean`, `ink`). One `IntersectionObserver` in `business.js` writes the tone of the section in view on `<body>`, and `business.css` mixes it only from the house bands. The colour changes with a 0.6 s transition.
  - The tones run: paper for the promise, a soft cyan for the catalog and «Try a model», a soft ocean for «How to read a card», local models and telemetry, paper for solar-first operation and software, and ink inverted for Integration and the public Mesa.
  - With `prefers-reduced-motion: reduce` the background stays paper and nothing transitions. The index still marks the section in view.
- **Type.** Headlines use a geometric or grotesque system face at weight 800, tracking −0.02em, sized with `clamp()`. No web font is fetched. Card figures, digests, states and NO_DATA use a monospaced face with `tabular-nums`.
- **Layout.** A 12-column grid on desktop: a sticky section index on the left (columns 1–3) and the narrative on the right (columns 4–12). Below 900 px it collapses to one column. Every section has generous vertical air.
- **The shared card, on both faces.** It is a technical panel with a crisp ink edge, laid out in four parts:
  1. a header with the name, version and states;
  2. a direct comparison: one bar per side, each the share correct, with the winner named (for NAV0: «Deterministic rule · wins»);
  3. the spec in figures;
  4. a receipt footer with the digest shortened (`cec0a51c…9b9ffc`), the whole digest in its title and accessible name, and a native 44 px «Copy SHA-256» button that uses the Clipboard API with a spoken status.

  NO_DATA values wear their own dashed badge. The contract on each card (`data-contract`) did not change, so Community still matches Business byte for byte.
- **Laws.** `business_doors_browser` now also checks, at 1280×800:
  - the tone at the catalog is cyan and at Integration is ink, and the background differs between them;
  - the index is sticky and marks Integration when it is in view;
  - figures are monospaced with tabular numbers;
  - the comparison names the rule as the winner;
  - the digest is shortened, the whole one is available, and the copy button is 44 px;
  - NO_DATA is marked apart;
  - with reduced motion the background stays paper with no transition.

  New sabotage: `sin_calma` (reduced motion ignored) is RED.

## Instrument pass of /business/ (Sovereign 2026-12-16, «IDENTITY MOTION PASS»)

Motion here means instrumentation, not theatre. Every effect follows the same rules:

- It runs once, or it is tied to the scroll.
- Its easing is dry (`cubic-bezier(.16,1,.3,1)` or a short ease-out). There is no bounce, spring or loop.
- It only animates `transform`, `opacity` or `clip-path`.
- Its colours come only from the house bands.

Everything lives in `business.js`, which uses one passive scroll loop and a few `IntersectionObserver`s, and in the end of `business.css`. Nothing new is fetched.

| Effect | Behaviour | Under `prefers-reduced-motion: reduce` |
|---|---|---|
| Technical field | A fixed 1 px dot field in the ink band at about 14 % strength, drifting at 12 % of scroll speed (`translate3d`). | Hidden: the background is plain paper. |
| Reading bar | 2 px at the top, `scaleX` equal to the page's scroll progress. | Hidden. |
| Hero | When you scroll past it, the title settles to opacity 0.85 and scale 0.98, once. | Stays at rest. |
| Card print | Each card unclips from top to bottom in 320 ms, once. | Drawn at rest. |
| Evidence bars | Grow to the exact share already in the card (`scaleX(878/881)` and `scaleX(1)`) when the evidence enters view. | Drawn at their share at once. |
| Digest | The digest's real characters appear left to right in about 150 ms and end on the real short hash. No character is ever invented: the not-yet-shown ones read «·». | Shown at once. |
| Copy button | Unchanged: native, 44 px. | Unchanged. |
| How to read a card | The state at the reading line is lit (opacity 1 and a vermilion left edge); the others dim to 0.45 by opacity only, never by blur. | All at full opacity. |
| Pillar numerals 01–04 | Set large, they drift at most ±8 px against their text. | Still. |
| Solar-first (03) | A radial warmth mixed from comic yellow and soft cyan; its opacity is the section's visibility. | None. |
| Telemetry (02) | One hairline tick (`scaleX`, 150 ms) the first time the section enters. It is not a live sensor. | The hairline is drawn still. |
| Integration and Mesa | Unchanged: the ink tone, and the same links. | Paper. |

The bars now draw as `scaleX(share)` instead of a percentage width, using the card's exact share on both faces. The contract on each card is unchanged, so Community still matches Business byte for byte. A clipped card is invisible to `IntersectionObserver`, so the print is watched on the card's slot. When printing the page, every card and bar shows at rest.

The sticky index now collapses below 760 px (it was 900), so a 768 px tablet keeps it. Card content wraps inside a 320 px screen.

`business_doors_browser` now also checks:

- with motion allowed:
  - the field drifts with scroll and the reading bar grows;
  - the hero settles;
  - each card prints exactly once, including when you scroll back to it;
  - the bars land on the card's shares within 0.002;
  - the digest settles on the real short hash;
  - one legend state is lit, solar warms and telemetry ticks;
- at 768: the index is there and sticky, nothing scrolls sideways, and a real Tab shows a visible focus ring;
- at 320: nothing is wider than the screen;
- with reduced motion: there is no field, no bar and no live class, nothing is held back, and the bars sit at their shares.

There are two new sabotages: `campo_vivo` (the instruments run under reduced motion) and `barras_falsas` (every bar filled). Both are RED.

## How to retire this

1. Move `public/community/index.html` back to `public/index.html` and restore its canonical and `og:url`.
2. Delete:
   - `public/business/`;
   - `public/assets/doors.css`, `business.css`, `business.js`, `model_card.js`, `model_card.css`, `community_models.js`;
   - `public/models/catalog.json`.
3. Remove the «From the LAB» panel and its script line from the landing.
4. Restore `start_url` to `/`.
5. Revert the service-worker list, the sitemap rule, the `llms.txt` line, the test paths, the `DosPuertas` class and the gate step.
6. Reseal. `git revert` of this branch's commits does all of it.

## Story and Benchmarks (2026-12-16, PR #1117, for review)

- **Hero:** "Local software. Solar-first engineering. Human control." with the owner's lead. The first action is still *Try a model*; the second is *Bring us a workflow* (#integrate).
- **Story:** #offer (custom software, specialised models, private execution), #method (one task, one reference, one evaluation, one documented delivery), #governance (explicit limits, traceability, human supervision; no certification promised; "Measured or NO_DATA" stated as the rule of evidence).
- **Proof:** Loratelier keeps the shared catalog cards. A NAV0 note says 1,317 params, 878/881 vs 881/881 on the same set, the rule won, and that solar input without the grid was observed in one test but no Wh is attributable to the run.
- **#benchmarks:** five `details` cards in editorial order (NAV0 2026-12-15, Ollama 2026-11-11, Context Fusion 2026-11-20, TRAIN-01/H02 2026-11-23, Maxwell EOS 2026-11-23). Each has date, question, technique and control, sample, result, what it does not show, and a public evidence link. No ranking. A fold holds the second batch (M1–M4, TRAIN-02) and Theta as research in progress, not a result. Figures were checked against the public LAB clone. Links are plain outbound anchors: nothing is fetched on load.
- **#doors:** "Two doors, one proof": OpenWorld and Business point to the same card and evidence.
- **Visual:**
  - `.biz-sun`, a fixed radial light, is moved by scroll progress (transform only). It is a light, not a gauge, and is hidden under reduced motion.
  - The card print is now a 2 px ink scan line on `::after`. The card itself is never clipped or faded, so every word and figure stays readable while it waits.
- **Laws (business_doors_browser):**
  - No card hides content before printing.
  - The five benchmark cards are complete and in order, with LAB or catalog links.
  - A summary opens with the keyboard.
  - New sabotage `sin_limites`, which drops a card's limits, turns red.
- **Vocabulary exception, signed by the owner (2026-12-16 01:07):** "tokens/s" and "tokens" are allowed as a measurement unit in the Ollama benchmark card on /business/. The forbidden-word rule still applies everywhere else.

## Local-first cover, Business scene and test, OpenWorld nodes (2026-12-16, for review)

- **Words:**
  - `/` and `/business/` say «Local-first software. Solar-first engineering.»
  - The cover drops «honest workshop» and NO_DATA. Those causes stay in the cards and receipts.
  - Business's hero says no «play» or «challenge».
  - The call to action is «Try our locally crafted models».
- **Scene (`assets/solar_scene.js/.css`):**
  - A full-screen picture behind the text: dawn sky, two ridges, a horizon and three rows of panel silhouettes in depth.
  - As the page scrolls, the sun crosses its arc, a glint runs over the plates of the two nearer rows (clipped to them) and the rows part by depth.
  - Only SVG transforms change, and only with the scroll: no clock, no loop.
  - With reduced motion the scene is still, with the sun at rest.
  - Colours come from the text colour and the `--sun` band.
  - It measures nothing: it is not telemetry.
- **Business test (`assets/business_trial.js`):**
  - One routing request from the shared cases, run on this device by the same model and engine as OpenWorld (`game/node_trials.js` over `game/web_node_brain.js`).
  - The button names the exact download (the pinned manifest's bytes).
  - Nothing heavy is fetched before the click.
  - The result shows: the reply as written, how the rule read it, the expected answer, the time measured here, the answer's SHA-256 and the manifest receipt.
  - A device without WebAssembly or SHA-256 is told so, with no button and no result.
- **Nodes (`game/node_trials.js`, `game/node_panel.js`):**
  - `node-hostel-guide`: the Map guide, bounded tasks (locate a place, explain a clue), chosen from lists.
  - `node-coliseum-manifest`: harbour manifest game.
  - `node-doctor-riddle`: Tide riddles game.
  - **Why these buildings:** they stand in the Capital buildings open from the first visit (ow_calm `OPEN`). Choir, Customs and Agora are locked until conquests, so a tap on the map would not reach a node there.
  - **Access:** Places lists the three nodes; each goes to its building with the node focused. A tap on that building on the map opens the same building.
  - **Signed contract unchanged:** the node cards sit after each sheet's own list. `building_interiors.json` (8,192 B ceiling) and `town_actions.js` (4,096 B) stay as signed; `building_sheet.js` only marks the place it shows (`data-at`), at 7,997 of 8,000 B.
  - **Hostel:** its room shows a listening conch on a stone at the front desk. It is decoration only: the four pieces still match the four options.
  - **A round:**
    - decision, result, then rematch or next case;
    - the person answers first, then the model gets the same case;
    - the rule scores both and explains with the line from the lore.
  - **Scoring rules (the guide node is a bounded task, not a game, and has no score):**
    - a model that did not run is NOT RUN, 0 points;
    - no option in the reply, NO_DATA, several options, or an answer from the page instead of the model, all count as abstained, 0 points;
    - a letter it names counts, even when wrong.
  - Rounds live in page memory only: no progress, chat, core rules or routes change.
- **Laws:**
  - `atlas/local_first_nodes_browser.mjs` at 1280×800 and 390×844. Sabotages, each red: `pesos_antes`, `punto_falso`, `nodo_perdido`, `escena_viva`.
  - `atlas/puros/node_trials_cases.mjs`.
- **REAL=1 evidence (local, 2026-12-16):**
  - Business, case 1: the model wrote «Choose A, …», the rule read A, which is correct, in 19,005 ms.
  - Doctor riddle, case 1: the model wrote «A) Nos. 1 to 4 …», the rule read A, which is correct, in 30,082 ms.
  - Both keys are A. The earlier Customs case (key C) got «Choose A …» too. This looks like a bias towards A, not understanding: n = 3, not a measurement.
  - CI does not run REAL: NOT RUN there.
- **Signed exceptions this branch relies on:** «tokens/s» on the Ollama card (owner, 2026-12-16 01:07).

## Web shell 01: the PreceptorOS mark (SOLAR-D2-WEB-SHELL-01, 2026-12-16, local branch for review)

- **Placement.** The cover, Business and OpenWorld carry one link home, top left: the blue crab and «PreceptorOS».
  - On OpenWorld, `brand.js` builds it (loaded by `beauty_hud.js`): the page has 4 bytes left under map_wide_browser's 8,192 B budget, so its HTML is unchanged.
  - On the map it is a chip under the bar on phones and beside the centred bar from 1100 px.
  - Its name is visible from 1440 px and always in the link's accessible name.
- **The crab.**
  - The flat crab is the app icon itself (`icon-192.png`), as the signed rule of 2026-11-14 asks: one face for every icon, no `mark.svg`.
  - `atlas/emblem/crab_svg.mjs` writes its volume twin, `crab-volume.svg`, from the same recorded strokes: shadow, light on the shell, a deeper pool, and parts in depth layers.
  - `atlas/puros/crab_svg_cases.mjs` fails if the published file drifts from the generator.
- **Volume.** «Volume» (cover and Business) fetches the volume crab only when pressed.
  - The pointer turns it up to 12° and parts its layers by depth; pressing again brings the flat crab back.
  - With reduced motion the button is hidden and the crab stays flat.
- **Focus.** Keyboard focus and hover share one rule.
- **Initial load** (gzip, before any input, 390×844, same method on main):

  | Page | Main (B) | Branch (B) | Increase (B) | Budget (B) |
  |---|---|---|---|---|
  | Cover | 39,048 | 42,239 | +3,191 | +3,584 |
  | Business | 44,920 | 48,105 | +3,185 | +3,584 |
  | OpenWorld | 598,593 | 601,754 | +3,161 | +3,584 |

- **Law.** `atlas/web_shell_browser.mjs` runs at 320, 390 and 1280. Sabotages, each red: `foco_mudo`, `volumen_temprano`, `logo_ancho`, `sin_calma`.

## SOLAR-D3 · time × actions, determinism, access (2026-12-16, for review)

- **Timeline** (`assets/timeline.js/.css`). Every step a person starts is a span on the page's own monotonic clock (`performance.now`, ms since the page opened). The steps are the manifest read, download and check, each question to the model, reading the reply, and each node round.
  - Each span ends as done, NO_DATA (with its cause) or NOT RUN. Nothing is estimated or sent anywhere.
  - One state, three views (the Acho rule):
    - **eyes:** a list with one bar per step, scaled to the slowest;
    - **ears:** a polite live line, plus «Read aloud» with a voice of this device only (`localService`), because a network voice would send the words away;
    - **machines:** `AtlasTimeline.list()` and «Download as JSON» (`preceptoros.timeline/1`, made locally).
  - Nothing depends on a pointer, on animation or on voice: every control is a keyboard button, every state is also text, and with reduced motion the bars are drawn at their length.
- **Business test.**
  - Four written steps (Consent → Download and check → Run on this device → Read by the rule). None moves on its own.
  - «Read the result aloud».
  - «Check the stored model»: the bytes kept in CacheStorage are hashed again against the manifest.
  - «Evaluate all six, in both orders»: 12 runs, each request as given and with its destinations reversed. It counts letters and compares destinations, to see whether the model follows the meaning or a letter (position bias). It is stoppable and announced step by step.
- **Nodes.** Every model step in the node panels is a span; a round with no model is a NOT RUN span. Each result has «Read aloud».
- **Determinism** (`game/web_node_brain.js`): every question now starts from an empty prompt cache (`cache_prompt: false`).
  - Measured on this engine:

    | Run | Prompt cache | sha of the reply |
    |---|---|---|
    | Same question, second time (after another question) | kept | 06104ffe… then 562410270a… (differs) |
    | Same question, twice | empty | 06104ffe…, 06104ffe… (identical) |

  - Cost: about 10 s more per repeated question on a laptop CPU.
  - The weights are not rebuilt: their bytes, chunks and SHA-256 stay as pinned, so every receipt stays valid. Determinism came from the runtime, not from the chunks.
- **The Preceptor's «!»** now has 14 px of margin, so its pulse (scale 1.12) stays inside the scene. Its x went from 6.88 px at worst to ≥ 11 px measured; `openworld_experience_browser` passed 3/3.
- **Showcase rule (P0-WEB-RELEVO-1216).** No hardware or internal names outside dated Benchmarks. Two served mentions were reworded: «the rack» in Business's legend and a device name in an engine comment.
- **Law.** `atlas/timeline_browser.mjs`. Sabotages, each red: `tiempo_inventado`, `voz_remota`, `paso_solo`.
- **REAL evaluation (local, 2026-12-16, laptop CPU, «Evaluate all six, in both orders»):**
  - Result: 2 of 12 correct and 2 abstained. Letters chosen: A 10, B 0, C 0, D 0. Same destination in both orders: 0 of 5 pairs.
  - Each run took 18–24 s; the whole evaluation took 239 s. «Check the stored model»: 7 of 7 pieces match, in 354 ms.
  - Reading: on this task the Map guide answers «A» whatever the request. Its two «correct» answers are the cases whose key is A. This is position bias, not understanding.
  - The page now lets anyone see this for themselves. The catalog's figures are unchanged (not this package's to change).
- **The Business test loads near its section** (`business.js`). It starts when `#try` comes within 600 px, when focus enters it or when `#try` is linked; until then it shows one line saying so.
  - Business's initial load measured 54,676 B gzip with the test eager, over web_shell's budget of 48,504 B: the law caught it.
  - Deferred, it is now 39,947 B, below main before the shell (44,920 B).

## SHOWCASE-HELP-1216 · PreceptorOS Help, node seals, conquest houses (2026-12-16, for review)

- **«PreceptorOS Help»** (`assets/help.js/.css`, Business only). A launcher sits bottom right, closed at load.
  - **Size.** The window is about a quarter of a phone's screen (clamp(264 px, 62 vw, 340 px) × min(52 vh, 460 px); full width minus 12 px at 320 px). On a computer it is 420 px × min(60 vh, 560 px). It sits inside the safe area and scrolls inside.
  - **Content.** It presents the project, gives short answers that point to each section, and offers «Try a model».
  - **The test.** «Try a model» shows the existing browser test: the one `#trial`, moved into the window, never copied.
    - Its scripts load only then (`AtlasTrialLoad`), and its weights only after its own consent.
    - The «Try» section keeps its text and limits, plus a button that opens the window at the test.
  - **Labels.** Every answer is labelled «PreceptorOS · written text».
  - **Queen (BLOCKED, documented).** Queen is the intended presenter, but no approved connection exists for the web. So nothing here is labelled Queen, the window says it is not a live model, and the Map guide is named as a different, comparative model. No rack, remote route or permission was added.
  - **Voice.** «Read aloud» only after a press, with local voices only; there is no microphone.
  - **Keyboard and screen readers.** Enter opens it with focus on its heading. Escape or Close shuts it and focus returns to what opened it (the launcher or the hero's «Try»). The accessibility tree names it a dialog «PreceptorOS Help».
  - **Reduced motion.** It appears without moving.
- **Map guide.** It is labelled everywhere as a comparative test model, with the 2026-12-16 evaluation (A every time it answered, 2 of 12 right): in Help, in the Business limits and in every node panel. It is not retrained.
- **Node seals.**
  - Each node has an Acho harmonic table: Hostel [[1,10,10,0],[3,3,2,0]], Coliseum [[1,10,10,0],[5,4,3,8]], Doctor [[1,10,10,0],[7,3,4,16]].
  - The same table is drawn as its seal (`sealPath`, as `acho_bestiary` draws a wave) in Places, on the node card and in the panel.
  - It is heard through `acho_sonify` on a new AudioContext, only when «Listen to its seal» is pressed. With no sound module or no audio output, it says NO_DATA with its cause.
- **Conquest houses.** The Choir, Customs and Agora show «Nodes of the Capital».
  - While `ow_calm` says the house is locked, they say it opens with a conquest and link nothing.
  - Once the visitor's own conquest has opened it, they link the three nodes.
  - The lock is read from the map as it is: nothing is stored, owned or promised. With no lock information, they fail closed.
  - The unlocked path was not exercised by a real conquest in the law: **NOT RUN**. The locked path and a sabotage that opens it without a conquest are tested.
- **Law.** `atlas/help_seal_browser.mjs`. Sabotages, each red: `ayuda_abierta`, `foco_perdido`, `test_duplicado`, `queen_falsa`, `conquista_inventada`.
- **File split.** `node_trials.js` grew past the 7,168 B gzip budget with the seals, so its OpenWorld half moved to `node_places.js` (3.3 KB gzip). The engine (5.2 KB gzip) loads it the first time the building sheet is shown. Same names, same contract.
  - **Initial load at 390 px (gzip):** OpenWorld 601,132 B, under #1121's 601,811 B. Business 44,778 B, with the Help launcher and the test deferred until opened.

## LORAPP-ICM-WEB-1216 · the public projection of LoRAtelier (2026-12-16, stacked on #1123, for review)

- **What it is.** LoRAtelier is an app of the local centre, like Telemetry; NAV0 is a trial inside it. The web shows only what the app projects.
  - **The register** (`/models/loratelier.json`): one public file, two records (nav0, web-guide). Each points to its card in `catalog.json` by id, revision and receipt SHA-256, so no evidence is copied.
  - **Reading it changes nothing.** No app is opened, nothing calls the owner, no state moves.
- **The export gate** (`assets/loratelier.js`, pure):
  - closed list of ids;
  - status CURRENT or HISTORICAL only, while DRAFT, WITHDRAWN or anything else is refused;
  - parity: the card's revision and receipt must match, or the record is refused;
  - CURRENT only with an approval in force for that same revision.
  - **Counter-test.** A correct hash with a revoked approval, an approval of another revision, a missing approval or one this page cannot check (`NOT_VERIFIABLE`, today) shows the record as a past record, with the reason.
  - Nothing in the register runs a model.
  - Approval is checked upstream: this package carries no private reference to it.
- **Business.** «PreceptorOS Help» gains «What is LoRAtelier?»: written text plus the register, read only when asked. «Try a model» stays the only place the Map guide's test runs.
- **OpenWorld.** The Workshop sheet shows «LoRAtelier register», with a 44 px button that opens a region of the same name with the same records in the same words.
  - Escape, also from inside the region, closes it and returns focus to that button.
  - Nothing is owned, granted or changed in the visit.
- **NAV0 and the Map guide** keep their own identity, manifest, consent and diagnosis. Queen is not connected and nothing speaks as Queen. No fixture was needed.
- **Evidence.**
  - `atlas/puros/loratelier_cases.mjs`: gate, counter-test and closed fields.
  - `atlas/loratelier_browser.mjs`: Business at 320, 390, 1280 and 640 px (1280 at 200 % zoom), OpenWorld at 390 and 1280. It covers keyboard, Escape and the exact focus return, AX role and name, parity Business = OpenWorld, nothing read before asking, nothing heavy, no third parties, and reduced motion.
  - Sabotages, each red: `registro_actual`, `paridad_rota`, `foco_suelto`, `carga_temprana`.
  - TalkBack: NOT RUN (no real device; the AX tree was checked instead).
