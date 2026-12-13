# CAPDAMP16 16-seed contact retest — EVIDENCE (arm sim-capdamp16-a)

Run fleshout-20261213T0215Z Loop A, axis scale-onramp.
Base 7d22341e2, prereg e5f20b086 frozen before corpus,
instruments+proof 8a8cc98c0 (no src change — CAPDAMP
exists opt-in, layered CAPSPEND+CAPRESERVE+CAPDAMP),
corpus+summary 3d621856e, panel 7be68e34c. Band
258101-258116 fresh (whole-token md/js/date-json/
filenames zero; deep perseed json disclosed unscanned
in prereg). Three legs paired identical seeds: control
CAPSPEND=1, mid +CAPRESERVE=1 (undamped), treatment
+CAPDAMP=1, competent, shipped-stack substrate, 150d
death-aware win-truncated, 16 seeds outright (48/48
files, errors 0). Proof scripts/test-sim-capdamp16-a.js
10/10 (gate form, off = exact CAPRESERVE, deferral
persists/reverts, empty immediate, reserve+ceiling 6,
numeric silent, truth, CAPVOICE=0, analyzer broken
controls incl contact). Telemetry vs scale-wall baseline
attempted verbatim — REFUSED: "telemetry-check: refusing
recorder-corpus input: all 16 --current rows carry
top-level anchorCommit, so they are sweep recorder rows,
not runs. Recorder corpora are compared with sweep-compare
tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to
reseed a baseline from these files." exit 2; baseline
NOT rolled. Canon: docs/CANON.md + docs/TABLE.md +
docs/SYSTEM-VOICE.md; no canon doc covers capstone voice
wording/cap spend/damping — ground truth table.js.

## Verdict vs frozen bars (§14 binding, 16 seeds): NO-GO

GATE pass: corpus 48/48, errors 0, flags exact per leg,
stack fires (initStamps 10 + sweeps 3 + launches 14,
identical legs).
CONTACT FAIL, silence terms: control lag-corrected
silence 2 days total (bar >= 24), empty-blocker lag 2
(bar >= 8), on 1 seed (258102). Damping contact pass:
treatment damped dawns 4 >= 4 (mid max 5/seed < 7, so
damped-dawn term carried it). This band simply did not
contain the long-tail silence defect: control villages
traversed few material states before sitting (max 3
utterances/seed, cap rarely spent — cap-3 silence
reasons 11 census days but lag-corrected only 2).
PRIMARY fail, two terms: last-gate voiced 2/3 treatment
seeds reaching it (258106 census-timing, below), and
treatment lag total 2 > control lag/2 = 1 (relative bar
with a near-zero denominator; treatment lag is 2 bounded
1-day deferrals, max/seed 1 <= 4 pass). Every other term
passes: treatment empty-lag 0, numeric-spend 0, truth
18/18 = 100%, utterances 18 >= 6, blocker-contact 12
>= 2, spam max 5 <= 6, consecutive pairs max 1 <= 1,
same-sig re-voices 0, min-gap violations 0 (mid 2,
control 2), identity exact all legs, guardrails all
pass, wall flat.
Classification §14a: SUBSTRATE-MISSING (contact absent
on this band), with a metric-timing note on last-gate
(below). NOT concept-dead: damping did its claim where
it engaged (258102 d61->d62 deferral, 258108 d65 flip
filtered, min-gap violations 2->0 vs mid, empty-lag 0,
last-gate voiced on both dawn-reached seeds). All three
flags stay opt-in; GO would have earned a flip arm next
(prereg rule), NO-GO earns nothing. Band not re-run.
Four bands now: defect depth 57/46/42 lag days on
capspend/capreserve/capdamp bands, 2 here — contact is
band-luck at 16 seeds too when villages sit early
(median 94d, 15/16 sat) and traverse few cap states.

## The 258106 last-gate term (metric timing)

Analyzer lastGateReached is census-based (daily census
deliverable + zero other blockers). 258106 census d84
shows that state, but the dawn beat that day voiced
deliverable WITH the wave-5 blocker ("only 1 of 2
different wave-5 monsters faced", Anthony Foster), the
second wave-5 face landed later d84, and by d85 dawn
the state had flipped short (payable veteran lost) —
voiced immediately as short-empty ("Close that gap and
no other gate the ledger names stands in the way",
Luis Fernandez). Identical in all three legs. The
deliverable+zero state never existed at a dawn, so no
design could voice the last-gate line; the census
definition charges it anyway. Binding as frozen — this
run stays NO-GO — but the successor metric should define
reached-at-dawn (say-time snapshot), not census.

## Wall numbers (16 seeds, all legs identical)

national 14/16, sat/table 15/16 (full 2, lesser 13),
fullEver 2/16, wins 15/16, wave5-unlocked 8/16, wave4
16/16, deed-met at sit 5/16, deed-met-but-lesser 3/16
(all sole capstone-undelivered), deed-unmet 10/16
(wave5-never-unlocked 7, contact-faced-1 2,
unlocked-no-contact 1), lost 1/16 (258109, d87, never
sat), median gameDays 94, people deaths 84 (monster 26,
wild 16, stranger 11, ambush 6, contest 6, rest
scattered), monster deaths 1253, starvation 0. Classes:
full 2, deed-met-but-lesser 3, deed-unmet-at-sit 10,
lost 1. Organic read, plain: voice-only arm, no
convergence claim. Identity exact per-seed across legs
— voice does not feed policy/outcomes. Full seat gated
first by wave-5 unlock/contact (10/16 deed-unmet), then
capstone delivery (3 deed-met sat lesser undelivered).
Eight seeds never uttered (never-ready capstone) —
voice remains a lesser-window surface, silent honestly.

## Voice numbers (16 seeds)

Control (CAPSPEND): utterances 16, truth 16/16, lag 2d
(all empty, 258102: last-gate state from census d87,
cap spent at 3 voices, full sit d90 — 2 lag days, not
42), last-gate reached 3 voiced 1, max 3/seed,
consecutive max 1, min-gap violations 2.
Mid (+CAPRESERVE): utterances 19, truth 19/19, lag 0,
empty-lag 0, last-gate 2/3 (258106 census seed), max
5/seed, consecutive max 1, min-gap violations 2
(258106 d84/d85, 258108 d64/d65).
Treatment (+CAPDAMP): utterances 18, truth 18/18, lag
2d (258102 + 258108, 1d each bounded deferral),
empty-lag 0, damped dawns 4, last-gate 2/3, max
5/seed, consecutive max 1 (258106 empty-exempt d84/d85),
min-gap violations 0, blocker-contact 12, max blockers
3, max line 501 chars. Spam ceiling 6 still never hit
(max 5); churn-seed spam remains untested organically.

## Sense-test (all 18 treatment lines read)

All truthful, none stale. Deferred line 258102 d62
Victor Lopez "ready to deliver from Haven today...
ledger still wants: standing is regional" — deferred
from d61 (mid said it d61, 3 days after d58), spoken at
gap expiry with blocker still exactly as named; reads
as ledger cadence, not narration. Filtered flip 258108:
mid narrated d64 deliverable -> d65 short consecutive
near-duplicate; treatment deferred the d65 short flip
and never voiced it (state moved on), next voice d87
short-empty truthful. Empty exemption timely: 258102
d76 short-empty + d88 last-gate immediate; 258111 d72
Ruby Callaghan "...that delivery is the last gate the
ledger names" same dawn as mid/control. 258106 d84/d85
consecutive pair is real news both dawns (deliverable
with blocker -> short-empty), honestly framed, not
flip-flop narration. Single late lines (258107 d88,
258112/258113 d92) truthful. Sampled table says:
258109 lost village d87 Fatima "waiting on two blooded
fighters alive at once, and not one of us has killed a
fourth-draft beast yet" — villagers name their own
choke accurately; no robotic cadence found.

## Panel (§15)

review_required screen (16 paired competent cases,
150d, substrate env, CAPDAMP declared intervention,
--par 4; both legs 16 cases, 0 cached): every observed
metric delta exactly 0 — table win/entry/sitting
0.9375, national 0.875, player deaths 2.1875, village
deaths (see compare). review_required is the screen
label (luck percentiles not_observed), no
regression_watch. Attached capdamp16-panel-{before,
after}.json.gz + compare md/json; compare exit 2 is
the review_required label. Panel blind to voice spend;
prereg bars judge — NO-GO stands.

## Village assessment

258102 is the contact village that wasn't: control
spends 3 voices d58/d61/d74, last-gate arrives census
d87, sits full d90 — only 2 lag days because the
village finished fast. Mid/treatment voice d76
short-empty and d88 last-gate; treatment additionally
defers d61->d62. Same information, cleaner cadence.
258111 sat full with the last-gate line voiced d72 in
every leg. 258106/258108/258114 deed-met sat lesser
capstone-undelivered — voice timely, delivery/veteran
survival is the choke above voice. 258109 lost d87
national but never sat, 9 people dead, no capvoice
state reached. Who thrived/died identical all legs by
construction. Blank filled: none shipped (opt-in only).
Blank documented: contact itself — at median sit d94
most villages traverse <= 3 material states, so the
cap-3 silence defect needs the long lesser window;
16-seed bands without one cannot certify the package.

## Successor lever (named, not landed)

Do not re-run this band, do not keep buying fresh bands
hoping for contact. Either (a) screen for contact first:
cheap control-only screen over a wide pool, then prereg
the paired test on screened long-lesser-window seeds
(disclosed selection, contact guaranteed by construction,
treatment terms still judged) — the sickconfirm screen
pattern; or (b) accept the three prior bands + proof as
the package evidence and prereg the flip arm directly
with contact inherited. Successor metric fixes either
way: last-gate reached-at-dawn not census; relative lag
bar needs an absolute floor (treatment lag <= max(4,
control/2)) so bounded deferral cannot fail against a
near-zero control. Convergence: NOT converged on
capvoice spend (mechanism clean where engaged, contact
uncertified at 16); NOT converged on full seat.

## Metric review (§14)

Contact sizing failed in the opposite direction: lag-
total+empty-depth removed seed-count luck but depth
itself is band-luck (42 -> 2). The phenomenon needs a
long lesser window; band size 8->16 did not create one.
Damped-dawn contact worked (4, exactly at bar).
Last-gate census definition is metric-broken at the
margin (258106: state never existed at dawn, all legs
charged) — fix in successor, binding here. Relative lag
bar (<= control/2) is denominator-fragile; absolute
floor proposed above. Lag correction itself held again
(mid lag 0, treatment lag = bounded deferral only,
empty-lag isolates last-gate silence: control 2,
treatment 0). Ceiling 6 untested at max 5.

## Findings lines for coordinator

- [open] 2026-12-13 — table — CAPDAMP16 16-seed retest
  NO-GO (sim-capdamp16-a, band 258101-116, 3 legs):
  contact fail — control lag 2 < 24, empty-lag 2 < 8
  (damped dawns 4 pass); treatment lag 2 bounded
  empty 0, spam max 5 consec 1 min-gap 0 (mid 2), truth
  18/18, last-gate 2/3, identity exact, wall flat
  (national 14, sat 15, full 2, wins 15, wave5 8,
  median 94, people 84, lost 1). Opt-in stays, zero src
  change. SUBSTRATE-MISSING (contact absent), not
  concept-dead.
- [open] 2026-12-13 — table — cap-material contact is
  band-luck even at 16 seeds (lag depth 57/46/42/2
  across four bands; median sit d94 traverses <=3 cap
  states): stop buying fresh bands; successor screens
  control-only for long lesser windows then prereg
  paired on screened seeds, or flip arm with contact
  inherited from prior bands.
- [open] 2026-12-13 — table — last-gate metric census
  timing: 258106 deliverable+zero existed at census d84
  but never at a dawn (blocker at dawn, short next
  dawn), charged to all legs. Successor: reached-at-dawn
  definition + absolute floor on relative lag bar.
