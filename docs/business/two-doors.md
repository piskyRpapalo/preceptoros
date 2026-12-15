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

## Open item that blocks merge: the page ceiling

`test_web.Estructura.test_maximo_ocho_paginas` allows 10 content pages. That ceiling is a signed limit («subirlo exige firma»), and this candidate counts 12 (`business/` and `community/` are new). The test stays red and the ceiling was not changed. The Sovereign can resolve it in one of two ways:

- sign a raise from 10 to 12;
- name two pages to retire.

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
