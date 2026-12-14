# Door tie-break by why-line count (DOORTIE) — PREREG (arm sim-doortie-a)

Run: fleshout-20261205T1515Z (Loop A). Axis: scale-onramp.
Base: master fbff8bcfa (branch sim-doortier-a in reused
tree ~/workspace/worktrees/sim-doorchoice-a; heartbeat
timed out at 60s under registry/load, noted, tree clean).
Policy-side only: scripts/policies/competent.js gains an
env-gated second-signal tie-break inside the existing
DOORCHOICE take-seat door drain. DOORCHOICE=1 both legs;
DOORTIE=1 armed only, default OFF. No src/js change, no
win price / deed gate / bar touched. SITVERB unset
(default ON, asserted); WAITFULL/CORPSEGEAR/FLEESTAY/
RETEND/RAISER_SEAT/ANSWERMAIL_DRIVE unset (Loop B flip
re-judge in flight — substrate noted, not pre-empted).
Canon read: docs/CANON.md, docs/TABLE.md (seven paths,
earned prereqs, per-path minimum seat, audit pricing),
docs/MEASUREMENT.md §§9-15, evidence sim-doorchoice-a
(prereg + evidence) + sim-waitfull-a. TABLE.md covers
the target; no canon invention.

## Question
sim-doorchoice-a (1415Z) NO-GO killed-at-pilot: highest
printed standing never leaves Feared because printed
standing saturates — Feared=Beloved tied-max on 8/8
sittings (prereq strengths cap 100, same ascension/
overtime for all doors), presentation order decides,
Feared 8/8 = 100% (bar <=60%), distinct doors 1.
Doors offered 5-7/sitting, Beloved always. Does a
second player-visible, village-derived signal printed
in the same door prompt break the tie toward the
village's own story often enough to produce real door
variety (>=3 distinct, Feared <=60%) without losing
sittings/wins — or is the printed second signal too
scale-skewed to separate doors honestly (a
game-offering finding)?

## Investigation before prereg (what signal exists)
tc.prompt at the initial offer is exactly
tableOfferPaths output: ring line + prompt line + one
line per path, "◈/◇ <name> — <why> (standing: N)".
The audit lines ("The table has read your ledger...
The light road is open"), war-path lines, ascension
and overtime notes are say() lines, NOT in tc.prompt.
The heard epithet (ledgerBeat) is not in tc.prompt.
Ladder track shape (tablePreview) is not in tc.prompt.
Option labels are uniform ("Walk the path of the X").
So the ONLY per-door village-derived second signal in
player-visible prompt text is the why-line, and each
earned why-line cites this village's own counts:
- Feared: "<distinct> distinct monsters faced
  blow-by-blow. The footage exists..."
- Indispensable: "The food truth shared <N> times..."
- Beloved: "Viewership <N>, fan favor <N>..."
- Witness: "<N> exposures on the record..."
- Assimilated: no count ("Always open...")
- Defiant: "Defiance <N> on the record..."
- Relay: "Stage-<N> neural integration... (sysbond <N>)"
Downgrade prompt lines cite no why count ("weakened
terms (standing N)") — no second signal exists there.
Probe of the OLD doorchoice band (never the judged
band; §14b/metric-review probe): seed 153101 prompt
captured verbatim — Feared why 46 distinct, Beloved
why viewership 77 + fan favor 27, Witness 5, Defiant
4, Relay stage-3/sysbond 0, standings feared100
beloved100 witness75 assimilated60 defiant46 relay50.
(Probe re-run timed out at 600s under sibling load
after 1 seed; magnitudes below are from that prompt +
the prereq formulas in src/js/table-*.js, read as
code, not used as policy input.) Named risk, frozen
before sims: why counts are unlike units at unlike
scales (viewership+fan favor can exceed distinct
monsters; exposures/defiance/sysbond are single
digits). A raw-count tie-break may therefore crown
one door (likely Beloved) as surely as presentation
order crowned Feared. That is the experiment: the
rule below uses NO per-door weights, NO preference
list, NO reverse order — any normalization weights
would be an invented door preference. If the raw
printed count sweeps one door, the pilot kills it
and the classification is game-offering (printed
second signal not scale-comparable), with the needed
fix named (uncapped standing or a printed normalized
second read — Steve-call, game-side).

## The rule (frozen before sims)
Precedence: DOORCHOICE off (unset/!=1) => tc.prompt
never read, no doorchoice*/doortie* ctx, first-option
drain byte-identical to pre-doorchoice, regardless of
DOORTIE. DOORCHOICE=1 + DOORTIE off (unset/!=1) =>
byte-identical to sim-doorchoice-a behavior (highest
printed standing, ties presented order, no doortie*
ctx writes), proof-pinned. DOORTIE=1 only takes
effect inside DOORCHOICE=1 door picks.
Armed (DOORCHOICE=1 DOORTIE=1), at a path:*/downgrade:*
offer:
- Player-visible read ONLY: tc.prompt. No ledger()
  raw numbers, no endingFrame/tableEarnedPaths
  internals, no hidden state. Option ids/labels are
  the presented choices.
- Compute printed standings exactly as doorchoice.
  Tied-max pool = offered doors whose parsed standing
  equals the max parsed standing. The chosen door
  MUST come from this pool — the tie-break never
  overrides a strictly-highest door.
- Second signal per tied door: sum of the integers
  printed in that door's why-line chunk of tc.prompt,
  excluding the "(standing: N)" parenthetical.
  (Beloved: viewership + fan favor; Relay: stage +
  sysbond; Assimilated: 0, no count printed;
  downgrade lines: 0 for all, no why count printed.)
- Pick the tied-max door with the highest why-count
  signal. Signal ties break by presented order.
- Parse failure (no standing parsed for any offered
  door, or prompt missing): exact doorchoice fallback
  (first-option rule), doorchoiceParseFail counted,
  no doortie pick recorded. A door never offered is
  never picked. Doors with unparsed standing are not
  in the tied pool (doorchoice partial-parse rule).
- Conscript (conscript:no), seat:* (player character),
  beat:trial (never taken) unchanged, same precedence.
  All non-door beats keep first-option drain.
- ctx counters (scalars/strings, driver-recorded,
  armed initial offers unless noted): doortieEvaluated
  (initial offers where standings parsed and tie-break
  evaluated), doortieTiedPool (tied-max pool size),
  doortieTiedSet (comma ids), doortieSignals (JSON
  id->why-count for tied pool), doortieChosen,
  doortieSignal (chosen signal), doortieChanged
  (1 if chosen != first presented tied-max door, i.e.
  != doorchoice pick), doortieDowngradeEvaluated/
  TiedPool/Chosen for downgrade offers. No Math.random.

## Design
- Two paired legs, identical seeds, isolating the
  tie-break: control DOORCHOICE=1 DOORTIE unset (ties
  presented-order = doorchoice behavior) vs armed
  DOORCHOICE=1 DOORTIE=1. BOTH legs pin
  COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
  COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
  SITVERB unset (default ON, asserted sitVerbOn());
  WAITFULL/CORPSEGEAR/FLEESTAY/RETEND/RAISER_SEAT/
  ANSWERMAIL_DRIVE unset. Competent policy both legs.
- Fresh paired band 156101-156116. Freshness
  re-verified by this worker 2026-12-05 before prereg:
  whole-token grep (git grep -w '15610[1-9]|15611[0-6]')
  over all 1,247 evidence/*/sim-*-prereg.md = 0 hits;
  whole-token grep over goal hidden_files/*.md = 0
  hits. A named band is used even without corpus —
  none named. (Coordinator grep agreed: 0 hits.)
- Horizon 120d death-aware, win-truncated stated
  explicitly (§10): table floor d90, doorchoice pilot
  sittings d92-120 (median ~d97), games end by win
  ~d92-120, so 120d contains sit + door beats for the
  modal village; 153105 sat at the d120 edge last arm
  — a village unsat at d120 is reported as horizon
  truncation, named per seed. NOT a fixed-200d.
- Pilot §9: first 8 paired (156101-156108). Extend to
  16 iff ALL: 0 instrument errors both legs; armed
  sittings >=6/8 with tie-break evaluated on >=4
  (tied-max pool present); variety signal >=2 distinct
  armed initial paths OR >=2 non-Feared armed
  sittings; armed wins >= control wins - 1. Else stop,
  judge pilot only (killed-at-pilot, scaled bars),
  still write evidence. No confirm spend on an
  invisible effect.
- Instrument: clone-extend doorchoice driver/analyzer
  to doortie-* names (pg census, record-only wraps,
  say bucket incl. door beats); flags asserted per
  leg; refuses overwrite. Per-seed door table:
  offered, standings, tied set, signal values, chosen,
  both legs.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 120d, substrate env both
  legs, before DOORTIE=0 after DOORTIE=1 (DOORCHOICE=1
  both), --intervention-flags DOORTIE. Attach compare
  .md/.json + panel.json.gz under evidence/2026-12-05/
  doortie-*; never commit cases/. Panel = instrument,
  bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder-corpus refusal
  expected; baseline NOT rolled.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses as written per bar). NO per-100d
death-rate bars — pooled paired counts only.
- GATE: control sat >=8/16 (pilot >=4/8) AND 0
  instrument errors both legs AND corpus complete for
  seeds run.
- MECHANISM: armed picks recorded >=12/16 (pilot
  >=6/8 sittings; doorchoicePicks + doortieEvaluated)
  AND tied-max pool present (size >=2) on >=50% of
  armed sittings AND standings parsed for >=90% of
  armed offers (parsedAll/offers).
- PRIMARY (door variety at no win cost): distinct
  armed initial doors >=3 (pilot >=2) AND Feared
  <=60% of armed sittings (§13 DEGENERATE line) AND
  armed sat >= control sat - 1 AND armed wins >=
  control wins - 1. (Pool sizing §14b: doorchoice
  census 5-7 doors offered, tied-max pool 2-3 doors
  8/8 — distinct >=3 needs a third door to reach
  tied-max AND win the signal somewhere; named as the
  hard clause before sims, not after.)
- SECONDARY (tie preserved): chosen standing = max
  printed standing on >=90% of armed sittings
  (parse-fallback excluded from denominator, counted).
- GUARDRAILS (pooled paired counts, absolute):
  starvation armed <= control + 2 AND per-seed armed
  <= control + 1 on >=14/16 (pilot >=6/8); vp (people)
  deaths pooled armed <= control + 10; villages lost
  armed <= control + 1. Any breach = NO-GO even if
  primary hits.
- Wall numbers every leg regardless: national/table/
  wins + door distribution, wave4/5 unlocked, median
  survival (gameDays), villages lost, vp deaths,
  starvation, offered/tied/signal/chosen per sitting,
  downgrade offers/picks.
- Sense-test: read door beats/transcripts both legs;
  quote lines; do different doors read differently,
  does the chosen door match the village's story
  (why-lines vs door walked), any robotic/repeated
  voice flagged as findings.
- Classification if primary misses (§14a): signal
  sweeps one door = game-offering (why scales not
  comparable as printed); tied pool absent = substrate
  (standing stopped saturating); parse failures =
  instrument. Not CONCEPT-DEAD for door choice itself
  unless variety was reachable and still lost wins.
- Flip rule: NONE frozen. DOORTIE (and DOORCHOICE)
  stay default OFF whatever the verdict; evidence
  states a recommendation, coordinator/Steve decide.
- Proof scripts/test-sim-doortie-a.js BEFORE corpus:
  DOORTIE off byte-identical to doorchoice (incl.
  no doortie ctx), DOORCHOICE off prompt-never-read
  regardless of DOORTIE, tie-break fixtures (two
  village stories -> two different tied doors;
  strictly-highest never overridden; signal tie ->
  presented order; parse-fail fallback; downgrade
  no-signal presented order), conscript/trial/seat
  intact, counters, analyzer fixtures per bar clause
  incl. pilot gate. Re-green post-corpus/post-rebase.
  Also re-run test-sim-doorchoice-a.js.
