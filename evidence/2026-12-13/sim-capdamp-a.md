# CAPDAMP damped material-exempt voice — EVIDENCE (arm sim-capdamp-a)

Run fleshout-20261213T0015Z Loop A, axis scale-onramp.
Base dfb0c37fb, prereg 088b36de8 frozen before corpus,
lever+instruments 86ba8654d [needs-eyes] (CAPDAMP=1
layered on CAPSPEND=1+CAPRESERVE=1, off = exact
CAPRESERVE), pilot corpus e7612cdc2, panel 60ca2a40f.
Band 256101-256116: pilot seeds 256101-108 verified
whole-token unused; DISCLOSURE: late full-repo grep
found extension seed 256113 already present in
evidence/2026-10-14/sim-subaid-b-confirm.json (prereg
grep covered .md/scripts, missed .json) — extension
was unspent regardless, pilot unaffected, but the
band was not fully fresh as prereg claimed. Three legs
paired identical seeds: control CAPSPEND=1, mid
+CAPRESERVE=1 (undamped), treatment +CAPDAMP=1,
competent, shipped-stack substrate (flipped flags
unset = ON, CAPVOICE/CAPVOICETRUTH unset = shipped ON,
other opt-ins pinned =0 incl SOLESHORT), 150d
death-aware win-truncated. Pilot 256101-108 all legs
(24/24 files, errors 0). Extension NOT spent: pilot
gate missed (below), frozen rule honored. Proof
scripts/test-sim-capdamp-a.js 10/10 on two seeds
(gate form, off = exact CAPRESERVE ceiling-8
consecutive voices, deferral persists/reverts, empty
immediate, reserve slot + ceiling 6, numeric silent,
truth, CAPVOICE=0, analyzer broken controls);
capreserve 9/9, capspend 8/8, capvoicetruth 8/8
regression. src/js/table.js only game-code file.
Telemetry vs scale-wall baseline attempted verbatim
— REFUSED: "telemetry-check: refusing recorder-corpus
input: all 8 --current rows carry top-level
anchorCommit, so they are sweep recorder rows, not
runs. Recorder corpora are compared with sweep-compare
tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to
reseed a baseline from these files." exit 2; baseline
NOT rolled. Canon: docs/CANON.md + docs/TABLE.md +
docs/SYSTEM-VOICE.md read at prereg; no canon doc
covers capstone voice wording/cap spend/damping —
ground truth table.js + TABLE.md.

## Design tested

(b) material-exempt + flap damping: all three gates
=1 gives ceiling 6 utterances/village (one number =
spam guardrail <=6, sense-defended: ~one ledger remark
a week over the d46-90 window, not narration every
3 days); non-last-gate voices stop at count 5 (6th
slot reserved for deliverable+zero-blockers); a voice
while other blockers remain is deferred until >=4
days after the previous voice, stamp untouched
(persists -> voices at expiry, reverts -> never
voices); empty-blocker voices gap-exempt. Lag-
corrected cap-material metric: silence counts only
from the second dawn (same sig at previous eligible
census, still unvoiced), transition day is grace.

## Verdict vs frozen bars (§14 binding, pilot 8): NO-GO, killed-at-pilot

GATE pass: corpus complete 24/24, errors 0, flags
exact per leg, stack fires (initStamps 5 + sweeps 5 +
launches 5, identical legs).
PILOT GATE FAIL, one term — CONTACT: control lag-
corrected silence 42 days (>= 12 pass) but on only
1 seed (256106; bar >= 2 seeds > 0). Damping contact
pass (treatment damped dawns 3 >= 2). Every other
term passes: treatment lag 3 total (<= control/2),
max per seed 3 <= 4, empty-blocker lag 0, numeric-
spend 0, truth 10/10 = 100%, utterances 10 >= 3,
last-gate voiced 1/1 treatment (control 0/1, mid
1/1), spam max 4 <= 6, consecutive pairs 0 <= 1,
same-sig re-voices 0, min-gap violations 0, identity
exact all legs, wall flat, guardrails all pass.
Extension 256109-116 unspent (and 256113 not fresh,
above). All three flags stay opt-in, no flip. §14
forbids re-scoring the contact miss.
Classification §14a: SUBSTRATE-MISSING (contact
concentrated): the silence defect on this band lives
in one village's long tail (256106: 42 empty-lag
days), not spread across seeds; the pilot cannot
certify the package at the frozen breadth. NOT
concept-dead: mechanism did exactly its claim on the
one contact seed (below), and NOT metric-broken on
the lag definition itself — lag correction worked
(mid leg lag 0 where old definition would charge
transition days; treatment lag 3 = bounded deferral,
empty-lag 0). The seed-count contact term is the
band-luck term; successor sizing in metric review.

## Wall numbers (pilot 8, all legs identical)

national 5/8, sat/table 8/8 (full 1, lesser 7),
fullEver 1/8, wins 8/8, wave5-unlocked 4/8, wave4
8/8, deed-met at sit 3/8, deed-met-but-lesser 2/8,
deed-unmet 5/8 (wave5-never-unlocked 4), lost 0/8,
median gameDays 92, people deaths 47 (monster 14,
wild 12, Gavel 3, rest scattered), monster deaths
650, starvation 1. Classes: full 1, deed-met-but-
lesser 2, deed-unmet-at-sit 5. Organic read, plain:
voice-only arm, no convergence claim. Identity exact
per-seed across all three legs on all frozen fields —
voice does not feed policy/outcomes. Full seat gated
first by wave-5 unlock/deed (5/8 deed-unmet), then
capstone delivery (2 deed-met sat lesser).

## Voice numbers (pilot 8)

Control (CAPSPEND): utterances 9, truth 9/9, numeric
0, lag 42d all empty-blocker all 256106 (last-gate
state from d62, cap spent d60, silent to full sit
d105), last-gate reached 1 seed voiced 0, max 3/seed,
consecutive pairs 1.
Mid (+CAPRESERVE undamped): utterances 10, truth
10/10, lag 0, empty-lag 0, last-gate 1/1 (d62), max
4/seed, consecutive pairs 1 (256106 d49/d50), min-gap
violations 1.
Treatment (+CAPDAMP): utterances 10, truth 10/10,
lag 3d (256106 deferral window), empty-lag 0,
damped dawns 3, last-gate 1/1 (d62, same dawn as
mid), max 4/seed, consecutive pairs 0, min-gap
violations 0, blocker-contact 9, max blockers 4,
max line 534 chars. Five seeds never reached
capvoice state (never-ready capstone) — voice is a
lesser-window surface only, silent there honestly.
256103/256104/256108 lines identical all legs
(spaced >= 7d, damping never engaged).

## Sense-test (all 10 treatment lines read)

All truthful, none stale: the one deferred line,
256106 d53 Dale Hoffman "Paperwork, but ours: the
capstone deed — the military tribute — deliverable
now, from Haven... the ledger still wants: only 0 of
2 different wave-5 monsters faced; only 2 of 3 crises
weathered; standing is regional..." — deferred from
d50 (wave-4 gate closed overnight after the d49
4-blocker line), spoken at gap expiry with blockers
still exactly as named. Mid leg said the same news
d50 as a consecutive-dawn near-duplicate of d49 (same
payable pair Naran Tumen/Rosa Mendez, one blocker
dropped); treatment's 4-day cadence reads as a ledger
keeper, mid's reads as narration. Empty exemption
timely: d60 Rosa Mendez (standing closes), d62 Dale
Hoffman "...And that delivery is the last gate the
ledger names." — 2 days later, immediate, right line;
control never voiced it in 42 lag days. 256108 d91
short line on sit day (deliverable -> short flip,
David Kim, truthful) is the one abrupt note — real
news, honestly framed. No robotic cadence, no
near-duplicate pair in treatment.

## Panel (§15)

review_required screen (8 paired competent cases,
pilot seeds, 150d, substrate env, CAPDAMP declared
intervention before CAPSPEND+CAPRESERVE / after all
three, --par 4; both legs 8 cases, 0 cached): every
observed metric delta exactly 0 — table win/entry/
sitting 1 = 1, national 0.625 = 0.625, player deaths
2.375 = 2.375, village deaths 87.125 = 87.125.
review_required is the screen label (luck percentiles
insufficient/not_observed), no regression_watch.
Attached capdamp-panel-{before,after}.json.gz +
compare md/json; compare exit 2 is the
review_required label, files written. Panel blind to
voice spend; prereg bars judge (§15) — NO-GO stands.

## Village assessment

256106 is the whole arm in one village: control
spends 3 voices d49/d50/d60, last-gate state arrives
d62, silence 42 lag days to the d105 full sit — the
village delivered and sat full without hearing
delivery was the last gate. Mid voices it d62 but
narrates d49/d50 consecutive. Treatment: d49, d53
(deferred, truthful), d60, d62 last-gate — same
information, weekly cadence, no silence where it
matters. Who thrived/died identical all legs by
construction. 256108 heard deliverable d71/d78,
flipped short d91, sat lesser deed-met-but-lesser —
voice timely, delivery/veteran survival is the choke
above voice. Five villages never got a deed in hand
to name. Blank filled: none shipped (opt-in only).
Blank documented: contact breadth — defect is a
long-tail-per-seed phenomenon (1/8 seeds here, 2/8
capreserve, 4/8 capspend), so 8-seed pilots keep
measuring band luck on breadth while depth is ample.

## Successor lever (named, not landed)

Fresh band (whole-token grep incl .json), same
design, contact sized to the phenomenon: either
16-seed pilot outright (pooled terms as pilot gate),
or contact bar = lag total + empty-lag presence
without seed-count, defended in prereg by the
long-tail shape across three bands. Do not re-run
this band/extension. Spam ceiling 6 was never
approached (max 4) — churn-seed spam still untested
organically; successor should keep mid leg so undamped
spam on identical seeds is measured, and keep damped-
dawn contact. Convergence: NOT converged on capvoice
spend (mechanism + lag metric work on contact seed;
breadth uncertified); NOT converged on full seat
(voice-only arm).

## Metric review (§14)

Lag correction held: mid lag 0 (old definition
charged 4 transition days on capreserve treatment),
treatment lag 3 is real bounded deferral, empty-lag
0 isolates the decision-relevant silence exactly.
Contact seed-count term (>= 2 seeds) measured band
breadth, not defect presence: 42 days on one seed is
ample depth, and capspend/capreserve bands showed
the defect concentrates in long lesser windows.
That term is mine, frozen, and binding — this run
stays NO-GO; resizing is for the next prereg (above),
not a re-score. Band-freshness grep must include
.json evidence (256113 disclosure). Damped-dawn
contact worked as designed (3, all on the churn
seed). One ceiling number (6) removed the 8-vs-6
inconsistency; ceiling itself untested at max 4.

## Findings lines for coordinator

- [open] 2026-12-13 — table — CAPDAMP damped
  material-exempt NO-GO killed-at-pilot
  (sim-capdamp-a, band 256101-108, 3 legs): contact
  fail only — control lag-corrected silence 42d on
  1 seed < 2-seed bar; treatment lag 3 bounded,
  empty-lag 0, damped dawns 3, spam max 4 consec 0
  (mid consec 1), truth 10/10, last-gate 1/1 vs
  control 0/1, identity exact, wall flat (national
  5, sat 8, full 1, wins 8, wave5 4, median 92,
  people 47). Opt-in stays, extension unspent.
  SUBSTRATE-MISSING (contact concentrated), not
  concept-dead.
- [open] 2026-12-13 — table — cap-material defect is
  long-tail per seed (1/8, 2/8, 4/8 seeds across
  capdamp/capreserve/capspend bands; 42 lag days on
  the one seed): 8-seed pilot seed-count contact
  bars measure band luck. Successor: 16-seed pilot
  or total+empty-lag contact, fresh band, grep incl
  .json (256113 was already used in Oct evidence).
- [open] 2026-12-13 — table — lag-corrected metric
  validated: mid (undamped) lag 0, treatment lag =
  bounded deferral only, empty-blocker lag isolates
  last-gate silence (control 42, treatment 0).
  Damping cadence sense-read clean: deferred line
  truthful at expiry, last-gate immediate.
