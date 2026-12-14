# Door choice by earned standing (DOORCHOICE) — PREREG (arm sim-doorchoice-a)

Run: fleshout-20261205T1415Z (Loop A). Axis: scale-onramp.
Base: HEAD 61760ad42 (waitfull evidence; master may move,
rebase before finish). Policy-side only:
scripts/policies/competent.js gains an env-gated door rule
inside the take-seat verb drain, DOORCHOICE=1 armed,
default OFF. No src/js change, no win price / deed gate /
bar touched. SITVERB default ON (not pinned off — sitting
is the point); WAITFULL unset/off; CORPSEGEAR/FLEESTAY
unset (Loop B flip in flight — substrate noted, not
pre-empted).
Canon read: docs/CANON.md, docs/TABLE.md (seven paths,
earned prereqs, per-path minimum seat, audit pricing),
docs/MEASUREMENT.md §§9-15, evidence sim-sitverb-a +
sim-sitflip-a + sim-waitfull-a. TABLE.md covers the
target; no canon invention.

## Question
SITVERB sits and wins 15/16, but the door rule is
first-presented-option (conscript:no, seat:player, never
beat:trial, else opts[0]). Feared registers first
(index.html table-feared before beloved/witness/
assimilated/defiant/relay), so every win goes through
Feared (15/15 sitverb, 15/15 waitfull control) even
though waitfull census preview doors show 5-6 earned
doors offered per sitting (Feared/Beloved/Witness/
Assimilated/Defiant/Relay). Playstyle balance
(MEASUREMENT §13: DEGENERATE = one path >=60% of wins)
is unmeasurable until the policy chooses doors by the
village's earned frame instead of registration order.
Does choosing by the earned read the game itself shows
the player produce real door variety without losing
sittings/wins — or does the game's own pricing make
Feared the earned door anyway (a game-offering finding,
not a policy artifact)?

## Prior art (not duplicated)
- competent-feareddoor-b.js (sim-feareddoor-b): forced
  feared-first on the frozen doorwalk substrate to prove
  the feared door is walkable (5/5 won). A single-door
  forcing probe, opposite direction; dead as a choice
  rule (it hard-codes the door).
- competent-witnessdoor-b.js (sim-witnessdoor-b): same
  shape, witness-first forcing probe (witness offered
  but never walked by doorwalk rotation). Also a
  hard-coded single-door probe on an old substrate
  (doorwalk rotation, pre-SITVERB).
- This arm differs: no door is hard-coded or forced.
  The pick is computed per sitting from the earned
  standing the table prints for each offered door, on
  the current SITVERB-default competent substrate,
  paired against first-option control on identical
  seeds. Forcing probes proved doors walkable; this
  measures which door a build-reading policy walks.

## The rule (frozen before sims)
DOORCHOICE !== '1': zero extra reads — the drain never
reads tc.prompt, writes no doorchoice* ctx, and picks
byte-identically to today (first option with the
conscript/seat/trial carve-outs). Proof by getter-
counting fake tc/Game.
Armed (DOORCHOICE=1), only when path:* options are
present (initial door offer) or downgrade:* options are
present (failed-door re-offer):
- Player-visible read ONLY: tc.prompt, the exact modal
  text the player sees. tableOfferPaths prints every
  path as "◈/◇ <name> — <why> (standing: N)" for earned
  doors; the downgrade prompt prints "weakened terms
  (standing N)". Standing is the game's priced earned
  strength per door (tableEarnedPaths: prereq strength
  + ascension bonus - overtime penalty). No ledger()
  raw numbers (ledger.js: "Never show raw ledger
  numbers"), no endingFrame() internals, no hidden
  state. Option labels/ids are the presented choices.
- Pick the offered door with the HIGHEST printed
  standing. Ties break by presented order (opts order)
  — stated plainly: a tie at the cap still favors
  Feared, because Feared presents first. No variety is
  forced against the earned frame; if Feared's printed
  standing is highest (or tied-highest) on most
  sittings, that is the finding and the primary bar
  will miss honestly.
- Parse failure (no standing parsed for any offered
  door, or prompt missing): fall back to the exact
  first-option rule, count doorchoiceParseFail. A door
  never offered is never picked.
- Conscript (conscript:no), seat:* (player character),
  and beat:trial (never taken) rules unchanged, and
  they take precedence exactly as today. All non-door
  beats keep first-option drain.
- ctx counters (scalars/strings, driver-recorded):
  doorchoiceOffers, doorchoicePicks, doorchoicePath
  (initial door), doorchoiceStanding (chosen),
  doorchoiceOffered (comma ids), doorchoiceStandings
  (JSON id->standing as printed), doorchoiceParseFail,
  doorchoiceDowngradeOffers/Picks/Path. No Math.random.

## Design
- Two paired legs, identical seeds: control
  (DOORCHOICE unset) vs armed (DOORCHOICE=1). BOTH legs
  pin COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
  COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
  SITVERB unset (default ON, asserted sitVerbOn());
  WAITFULL/CORPSEGEAR/FLEESTAY/RAISER_SEAT/
  ANSWERMAIL_DRIVE unset. Competent policy both legs.
- Fresh band 153101-153116 paired. Freshness verified
  2026-12-05 before assignment: whole-token grep
  (git grep -w '15310[1-9]|15311[0-6]') over all 1,244
  evidence/*/sim-*-prereg.md = 0 hits (forbidden/
  contaminated band lists live inside those preregs;
  the named contaminated bands are 99xxx-era, clear of
  1531xx); whole-token grep over goal hidden_files/
  *.md = 0 hits. Substring hits in hashes (da153118c)
  are not seed namings. A named band is used even
  without corpus — none named.
- Horizon 120d death-aware, win-truncated stated
  explicitly (§10): table floor d90, sitverb/waitfull
  control sittings d90-111 (median ~d90), games end by
  win ~d90-111, so 120d contains sit + door beats for
  the modal village and 150d would be win-truncated in
  practice. Villages dead/lost stop; a village unsat
  at d120 is reported as such (horizon truncation
  named in evidence if it bites). NOT a fixed-200d.
- Pilot §9: first 8 seeds paired (153101-153108).
  Extend to 16 iff ALL: 0 instrument errors both legs;
  armed sittings >=6/8 with doorchoicePicks recorded
  on >=6 (mechanism fires); variety signal: >=2
  distinct armed initial paths OR >=2 non-Feared armed
  sittings; armed wins >= control wins - 1. Else stop,
  judge pilot only (killed-at-pilot), still write
  evidence. No confirm spend on an invisible effect.
- Instrument: clone waitfull driver shape (pg census,
  record-only wraps, say bucket incl. door beats);
  flags asserted per leg; refuses overwrite. Analyzer
  verdicts vs bars below; per-seed door table (offered
  doors + printed standings + chosen, both legs).
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 120d, substrate env both
  legs, before DOORCHOICE unset after DOORCHOICE=1,
  --intervention-flags DOORCHOICE. Attach compare
  .md/.json + panel.json.gz under evidence/2026-12-05/
  doorchoice-*; never commit cases/. Panel =
  instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder-corpus refusal
  expected (exit 2); baseline NOT rolled.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses: gate control sat >=4/8, mechanism
picks >=6/8 sittings, primary distinct >=2 AND Feared
<=60% of armed sittings, secondary/guardrails as
written). NO per-100d death-rate bars anywhere —
sitverb metric review: rates are broken for
win-truncating levers. All cost bars are POOLED PAIRED
COUNTS, absolute (not per-conversion: there is no
conversion here; cost per non-Feared sitting reported
descriptively only).
- GATE: control sat >=8/16 (sit pool present; sitverb/
  waitfull bands 15/16) AND 0 instrument errors both
  legs AND corpus complete for seeds run.
- MECHANISM: armed doorchoicePicks recorded on >=12/16
  seeds AND standings parsed for every offered door on
  >=90% of armed door offers (parseFail <=10% of
  offers). Mechanism proves the read, not the variety.
- PRIMARY (door variety at no win cost): armed initial
  paths span >=3 distinct doors across armed sittings
  AND Feared <=60% of armed sittings (§13 DEGENERATE
  line) AND armed sat >= control sat - 1 AND armed
  wins >= control wins - 1. (Pool sizing §14b:
  waitfull census shows 5-6 earned doors offered per
  sitting, so >=3 distinct is inside the offered pool;
  the open question is whether printed standing ever
  prices a non-Feared door highest.)
- SECONDARY (earned-frame honesty): on >=90% of armed
  sittings the chosen door's printed standing equals
  the max printed standing among offered doors (the
  policy follows the earned read; parse-fallback
  sittings excluded from denominator, counted).
- GUARDRAILS (pooled paired counts, absolute):
  people-starvation deaths armed <= control + 2 AND
  per-seed starvation armed <= control + 1 on >=14/16;
  vp (people) deaths pooled armed <= control + 10
  (door beats are same-dawn; only door-failure/
  downgrade fallout can add deaths — catastrophe
  bound, priced cost reported); villages lost armed
  <= control + 1. Any breach = NO-GO even if primary
  hits.
- Wall numbers every leg regardless: national-ever/
  days, regional-ever, lesser/full ever, sat (+kind,
  day), full seats, wins (+door distribution), wave4/5
  unlocked, median survival (gameDays), villages lost,
  vp deaths pooled, starvation pooled, offered-door
  counts, printed standings per sitting, downgrade
  offers/picks.
- Sense-test: read door beats/transcripts both legs;
  quote lines; do different doors read differently,
  does the chosen door match the village's story
  (audit/why lines vs door walked), any robotic/
  repeated voice flagged as findings.
- Classification if primary misses: policy-choice vs
  game-offering decided from printed standings —
  Feared strictly highest on most sittings =
  game-pricing finding; ties at cap broken to Feared =
  presentation-order finding; parse failures =
  instrument. §14a taxonomy applied.
- Flip rule: NONE frozen. DOORCHOICE stays default OFF
  whatever the verdict; evidence states a
  recommendation, coordinator/Steve decide.
- Proof scripts/test-sim-doorchoice-a.js BEFORE corpus:
  off zero-read/byte-identical (prompt getter never
  read, ctx untouched, first-option incl. carve-outs),
  armed picks by standing on staged fixtures (two
  builds -> two different doors; tie -> presented
  order; parse-fail -> first option + counter),
  conscript/trial/seat intact armed, downgrade pick,
  counters, analyzer/verdict fixtures per bar clause
  incl. pilot gate. Re-green after corpus and rebase.
