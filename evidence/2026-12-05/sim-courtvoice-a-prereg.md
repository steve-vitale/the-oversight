# Court-silence voice + engine verb whitelist — PREREG (arm sim-courtvoice-a)

Run: fleshout-20261205T0715Z (Loop A), axis scale-onramp, blanks #4
(court-silence voice) + #5 (engine whitelist). Base 67fd32515
(courtshape evidence tip; COURT_ANSWER default ON, HOST default lead
answer). Written and committed BEFORE any sim or code change
(MEASUREMENT §§9–12, 14–15). Frozen: win prices, deed gates,
seasoning/trust bars, court prices — untouched. No app.js change
(courtbuttons already shape-branched the card).

## Blanks (confirmed, not hypothesized)

#4 Court silence: courtmail/courtconfirm/courtshape census legs —
staged courts speak 3 lines on staging day, then NOTHING across
50–92 pending days each (1,031 pending seed-days courtshape census).
A human player who doesn't answer hears silence while speakers wait
a season. Villagers should voice the waiting — people, not a banner.

#5 Engine whitelist (sim-findings 2026-12-05, open): 
`answerNationalChoice` (hierarchy.js) branches on `pn.shape` with
else-fallbacks, so a wrong verb is silently reinterpreted as the
shape's third answer (conquest+feast → release: realm dissolved;
covenant+swear → pool; trade+swear → bargain — courtbuttons defect
map, verified pre-UI-fix). UI is fixed; the engine trap remains for
any future caller. Wrong verb must be an honest refusal/no-op with
voiced reason, never a silent reinterpretation.

Canon: docs/CANON.md ("No silent actions", "If you don't know, it
doesn't show"), docs/SCALE.md (five shapes, priced answers, REFUSE
on every beat, beats played never silent flips), MEASUREMENT
§§9–15. Voice precedent: vetvoice/defervoice (living roster speaker,
firstRef names, 7-day cadence, rotation memory least-spoken /
never-previous, dedicated mulberry32 stream never main Math.random,
default ON + env opt-out, trajectory-silence proven paired).

## Code reading (before design)

Valid shape/verb pairs enumerated from `answerNationalChoice` +
SCALE.md API + courtbuttons WANT (all three agree), 20 pairs:
- lead: feast / host / cold / refuse
- conquest: yoke / mercy / release / refuse
- belong: swear / serve / walk / refuse
- covenant: pact / pool / walk / refuse
- trade: sign / bargain / walk / refuse
Else-fallbacks today: lead else=cold, conquest else=release,
belong else=serve, covenant else=pool, trade else=bargain,
unknown-shape else=beat dies. Legacy shape-less pendingNational
(old saves): app.js maps led→lead / non-led→belong; engine today
falls into unknown-shape death — whitelist normalizes shape-less
the same way the card does (documented behavior change, proof
fixture), so rendered buttons keep working. Unknown shape string:
card offers refuse only; whitelist keeps refuse valid, every other
verb refused no-op (beat no longer dies on a stray verb).

Pending state: `state.pendingNational={led,primary,shape,villages[],
day}` staged by `stageNationalBeat`; `_checkNational` (daily via
`hierarchyDaily`) kills it aloud on exile, returns early while
pending. Voice hook: `hierarchyDaily` after `_checkNational` (court
owner file; game.js untouched), so an exile-killed court never
voices and staging day (wait 0) never voices.

## Build (frozen shape)

Both blanks in src/js/hierarchy.js only [needs-eyes].

Whitelist: at `answerNationalChoice` entry, after the no-pending
null return, before any mutation or representative computation.
Shape normalized (shape-less → led?lead:belong, stamped on pn).
Verb not in the shape's valid list → one voiced refusal line naming
the court, the answers it actually takes, and that nothing has been
decided; return `'invalid'`; pendingNational, links, pantry,
nationalLive, scaleRefused all untouched. Valid verbs fall through
to the existing branches byte-identically (no branch edited).

Voice: `_courtWaitingVoice()` — fires only when a known-shape court
is pending, scholar not exiled, wait = day − pn.day ≥ 7, and ≥7 days
since last court-voice line (state._courtVoice.lastDay; cadence not
consumed when no living speaker). Speaker: living non-scholar
roster member (they live here; the speakers rode in publicly —
perception-grounded), rotation memory state._courtVoice.speakers
{last,counts} least-spoken / never-previous-when-pool≥2 (own store,
so vet/defer voice speakers stay byte-identical voice on/off).
Dedicated mulberry32 stream (`courtvoice|day|shape`) for phrasing;
never main Math.random. Line: speaker-named, court named, waiting
villages/primary named, days waited, the priced answers in plain
words, what silence costs. Every line carries the marker
`still waiting` + court name (corpus capture, pinned in proof
against all phrasing shapes × all five court shapes). Default ON;
`COURTVOICE=0` opts out. Voice-only: no trust/opinion/price/gate/
behavior change; only state writes are _courtVoice cadence/rotation.

Default-ON rule (frozen): voice ships default ON iff bars V1–V5
pass; on any V miss the default flips to opt-in (`COURTVOICE=1`)
in the same arm and the miss is reported NO-GO (§14, no re-score).
Whitelist is a correctness fix judged by proof bars W1–W2 only;
it lands regardless of voice verdict.

## Corpus design (frozen)

- Fresh band 150801–150808 (8 seeds pilot, §9), 150d death-aware
  (reachability horizon §10; courts stage d58–104 on prior bands,
  pending tail needs the window; dead villages stop via driver).
  Freshness re-verified by this worker before prereg: zero hits for
  `\b15080[1-8]\b` over evidence/**/*.md + docs/*.md + scripts/*.js
  (git grep), and no live claim names the band (0615Z claim proposed
  it; that run used 150701–150716). No extension, no seed shopping:
  voice effect is deterministic-cadence, 8 seeds is the pilot gate;
  a confirm spend is not pre-authorized by this prereg.
- Three paired legs, identical seeds/flags except leg variables.
  Substrate pinned explicit all legs: COMPETENT_TALK=1 PARTYSTART=1
  TIERSTRIKE=1 COUNTER_ANSWER=1; RAISER_SEAT/ANSWERMAIL_DRIVE unset.
  - off: COURT_ANSWER=0 COURTVOICE=0 (courts stay pending, silent)
  - on: COURT_ANSWER=0 COURTVOICE unset (default-ON proof)
  - answered: COURT_ANSWER=1 (host default) COURTVOICE unset
    (prompt-answer no-spam leg)
- Instruments: driver scripts/courtvoice-driver-20261205.js
  (copy-extend courtshape driver: daily census + rosterAlive,
  record-only wraps, court say bucket + voice-line capture by
  marker, overwrite refusal) + analyzer
  scripts/courtvoice-analyze-20261205.js (frozen bars below).
  Proof scripts/test-courtvoice-a.js BEFORE corpus, re-green after:
  whitelist fixtures (20 valid pairs named-effect, 50 invalid
  pairs refused no-op, unknown shape, legacy shape-less, no-pending),
  voice fixtures (cadence 7d, rotation, opt-out, no-court silence,
  prompt-answer silence, exile silence, marker × shapes),
  paired-silence fixture (dedicated RNG: Math.random stream
  untouched), analyzer verdict fixtures, driver flag/overwrite
  fixtures. Regressions: test-courtbuttons-a, test-courtshape-a,
  test-courtconfirm-a, test-courtmail-a re-green.
- Balanced panel (§15): NOT run — pure voice + refusal-only
  whitelist; paired off/on trajectory identity (V4) is a strictly
  stronger instrument for "nothing else changed" than a panel
  screen, and courtshape's panel already covers the answered-court
  substrate. Panel is instrument, bars are judge. Telemetry-check
  vs scale-wall baseline attempted at closeout; recorder-refusal
  expected, baseline NOT rolled. Wall numbers (national/table/wins,
  wave4/5, median survival, deaths) reported all legs.

## Frozen bars

- **V1 gate:** off leg stages a court on ≥4/8 seeds, pending
  seed-days ≥150 pooled, 0 instrument errors all legs, 24/24
  corpus files. (Prior bands staged 6–7 of first 8.)
- **V2 fires/cadence:** on leg voice lines ≥1 on every seed with
  ≥14 pending days; pooled lines ≥8; every line's day has a pending
  court in daily snapshot ±1 with wait ≥6 (snapshot timing);
  per-seed line gaps ≥7 days; per-seed count ≤ ceil(pendingDays/7)+1.
- **V3 speakers:** pooled distinct speakers ≥4; no same-speaker
  streak >2 within a seed, excluding line-days where living roster
  (rosterAlive snapshot) <3 — a village of two cannot rotate.
- **V4 silence/identity:** off leg 0 voice lines; paired off/on
  per seed: daily census arrays identical, deaths identical, calls
  identical, wall identical, sayCount difference == on-leg voice
  line count exactly (nothing else spoke differently).
- **V5 answered no-spam:** answered leg every voice line (if any)
  sits on a pending day with wait ≥6 snapshot-side; prompt-answer
  silence itself is proof-fixture judged. Answered count reported.
- **W1 whitelist invalid:** proof — every invalid shape/verb pair
  (50) returns 'invalid', voiced reason naming valid answers,
  pending/links/pantry/national/refused byte-unchanged; unknown
  shape non-refuse verbs likewise; no-pending returns null silent.
- **W2 whitelist valid:** proof — all 20 valid pairs land their
  named effect exactly as courtbuttons EXPECT; legacy shape-less
  lead/belong valid verbs work; courtbuttons/courtshape/
  courtconfirm/courtmail proofs re-green.

GO = V1–V5 + W1–W2. Voice default ON kept only on GO.
Sense-test (binding, §4): read actual waiting lines in corpus —
people who know a court is waiting, or robotic/repeated? Flag in
evidence either way. Metric review section required (§14).
