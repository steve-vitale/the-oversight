# CAPDAMP 124-seed screen-then-pair — EVIDENCE (arm sim-capdamp124-a)

Run fleshout-20261218T2015Z, adoption finish under
fleshout-20261218T2315Z (stale-lock recovery of dead
2015Z; original worker timed out with corpora committed,
evidence/panel/telemetry outstanding — finished here
per frozen prereg, no redesign, no re-score). Axis
scale-onramp. Base 996885b85, prereg+instruments+proof
6df546939 frozen before screen, screen corpus+summary
ecd549c9d, paired corpus+summary d1d031b5d. Canon:
docs/CANON.md + docs/TABLE.md + MEASUREMENT §§9-12,
14-15 read; still no canon doc covers capstone voice
wording/cap spend/damping — ground truth table.js
(prior arms same finding). Zero src change; CAPDAMP
stays opt-in; NO flip in-arm either way — GO earns a
flip arm next run. Proof scripts/test-sim-capdamp124-a.js
re-run green 11/11 at adoption (gate form, off = exact
CAPRESERVE, deferral persists/reverts, empty immediate,
reserve+ceiling 6, numeric silent, truth, CAPVOICE=0,
analyzer broken controls, selection/dawn/floor controls).

Corpus validation at adoption: screen 124/124 files
(control only, seeds 271101-271224, anchor 6df546939acb,
flags exact: CAPSPEND=1, CAPRESERVE/CAPDAMP unset,
substrate pinned as prereg); paired 24/24 (8 seeds x
control/mid/treatment, anchor ecd549c9d93a, flags exact
per leg — treatment sole delta vs mid is CAPDAMP=1).
Filename seed/leg labels match file contents, errors 0.
Paired control rerun is identical to screen control on
all 8 seeds (lag/empty/utterances/class/gameDays exact).

## Screen: gate cleared

SELECTED 11/124 (8.9%) at frozen lag>=3 AND empty>=1,
>= 8 gate: 271101 (13/10), 271129 (17/17), 271154
(17/17), 271176 (17/17), 271177 (8/1), 271183 (12/12),
271184 (4/4), 271187 (7/6), 271195 (5/5), 271200
(15/15), 271220 (20/20) lag/empty. Paired pilot on
FIRST 8 in seed order; selected 11 < 16, so no
extension — verdict at 8 per prereg. Incidence matches
capdampscreen's 6/64 (9.4%): the 124 pool priced at
90% for 8 delivered 11. Lag-positive 17/124, pool lag
183d / empty 130d. Near-misses: 271133 lag 39 empty 0
(the deepest silence in the pool fails the empty term)
and 271194 lag 3 empty 0 — relaxing the empty term
would have selected 13/124; that remains a defended
prereg call for a future arm, not a re-score here.

## Verdict vs frozen bars (§14 binding, pilot 8): GO

GATE pass: corpus complete (124 + 24), errors 0, flags
exact per leg, stack fires every leg (initStamps 13 +
sweeps 6 + launches 8, identical legs).
CONTACT pass: control lag 95 >= 24, empty-lag 84 >= 8,
treatment damped dawns 21 >= 2 (mid max 6/seed < 7, so
the damped-dawn term carries it). Screened selection
guaranteed contact by construction, as designed — this
certifies the mechanism on contact villages, not
organic incidence (priced above at 8.9%).
PRIMARY pass, every term: treatment empty-lag 0;
max lag/seed 3 <= 4; lag total 13 <= max(4, 95/2=47.5);
numeric-spend 0; truth 37/37 = 100%; utterances
37 >= 3; blocker-contact 24 >= 2; last-gate voiced on
7/7 treatment seeds reaching it at dawn (control 0/7,
mid 7/7; 271176 never reached it at dawn in any leg).
SPAM pass (treatment): max 6/seed <= 6; consecutive
pairs max 1/seed <= 1; same-sig re-voices max 1/seed
<= 1; min-gap violations 0 (mid 8, control 6 — damping
is what zeroes them).
IDENTITY pass: per-seed all legs identical on
won/national/sat/full/fullEver/deedMet/faced5/wave5/
lost/gameDays/personDeaths/totalDeaths, diffs 0.
Voice-only, as claimed.
GUARDRAILS pass vs control: national 8, wins 7, sat 7,
full 4, wave5 8 — all flat; people deaths 32 = 32
(bar <= 36); median gameDays 93 = 93; lost 0 = 0;
max blockers 4 <= 5; max line 547 <= 700 chars.
GO = all bars. Convergence: capvoice spend/damping
mechanism converged on screened contact villages;
NOT converged on full seat or organic scale (below).
Successor: flip arm next run (CAPSPEND+CAPRESERVE+
CAPDAMP defaults), per prereg — not landed here.

Attribution (mid leg): CAPRESERVE alone does most of
the silence repair — mid lag 1, empty 0, utterances 38,
last-gate 7/7. CAPDAMP's marginal effect is cadence:
min-gap violations 8 -> 0 and max utterances 6 -> 6
with spacing, bought at lag 1 -> 13 (bounded deferrals,
max 3/seed, empty-lag still 0 because empty-blocker
states voice immediately). That trade is the design:
never silent on the last gate, never metronome.

## Wall numbers

Screen pool 124 (control, organic): national 102/124,
sat 117/124 (full 16, lesser 101), fullEver 16/124,
wins 117/124, wave5 73/124, lost 5/124, median
gameDays 91, people deaths 742. Classes: full 16,
deed-met-but-lesser 30, deed-unmet-at-sit 71,
never-sat 2, lost 5. Plain read: ordinary villages
sit lesser ~d91 with the deed unmet — the cap-voice
defect lives in the ~9% that reach a deliverable
capstone early and wait in a long lesser window.
No convergence claim from this arm: voice-only,
screened paired seeds, wall flat by identity.

Selected 11 (screened, NOT organic rates): national
11/11, sat 10/11 (full 6, lesser 4), wins 10/11,
wave5 11/11, lost 0, median 90, people 49, pooled
lag 135 / empty 124, utterances 33 (3/seed — cap
spent in every selected control village).
Paired first-8 (screened, all legs identical):
national 8/8, sat 7/8 (full 4, lesser 3), wins 7/8,
wave5 8/8, lost 0, median 93, people 32. Classes:
full 4, deed-met-but-lesser 3 (sole gate capstone-
undelivered), never-sat 1 (271129).

## Sense-test (all 37 treatment lines + control/mid read)

Treatment lines all truthful at say-time, none stale
or false; last-gate line lands on the dawn it forms
(271101 d80, 271129 d126, 271154 d66, 271177 d94,
271183 d81, 271184 d79, 271187 d84) where control
never voices it at all — control spends its 3 lines
early (e.g. 271154 d56/d59/d62) then goes silent for
the 17 empty-lag days that matter. Cadence in
treatment is spaced (mostly 3-7d gaps, rotating
speakers); two adjacent-day pairs (271154 d65/66,
271184 d67/68) are state changes with different
speakers, not metronome. Template repetition is real
("Paperwork, but ours" 3x on 271154) but each repeat
carries a shrinking blocker list, so it reads as a
ledger being updated aloud, not a stuck record.
Two honest wrinkles, both truthful: 271129 voices
last-gate d126, then regional-standing blocker again
d138, then last-gate d141 — standing oscillates and
the voice follows it; a player could read flip-flop
where the sim means "the gate moved." 271154/271184
voice last-gate then short-by-1 days later (d66->d73,
d79->d84) as the payable pair breaks — correct, and
arguably the most useful lines in the corpus.
271176 never reaches last-gate at dawn; treatment
voices the short-by-1 state d62/d66/d70/d73 with
shrinking blockers — timely, no spam. Sense: PASS.

## Village assessment

271101/271183/271187/271177 thrived to full seats;
in control nobody ever said delivery was the last
gate (10/12/6/1 empty-lag days), in treatment a named
villager says it the dawn it becomes true. 271129 is
the long waiter: lesser window 109d, cap-state 79d,
national only d125, never sat by d145 — control silent
17 empty days, treatment voices d126/d138/d141 as the
gate forms, un-forms, re-forms. 271154/271176/271184
sat lesser with the deed met and capstone undelivered
sole gate — voice is timely in treatment; delivery /
payable-pair survival is the choke above voice, same
as capdamp16 found. Who thrived/died identical all
legs by construction (people deaths 32, causes led by
monster 7, the wild 5, The Editor 4). Blank filled:
none shipped (opt-in only, flip earned not taken).
Blank documented: contact incidence 11/124 and the
empty-term near-miss 271133 (lag 39, empty 0).

## Panel (§15) / telemetry

Panel: before CAPSPEND+CAPRESERVE=1 / after +CAPDAMP=1,
competent, pilot 8 screened seeds (selection disclosed:
long-lesser-window villages by construction), 150d,
substrate env, CAPDAMP declared intervention.
review_required screen label (compare exit 2), every
observed metric delta exactly 0 — table win/entry/
sitting 0.875, national 1.0, player deaths 1.375/run,
village deaths 86.375/run; no regression_watch.
Attached capdamp124-panel-{before,after}.json.gz +
compare md/json. Panel blind to voice; bars judge —
GO stands. (Before leg 8 cases/9 cached jobs, after
8 cases/7 cached; first after attempt hit a 270s
timeout at 7/9 jobs under load, cache carried the
rerun. Registry heartbeat lock jammed >120s once
during adoption, retry skipped — infra note only.)
Telemetry-check vs scale-wall baseline on treatment
corpus, verbatim: "telemetry-check: refusing
recorder-corpus input: all 8 --current rows carry
top-level anchorCommit, so they are sweep recorder
rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline
here. Pass --allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to
reseed a baseline from these files." exit 2; baseline
NOT rolled. Expected refusal, same as capdamp16.

## Metric review (§14)

Metrics held; the screen-then-pair design did exactly
what capdampscreen priced: 124 pool -> 11 selected ->
contact guaranteed, mechanism judged. Two notes for
the flip arm, not re-scores: (1) the lag floor
max(4, control/2) is generous when control lag is 95
— treatment lag 13 passes easily while mid sits at 1;
the binding protection is empty-lag = 0 + max/seed
<= 4, and both held with margin. A flip prereg could
tighten total lag to an absolute bound (e.g. <= 2/seed
average) without changing this verdict. (2) Min-gap
violations (mid 8 -> treatment 0) is CAPDAMP's real
marginal metric and deserves primary status in the
flip arm alongside empty-lag; utterance count alone
(38 -> 37) hides the cadence effect. Dawn-snapshot
last-gate term worked as designed (7 reached, 7
voiced; census agrees here). Incidence 8.9% at
lag>=3+empty>=1 is now measured on 188 pooled screen
seeds (17/188) — future contact terms should price it.

## Findings lines for coordinator

- [open] 2026-12-18 — table — CAPDAMP screen-then-pair
  GO at pilot 8 (sim-capdamp124-a, pool 271101-224):
  selected 11/124 (8.9%), control lag 95 empty 84
  last-gate 0/7, mid lag 1 empty 0 utts 38 min-gap
  viol 8, treatment lag 13 empty 0 utts 37 damped 21
  last-gate 7/7 min-gap viol 0, identity exact, panel
  flat review_required, telemetry recorder-refusal
  baseline not rolled, zero src change. Flip arm next
  run per prereg (CAPSPEND+CAPRESERVE+CAPDAMP defaults);
  no flip in-arm.
- [open] 2026-12-18 — table — cap-material contact
  incidence now 17/188 pooled screens (9.0%) at
  lag>=3+empty>=1; deepest silence 271133 lag 39
  empty 0 fails empty term — relaxing it selects
  13/124 here, defended prereg call only. CAPRESERVE
  does most silence repair (mid lag 1); CAPDAMP buys
  cadence (min-gap 8->0) at bounded lag (1->13).
