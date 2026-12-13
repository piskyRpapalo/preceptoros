# Super-loop · slice A (act yield), slice E (tide lights), slice D touch (2026-12-12)

Commission: «LANTERNSEA SUPER-LOOP» (Sovereign, 2026-12-12). This file is what was built in the first run, what was
measured, and what stays NOT_DONE.

## Critique after playing (local main aee5b0b, 390×844, the full reef path)
1. **Two purses.** The ledger (C8, Rust, 2026-11-08) already yields per step for every held building, but that copper and
   light lived only in «Buildings owned» and could pay heals, never summons. Conquering felt like nothing changed.
2. **The win card stays.** After a guardian win, «Replay again · Return to the map · Record this local conquest» stays over
   the bottom of every panel (Quest, Tide, Audio, Events, Places) until Return is pressed. NOT fixed here.
3. **Chat stays highlighted** (gold) in the top bar while other panels are open. NOT fixed here.
4. **Events opened on the machine log** («LOCAL · …», the web version) with the story below it.
5. **Places** lists building types with live counts but not which ones are yours. NOT fixed here.
6. The path itself works: Play → consent → summon → Echo Conch → threshold reading at the guardian's door → a fight on the
   map → loot. The guardian line, Tide dots and Quest's next note are there.

## Slice A · act yield (`public/game/act_yield.js`)
- Rule source unchanged: the ledger yields `base(kind) × life` on every step walked. `act_yield.js` mirrors that integer
  formula per building (checked against the real `acho_ledger.wasm` for all ten kinds and five lives) and keeps, per held
  building, what its steps earned and nobody collected.
- The captured-building card gains «Earned by acts»: what one step yields, what waits at the door, and **Collect** —
  enabled only when the crab stands on the building's hex or next to it (the act). It moves the copper and light into the
  purse that summons (`visitor_eggs.js harvest`, once per act key `b:kind:q,r@step`) and then debits the ledger by exactly
  the same amounts. Biomass and oxygen stay in the ledger for the garrison.
- Known wording debt: the ledger records the debit under its existing rule name «grant» (a negative grant); a dedicated
  «collect» rule needs a WASM rebuild (no `wasm32` target in this workspace).

## Slice E · tide lights (`atlas/tide_lights_browser.mjs`)
- `silent_tide.js` publishes the thresholds for machines too: `data-lights` on the map ('' · 'lab' · 'lab babel') and
  `AtlasSea.look().lights`.
- The test: a player signs through `AtlasSea`; notes arrive through the seal call a won challenge makes (fixture). At
  1–5 notes the lights, the Tide button's «N of 5 notes», the Song's count and #tide-state agree with `look()`; the act
  text is told at 3 (the Lab) and 5 (Babel); on a desktop view the map is measurably brighter at the Lab while lit than after the seals are reset (on a phone the Lab can sit outside the view; the flags still hold).

## Slice D touch
- Events opens on the Bell Buoy: this visit's tide first, «What the sea remembers» folded under it, then the world's log.

## Receipts
- `atlas/puros/act_yield_cases.mjs` 6/6, including the real ledger and a red sabotage (one wrong number).
- `atlas/act_yield_browser.mjs` at 390×844 and 1920×1080: 6 steps → waiting 12 copper + 6 light = the ledger's growth;
  far: «Walk to its door to collect»; at the door: «Collect 28 copper + 14 light» moves exactly that (purse +28/+14, ledger
  −28/−14); the same act again: refused; the summon button stays at the same place in Army (244, 37 → 244, 37).
  `SABOTAJE=doble` (a purse that forgets its acts): RED.
- `atlas/tide_lights_browser.mjs`: green at 390 (Lab outside the view, flags only) and 1920 (Lab 438 unlit → 599 lit, mean brightness); a first version compared before/after and was red in CI on a phone view where the Lab is off-screen (326 → 330);
  `SABOTAJE=apagado` (a Lab that needs four notes): RED.

## NOT_DONE
- Winning the seal inside the AtlasSea path (a real fight takes minutes and can lose; the fight is reef_path's law).
- Slices B (Lab research), C (Quest distance and quirk deepened), F (persistence, Aduana `/world` multiplayer).
- Offline production, caps, spy, raids between players: the canon visit is ephemeral, nothing persists.
- Real-device GPU measurements.

## Second run (2026-12-13, after `qm` went live)
- **The win card steps aside** (`crab_stage.js`): a duel whose replay has ended closes when the player asks for a panel
  from the top bar or the dock; a duel still playing stays. Gate `atlas/duel_aside_browser.mjs` (the real `hold()` given a
  finished and a playing duel; `SABOTAJE=pegada` red).
- **Places says what is yours** (`act_yield.js`): each building type's card says «· N yours» for the buildings you hold, in
  its text (its accessible name). Checked in `act_yield_browser.mjs`.
- **Quest says why in one sentence** (`silent_tide.js why()`): what the crab wants (N of 5 notes), who opposes (the Undertow,
  and the guardian who keeps the next note), what changed because of you (notes home, buildings held, the Lab lit or Babel
  singing). Pure cases in `silent_tide_cases.mjs`; at three notes in `tide_lights_browser.mjs`.
- **Chat highlighted**: not a bug. The gold Chat button is the tutorial's pointer at step 2 («Continue opens the
  Preceptor»); outside the tutorial Chat is pressed only while Chat is open (measured).
- Test hygiene: two clicks in `act_yield_browser.mjs` were written as statements inside an expression wrapper and never ran
  (a syntax error swallowed by the harness); they now run.
