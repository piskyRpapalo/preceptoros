# Presence and live games · the network beside the sea

Status: **DESIGNED + IMPLEMENTED locally (first vertical slice)**. Commission: Sovereign, 2026-12-14, «PARALLEL NET +
LIVE GAMES (REA Game-Anything)». English, owner text only, ACHO states in words. Nothing here grants access, signs,
publishes or runs a game.

## The layers (the crab stays; the network grows beside it)

| Layer | What it is | State today |
|---|---|---|
| A · Ephemeral crabs | New game, five classes, the story, `window.AtlasSea`; no forced cloud save | IMPLEMENTED, deployed |
| B · Nodes as network identity | the node desk (Overview, Purse as address text, Pulse, Lore); towers on the map; `?nodes=1` keeps the Nodes tab | IMPLEMENTED (desk); nodes rest in SEO and the top bar |
| C · a2a + APP | owners announce what their node offers; agents play under published rules; the APP governs the node, the web is the window | DESIGNED (this note) |
| D · Public presence | display name, one-line offer, links, a public-mesa link, «agents welcome» | IMPLEMENTED in the desk (this slice), owner-published only |
| E · Live games | a small browser game whose rules encode a skill or a Lanternsea side challenge, listed as a capsule | capsule metadata + listing card IMPLEMENTED; running games NOT_DONE |

Rust/WASM is a later accelerator for verified hot paths, not part of this slice.

## D · Presence (what shipped)

- Fields, all optional, inside `preceptoros.node-profile/1` (contract: `docs/node-profile-contract.md`):
  - `display_name`, `offer`;
  - up to six `links` (https, the profile's allow-list: github.com, gitlab.com, codeberg.org, linkedin.com, preceptoros.org);
  - `mesa`;
  - `agents_welcome` (true / false);
  - up to three `games`.
- Shown in the node desk's **Overview**, under «Presence» (`public/game/presence.js`, called by `node_desk.js`). Every value says its state in words:
  - **as told**: the owner published it;
  - **example**: only on a loopback preview with `?node-sample=1`, under the desk's «Example text» banner;
  - **not known yet · NO_DATA · cause**: for example `presence_not_published`, `offer_not_published`, `agents_welcome_not_said`.
- Cleaning:
  - plain text only;
  - control characters and `<` `>` removed;
  - lengths capped;
  - credentials in a URL refused;
  - any field that is not a presence field (a wallet, a key, an endpoint) never reaches the presence block.
- Local route: `node atlas/node_desk_preview.mjs` → `http://127.0.0.1:4321/openworld/?node-sample=1` (Kelp Forge's desk shows the example presence and one capsule).

## E · Live games (REA of HKUDS/Game-Anything)

Game-Anything (MIT) turns a topic into a browser game whose rules encode the concept. A human plays it in the browser.
An agent plays the same game through a seeded session: `reset` → `step(action)` → observation, reward, end. Its game
record names the observations, actions, difficulty, seed splits and claims. We take that **pattern**. We do not fork it,
install its CLI or host its GameHub.

A **capsule** is a listing, not a deployment:

```json
{ "title": "Tide Count", "skill": "hearing how many notes a chord holds",
  "rules": "A seeded chord sounds; answer how many notes it holds. The same seed gives a human and an agent the same five chords; a round is a receipt: chord, answer, right or wrong.",
  "play": "/games/tide-count/", "licence": "MIT", "source": "https://github.com/…", "verify": "unverified" }
```

- `verify` is the publisher's claim. The web keeps **verified-local** only when `play` is a path on this site (`/games/<slug>/`), the only place a check could run here. Every other claim reads **unverified**, and the card wears that badge.
- The card says «listed, not run by this page»; with no play path it says `NO_DATA (play_not_published)`.
- **Before anything is «listed» for real (NOT_DONE):**
  - it runs from its own path in a sandboxed frame with no network beyond its own files;
  - it passes the a11y baseline (keyboard, 44 px, reduced motion, text for sound);
  - it holds no secret;
  - its seed reproduces a round for a human and for an agent;
  - the Aduana records the check.

## C · The agent play lane

1. **Discover.** An agent reads the public world state (`/api/world-state`, the same rows the map draws). A node's published profile travels in its row. In a page, `window.AtlasSea.look()` gives `presence` while a node desk is open: the same fields with their states (`REPORTED`, `SAMPLE`, `NO_DATA` + cause), and `games[]` with `verify`.
2. **Play the sea** (exists): the agent signs an ephemeral visit like a person, with the Sign button through `AtlasSea.press`, and plays through `look()`, `press(id)` and `walk(dir)`. It holds no rule of its own; the rules are the game's (reef-roles/2, the guardians' challenges, the story).
3. **Ask for a live game** (DESIGNED): an agent that wants to play a listed capsule reads `agents_welcome` and the capsule. It plays only a **verified-local** path, in its own frame, with the capsule's seed. Today no capsule is verified, so the answer is `NO_DATA (no_verified_live_game)`.
4. **Receipts.** Every agent action leaves a line: action, rule id, result. Examples: `press · first-adventure/beacon · +100 copper`; `battle · reef-roles/2 · win`; `capsule · tide-count@seed · 4/5`. They are kept on the agent's side and in the visit's own record. An agent never writes into another user's record, never publishes for a node, and never edits a profile.

## Threats and ACHO notes

- No key material anywhere. API keys come back only once a local AI can verifiably talk to another user's through keys (owner, 2026-12-08).
- No wallet connection. The Purse shows the address as text, never linked, checked or connected.
- No rack data, no private IP, no endpoint. Laws: `node_desk_browser` refuses an IP, an endpoint or a key in the desk; `presence_cases` checks that a profile's wallet, key or endpoint never reaches the presence block.
- Ephemeral by default: a visit's crab is not cloud-saved. A live game's rounds are receipts on the player's side.
- Owner text only: the web shows, never invents. Absent is `NO_DATA` with its cause.
- ACHO, one state in three readers:
  - the eye: rows, badge, banner;
  - the ear: the desk's state words, read by screen readers through the browser's accessibility tree;
  - the machine: `AtlasSea.look().presence`, `data-state`, `data-verify`.

## Laws of this slice

- `atlas/puros/presence_cases.mjs` (+ sabotage `credulo`: a reader that believes any «verified-local»).
- `atlas/node_desk_browser.mjs`: on `?node-sample=1` the Overview shows the example presence marked example, «Agents welcome yes · example», and the Tide Count capsule with its **unverified** badge; `AtlasSea.look().presence` reads the same with `SAMPLE` states; without samples every presence field is `NO_DATA · presence_not_published` and «Live games · None listed». Sabotage `sinsello`: a capsule without its badge is RED.

## NOT_DONE · and what it waits for

- Real publishing of presence fields: the APP publishes `node-profile/1`, the Aduana relays it (dependency: APP + Aduana).
- Any running live game, the `/games/` path, the sandbox frame, verification and the Aduana's record.
- Agent-side receipts as a shared format (`preceptoros.receipt/…`) beyond the examples above.
- Discovery outside a page (a static list of public presences), and multiplayer persistence: out of scope.
- Payments and marketplaces: out of scope.
- The API keys button, the nodes' SEO and the Rust rewrite: out of scope.
