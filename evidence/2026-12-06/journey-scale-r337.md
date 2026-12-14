# Journey scale r337 — charter-road staging (Lane A leg 3)

Run `playtest-loop-a-20261206T0543Z`, base master `9e66f2074`.
Prereg `evidence/2026-12-06/journey-scale-r337-prereg.md`
(8c292a65b, frozen before pilot); build fe51ba1fb
[needs-eyes]. Paired TRADEPEER off/on, same seeds
175101–175108, DAYS=140 death-aware, door substrate
(DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT default ON,
WAITFULL/CAPFIRST OFF sit-first; no SITVERB pin — deviation
from r332 disclosed in prereg, never scored against r332).
CHARTERVOICE default ON both arms. Pilot 175101–175104 paired
gate PASS (errors 0, residual 0, census rows present) →
extended to full 8 paired. Analyzer exit 0, residual 0.
Proof `scripts/test-journey-scale-r337.js` 20/20 pre-panel
and 20/20 post-panel. Existing suites: courtvoice 45/45,
trustremind 12/12, ladder-cap 27/27; test-hierarchy.js fails
pre-existing harness error (`Text is not defined` in its own
loader/genCharacter, untouched by this change).
Telemetry: attempted vs scale baseline — recorder-corpus
refusal (known), baseline NOT rolled, no LOUD lines to judge.
§15: paired same-seed census is the comparison (prereg).

## Verdict vs frozen bars (§14 metric binding)

- **GATE: PASS.** 16/16 runs, instrument errors 0, residual 0.
- **PRIMARY: NO-GO** — deep-road clause missed, formation
  clauses passed. ON 3/8 seeds formed ≥1 trade bond vs OFF
  0/8 (bar ≥3/8 and ON>OFF: both met); 4 proposals, 4 formed,
  0 countered, 0 declined. But 0/8 ON reached 3 bonds (max 2,
  seed 175108), 0 charter-ready days, 0 national-trade shape
  (bar ≥1/8 any). The road now starts; it does not yet seal.
- **VOICE: GO.** Strict charter-voice lines on 4/4 eligible
  seeds pooled (bar ≥50%), 8 lines total (OFF 7 on 3 seeds,
  ON 1 — the verb usually proposes the same dawn eligibility
  appears, before the voice needs to nag), 0 untruthful
  (say-time snapshot cross-check: peer, bond count, clause).
- **GUARDRAIL: PASS.** Wins ON 8/8 = OFF 8/8; national-ever
  ON 4/8 = OFF 4/8 (all lead shape). Villager deaths ON 38
  vs OFF 40 pooled, starvation 0 both.

## Why the deep road missed (mechanism)

Eligibility is the wall, not the ask. A charter peer must be
known + opinion ≥10 + **no active link of any kind**, and
warm known villages mostly get linked by the lead road first:
5/8 seeds never had a single eligible census day in either
arm (max opinion 8–20, but those fires were already
subordinates or unknown). Where eligibility existed it
converted immediately: 175101 eligible d82 → proposed+formed
d82; 175107 eligible from d41 → formed d41; 175108 formed
d77 and d84 (two bonds). Three simultaneous eligible peers
before the lesser seat (d90–101) basically never happens on
this substrate, and seasoning (30d + trust 40) puts a sealed
charter past the sit horizon even when bonds form late.
Next lever candidates (not built): courtship of unlinked
peers before the lead road absorbs them (opinion climb verbs
aimed at a third fire), or accept charter as a player-chosen
road staged by the voice and stop expecting the sim to seal
it. TRADEPEER stays opt-in (primary NO-GO); CHARTERVOICE
default-ON stands on the voice GO — it names a real,
askable road truthfully and costs nothing when ineligible.

## Village assessment (plain words)

All sixteen villages lived, sat the lesser seat, and won
(feared 7/8, beloved 1/8 per arm; sit d90–101). Regional
8/8 both arms; national 4/8 both arms, always by leading
subordinates, never by charter. Villager deaths 38–40 pooled
per arm, no starvation, no village lost. What was missing
before this run: any mention that trade bonds exist. OFF
villages with an askable peer now hear it named (175107 heard
it four times across 44 eligible days and still never asked —
that is the player-button gap the voice exposes). ON villages
asked every time they could and were accepted every time;
the charter simply ran out of warm unlinked fires and season
before the seat.

## People check (sense-testing)

Charter lines read as a person wanting something specific,
with true anchors. Specimens: OFF 175101 d82 Marcus: "If we
want the charter road, The Red Table II is where it starts —
known to us, warm toward Haven, no link yet. We hold none of
three trade bonds; three routes seasoned a full season seal
the charter. Tariff 1,000 kcal a week comes in, and no mutual
defense goes out. That is the whole bargain, said plainly."
ON 175108 d77 Chantal names Emberhold at "one of three"
the same day Thornfield's bond formed; the verb proposed to
Emberhold at d84 after its throttle — voice and verb chain
sensibly. Formation lines name the clause ("no mutual
defense") at trust 30. Minor blemish: hash pick repeated one
variant verbatim on OFF 175107 (d61 Sam, d75 Daniyar) —
same words, different speaker, 14 days apart; acceptable,
noted. Double-goodbye watch: 0 conversation double-goodbyes
in the captured say bucket (10 hits, all Callback counter
lines); bucket is filtered, not a full transcript — disclosed.
No fabricated shared history in charter lines; eligibility is
perception-gated (known villages only, proof-pinned).

## Blank filled / documented

Filled: the charter road is now voiced in-world when askable
and the competent player can walk it (opt-in verb). Documented:
sealing needs three warm unlinked peers + a season, which
ordinary play does not supply before the seat — eligibility
scarcity, not proposal friction, is the binding term.

## Reachable / fun / winnable (scale leg)

Reachable: yes for the first bond (voice names it, ask
converts 4/4); the sealed charter remains effectively
unreachable in sim play. Fun: the voice gives the scale leg
a named economic choice beside leading subordinates.
Winnable: unchanged — 8/8 wins both arms, all lesser; the
charter neither helps nor hurts the seat yet.

## Metric review (§14)

Bars held and bound: primary NO-GO is the deep-road clause,
not re-scored. Two honest caveats. (1) Eligible-seed voice
denominator is census-day based; ON seeds that propose at
dawn never show an eligible census day, so pooled eligible
(4) undercounts ON eligibility — voice GO rests mostly on
OFF seeds, disclosed. Next census should snapshot eligibility
at dawn before the verb. (2) "Seeds with bond" counts census
days; a bond formed and broken between censuses would miss —
none observed (formation calls 4 = bonds seen). Convergence:
converging — proposal friction solved, eligibility/seasoning
named as the wall.

## Findings for coordinator

- [open] 2026-12-06 — scale/charter — r337 charter-road
  staging: PRIMARY NO-GO (deep road: max 2 bonds, 0
  charter-ready, 0 trade-national; formation 3/8 ON vs 0/8
  OFF, 4/4 proposals formed), VOICE GO (4/4 eligible seeds,
  8 lines, 0 untruthful), guardrail clean (wins 8/8=8/8,
  national 4/8=4/8 lead). CHARTERVOICE default-ON stands;
  TRADEPEER stays opt-in. Wall is eligibility: warm known
  peers get absorbed by the lead road; 5/8 seeds never had
  an eligible day. Next: courtship aimed at unlinked third
  fires, or accept charter as player-chosen road.

Commits: 8c292a65b prereg+instruments; fe51ba1fb build
[needs-eyes]; evidence+corpus this commit. Corpus:
perseed-journey-scale-r337-{off,on}/ (8+8 JSON, ~6.2M each
arm) + pilot/full summaries.
