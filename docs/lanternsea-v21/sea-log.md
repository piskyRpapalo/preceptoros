# The Sea's Log · the story inside the panels, and the sea for an AI player (2026-12-12)

## Why
Measured on 1920×1080 before this change: Events, Audio and Crabs and Nodes opened as 813-px sheets holding two to four rows; Chat opened from edge to edge, mostly empty; the lore lived only in Tide. The two Acho films from 2026-12-07 (the prologue, 20 s, and the Echo Conch, 10 s) were never on the site, and the «Song of the Shell» (lore-and-models.md, phase P1) was designed, not built.

## What changed
- Panels hold what they say: the shell panels keep their top and their largest height, but end where their content ends (`sea_log.css`). Chat on a screen 1,000 px or wider sits where the other panels sit.
- `sea_log.js`, loaded by `silent_tide.js`:
  - Events · **The Bell Buoy remembers**: six moments of the sea (the Long Calm, Babel raised, the Nine Houses, Acho wakes, the song stops, your tide). The last one is this visit's own tide line.
  - Audio · **The Song of the Shell**: every seal of the visit is one harmonic (k from 2 to 9, its depth and turn from the seal's key, never rolled). The shell outline, the chord played by «Play the shell» and the status line come from one list; the line's lobe count is counted on the drawn rim.
  - Crabs and Nodes · **The lighthouses**: what a node is in the story, and why a sleeping one is drawn dark.
  - Chat · **The Choir**: why public words last one day.
  - Tide · **Chapter 1, the film** (30 s): the prologue, re-rendered to say five notes as Chapter 1 does (it said eight), then the Echo Conch. Since 2026-12-12 (Sovereign: «a presentation must start by itself, not behind a Play button») Tide opens on the film: it plays muted and in a loop while Tide is on screen and stops when Tide closes; Pause and Sound stay at hand (WCAG 2.2.2). Its words are drawn in the picture, so the English track (`tide-chapter1.vtt`) is kept hidden for assistive tools. With reduced motion or Save-Data it waits on its still frame and loads nothing.
- `sea_agent.js` · `window.AtlasSea` for an AI player: `look()`, `press(id)`, `walk(dir)`, `lobes(ring)`. It reads the page and presses buttons that are on screen; it holds no rule. `echo_conch.js` gains `now()`: the open conch as numbers (your card and three outlines, 48 radii each), without saying which is yours.
- `sea/2` (2026-12-14): `look()` also gives `crab` (the class you lead, its three skills with their status, its formation), `story` (the story path's chapter while its card shows), `next` (the id of the one control the tutorial or the story outlines) and `access` (this device's access choice); a toggle's choice carries `pressed`. Law: `atlas/sea_story_browser.mjs` (sabotage `ciega`).
- Not in `llms.txt` yet: it is at 8,191 of its 8,192-byte ceiling (X5). A line for AI players needs room made there, which is the Sovereign's call.

## Receipts
- `atlas/puros/sea_log_cases.mjs` (7 cases): notes from keys, one-note lobes = k, line = partials = notes, line's lobes = drawn rim's, silent shell is a circle, history ends on the tide, sabotage red.
- `atlas/sea_agent_browser.mjs` at 390×844 and 1920×1080: a scripted player presses only listed ids from a cold visit (Play, Sign, Army, summon), waits for the hatch, solves the conch by lobes (`card 3 lobes · A 3, B 4, C 11` → A → known), reads the Song and the Bell Buoy and checks they say what `look()` says, finds the film already playing muted when Tide opens and paused when Tide closes (with `RM=1`: neither started nor loaded; `SABOTAJE=boton`, a film behind a button: red); Events is no taller than its content. `SABOTAJE=ciego` (a conch that shows nothing as numbers) is red.

## Not done here (NO_DATA)
- The films exceed the 1,024-byte Acho syllable per frame (3.8–4.6 KB); they are films, not served syllables.
- Lanterns that light only where a note waits (P2), the walk-ahead planner (P3) and the seeded mini model (P4) stay designed.
- The Song is local to the visit; a shared song needs Aduana.
