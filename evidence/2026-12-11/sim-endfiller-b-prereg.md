# sim-endfiller-b — prereg (end the sitting when only filler remains)

Run `fleshout-loop-b-20261211T2330Z`, Loop B arm sim-endfiller-b, axis
winnability-chain (2230Z blank 1, successor to sim-turnpick-b).
Worktree `sim-endfiller-b`, base HEAD `5474e86c9` (= master at start).
**Policy-side only** (`scripts/policies/competent.js` `holdConversation`);
zero `src/js`; touch NO win-plan.js / hierarchy.js / bond-initiation.js
(Loop A live arms own those). Canon read first (`docs/CANON.md`), then
`docs/CONVERSATIONS.md` (exhausted topic offers pivot or exit rather
than filler; silence and leaving are options; short real beats long
loop — engine budget 2–6 exchanges), predecessor
`sim-turnpick-b.md` + prereg, `sim-bondflip-b.md` (outcome-equivalence
precedent: judge outcomes, not byte identity, when a lever legitimately
resamples the stream). No canon doc covers bot sitting length; this arm
invents no canon and changes no dialogue mechanics — only when the
competent policy stops taking turns in a sitting it opened.

## 1. Substrate finding + question

turnpick-b pilot (8 paired, risk-aware, 120d): filler share
(recap+silence+`menu:more` / convoTurns) control **39.9%**
(2,818/7,055), ranked-picker treatment **35.3%** — killed-at-pilot
(bar ≤30% / −8pp). Diagnosis, from the same corpus: recap barely
moved (1,074 → 1,051) because late in the policy's fixed 5-turn
sitting recap/silence are usually the only *unseen* choices left —
menu exhaustion, not pick order. Conversion was not starved
(raise accepted 25 vs 20, national 7/8 vs 6/8) but deaths rose
741 → 963 (+30%, expedition 320 → 578) while every guardrail
passed — deaths/run is a guardrail here.

Question: **does ending the sitting as soon as the full unseen menu
(all pages) offers only filler (recap/silence) — leaving instead of
recapping/sitting silent/paging on — cut filler share materially
and raise turn-kind entropy, WITHOUT starving raise acceptance /
national conversion or raising deaths?** Gate `ENDFILLER`: treatment
`=1` (opt-in build), control UNSET (exact old; `=0` also exact old).
Substrate both legs: default picker, `TURNPICK` UNSET (turnpick is
opt-in default-off on master), talk/raiser default-ON. Sole variable:
`ENDFILLER` unset vs `=1`. Enablement rule (frozen): pooled GO ⇒
flip to default-ON (`!== '0'`) in this branch before landing;
NO-GO/killed-at-pilot ⇒ leave opt-in (`=== '1'`), evidence still lands.

## 2. Build (frozen scope)

`scripts/policies/competent.js` only:
- `endfillerOn()` gate (opt-in `=== '1'` at build), `isFillerTalkChoice(id)`
  = `recap` | `silence` only (nonverbal `nv:*` gestures are the
  conversation where no language is shared — never filler here),
  `fillerOnlyMenu(choices, seen)` = unseen non-structural choices
  exist and every one is filler.
- In `holdConversation`, the chooser callback captures the full
  all-pages choice list `chooseConversationChoice` collected (paging
  behavior itself unchanged — hidden substantive choices are seen
  before any end decision, so a substantive choice behind
  `menu:more` can never be cut). After a pick is chosen: if
  `ENDFILLER` on AND the captured menu is filler-only AND no link
  raise is pending for this villager (`Game.pendingLinkRaise`;
  pending ⇒ never end, counted `ctx.endfillerGuarded`; any
  error/doubt ⇒ do not end, fail-open to old behavior), break the
  sitting instead of taking the filler turn (counted
  `ctx.endfillerEnds`); the existing `finally` `endConvo(vid,'left')`
  closes honestly. No minimum-turn rule: a sitting whose opening
  menu is already filler-only ends at zero turns (canon: short is
  fine; leaving is an option). No RNG draws added; picker, paging,
  seen/no-repeat, 5-turn cap all unchanged. Unset/`=0` ⇒ exact old
  path.
- Export `endfillerOn`, `isFillerTalkChoice`, `fillerOnlyMenu`.

Known cost surface, named pre-run: engine trust stipend scales with
exchanges (0/1–2/3+), so ending at 2 substantive turns instead of
padding to 3+ with filler may slow trust accrual; promise-keeping
social sittings may end before 3 exchanges when only filler remains.
Guardrails (raise accepted, national, wins, deaths) judge whether
that cost is real. No compensating change in this arm.

## 3. Instrument (frozen shape)

- Driver: clone `scripts/turnpick-field-driver-b.js` →
  `scripts/endfiller-field-driver-b.js`; arm/mode/file-prefix renamed
  (`endfiller-b`); sole variable `ENDFILLER` (before/control UNSET,
  after/treatment `=1`; guards refuse other combos; `TURNPICK`
  UNSET both legs, recorded as `turnpickEnv`; `COMPETENT_TALK`/
  `RAISER_SEAT` UNSET both legs). Capture cap raised 10,000 →
  60,000 (bondflip precedent; capture completeness is a validity
  bar). `talkSummary` gains `endfillerEnds`/`endfillerGuarded`.
  Everything else byte-preserved (substrate pins, census ON,
  capture ON, funnel recorders, table observation).
- Analyzer `scripts/analyze-endfiller-b.js` (+`--selftest` with
  broken controls): turnpick lineage (secondlink summarize/classify
  required, not copied) + turn-kind census (filler share, distinct,
  Shannon entropy, top kinds, recap/silence/menu:more counts),
  rolepick census (`party_rolepick:*` kinds + share — document
  only, separate blank, do not fix), sittings + turns/sitting,
  raise funnel, wall both legs, frozen bars, validity.
- Panel builder clone of turnpick pattern
  (`scripts/build-endfiller-b-panels.js`); proof
  `scripts/test-endfiller-b.js` (gate semantics; filler-only truth
  table incl. hidden-substantive and seen cases; fake-Game sittings:
  filler-only ends with zero filler turns taken, substantive behind
  `menu:more` does NOT end, pending-raise filler-only does NOT end
  early, unset/`=0` exact old recap taken; no RNG; staged
  encounter-gear fixture — geared scholar + party, Steve
  2026-11-13 — real verbs: `ENDFILLER=1` held sitting still answers
  staged raise `link:accept`, ordinary sitting takes substantive
  turns).

## 4. Design + sizing + substrate

- **Pilot 8 paired seeds 192101–192108; confirm 192109–192116 only
  if pilot extension rule (§5) met; judged pooled 16, else
  pilot-only NO-GO/killed-at-pilot.** Freshness: whole-token grep
  `19210[1-9]|19211[0-6]` over `evidence/ docs/ scripts/` `*.md`
  → **0 hits**; tracker + sim-findings → 0 hits; lever-claims → only
  this run's own claim (`fleshout-loop-b-20261211T2330Z.json`,
  band 192101–192116 assigned there). A raw substring grep over all
  evidence files hits decimal/hash substrings in old corpora (e.g.
  `192114.98` kcal floats, 2026-11-10 neutral panel) — not seed
  tokens, not this band. Sibling live bands (Loop A compwide/
  unlocksit, acceptvoice 1931xx) do not overlap.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (turnpick horizon: contains first-link + national
  + seat window; filler share needs the long conversation tail,
  §10). Substrate pins identical both legs, exactly turnpick §4
  driver guards. Sole variable: `ENDFILLER` unset vs `=1`.
- Pool sizing (§14b): control share expected ~40% (turnpick control
  39.9% on the same substrate); recap+silence alone are ~30pp of
  it and are mechanically removable by ending; `menu:more` (~10pp)
  is only partly removable (paging still runs to *prove* the menu
  is filler-only, but later filler turns' paging is saved). GO bar
  ≤18% / −15pp sits well inside the addressable pool without
  demanding the menu:more residue vanish.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: pooled recap+silence+menu:more share of convoTurns**
(all-run, both legs same census). Co-primary: distinct turn kinds +
Shannon entropy (bits); recap+silence count (mechanism); raise
acceptance (post-first accepted); national + second-link seeds.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment share
  ≤20% AND ≤ control −12pp AND pilot guardrails hold (below, n=8,
  deaths included). Instrument validity failure ⇒ STOP, fix,
  re-run pilot same seeds.
- **GO (pooled 16):** treatment share **≤18%** AND **≤ control
  −15pp** AND entropy **≥ control +0.10 bits** AND distinct kinds
  **≥ control −5** (recap/silence kinds may legitimately vanish;
  a collapse beyond that is variety loss) AND treatment
  recap+silence count **≤ 50% of control** (mechanism fired, not a
  denominator trick) AND `endfillerEnds` > 0 pooled treatment
  AND guardrails hold AND validity clean. GO pilot-only not
  claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥ control −1,
  second-link ≥ control −1, wins ≥ control −1, lost ≤ control +1,
  median survival ≥ control −5d, post-first raise accepted ≥
  control −3, **deaths pooled ≤ control +10%** (turnpick +30%
  lesson). Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment convoTurns <2,000 pooled (or <1,000
  pilot) ⇒ INSUFFICIENT-DATA, never GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** as turnpick §5 (residual 0,
  census contiguous ≥ gameDays−2, exact seed sets, arm
  `endfiller-b`, policy risk-aware, censusEnv '1', control
  endfillerEnv null / treatment '1', turnpickEnv null both legs,
  talk/raiser env null both legs, capture complete — sysSays length
  == sysSayCalls, cap 60,000 — 0 instrument errors, table fields
  present).
- **SENSE:** dialogue/sittings quoted verbatim both legs; treatment
  sittings read as a person (substantive turns, then leaving —
  no recap/silence tail); refusal spam ≤2/seed-day. Rolepick
  always-scout census reported from the same corpus (document
  only).
- **PANEL:** balanced panel (§15) attached; evidence, never judge.
  Telemetry vs scale-wall baseline attempted; recorder-refusal
  reported verbatim if so, baseline not re-seeded.
- **NO-GO taxonomy (§14a):** CONCEPT-DEAD if share doesn't move
  despite ends firing; SUBSTRATE-MISSING if filler-only menus
  never occur (`endfillerEnds` ~0); METRIC-BROKEN only with named
  mechanism. Guardrail breach with share GO = NO-GO (shorter
  sittings bought with conversion or lives).

## 6. Proof plan

`scripts/test-endfiller-b.js` per §3, pre- and post-corpus (and
post-flip if GO); analyzer `--selftest` with broken controls
(share miss, entropy miss, deaths breach, raise breach, validity
label). Inherited `test-turnpick-b.js` re-run (picker-adjacent;
its gate assertions still hold — TURNPICK untouched). No concurrent
jest; `--cacheDirectory=/tmp/jest-cache-sim-endfiller-b` if jest
needed.

## 7. Metric review placeholder

Filled in evidence: did share+entropy measure people-like talk or
just sitting mechanics? Did shorter sittings cost trust/conversion
or lives? Convergence: converging | converged | parked |
killed-at-pilot.
