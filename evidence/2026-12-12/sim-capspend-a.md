# CAPSPEND cap-3 spend audit — EVIDENCE (arm sim-capspend-a)

Run fleshout-20261212T2215Z Loop A, axis scale-onramp.
Base 1aa13a552, prereg 5e3b67013 frozen before corpus,
lever+instruments d40ecdd0c [needs-eyes] (CAPSPEND opt-in
=1, unset/=0 exact current), pilot corpus b2e087afe.
Fresh band 249101-249116 (prereg-verified whole-token).
Paired CAPSPEND unset vs =1, competent, shipped-stack
substrate (flipped flags unset = ON, CAPVOICE/CAPVOICETRUTH
unset = shipped ON, other opt-ins pinned =0 incl SOLESHORT),
150d death-aware win-truncated. Pilot 249101-108 paired
(16/16 files, errors 0). Extension NOT spent: pilot gate
missed (below), frozen rule honored. Proof
scripts/test-sim-capspend-a.js 8/8 on two seeds (unset
reproduces numeric-spend defect; =1 numeric silent/cap
unspent, gate-close voices truthfully, ladder churn silent,
cap 3 material, CAPVOICE=0 silence, broken controls);
capvoicetruth proof 8/8 regression. src/js/table.js only
game-code file. Telemetry vs scale-wall baseline attempted
— REFUSED verbatim: "telemetry-check: refusing
recorder-corpus input: all 16 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs. Recorder corpora are compared with sweep-compare
tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to reseed
a baseline from these files." exit 2; baseline NOT rolled.
Canon: docs/CANON.md + docs/TABLE.md + docs/SYSTEM-VOICE.md
read at prereg; no canon doc covers capstone voice
wording/cap spend — ground truth table.js + TABLE.md.

## Audit answer (the assignment question)

YES, cap-3 spend silences the voice before the deliverable
window, and worse than the 2115Z blank suggested. Two spend
channels: (1) numeric-only re-voice (exact-string stamp) —
capvoice corpus 3/18 utterances, pilot control 4 numeric-
spend utterances; (2) material-state churn itself — villages
pass through 4+ material states (short -> deliverable,
blockers closing one by one) starting as early as d54, so a
flat cap of 3 total utterances is exhausted before the
last-gate/deliverable window even when every voice was
material. Pilot control: 57 cap-material-silence days over
4 seeds, every event the deliverable last-gate state
("deliverable:military_tribute|mat:") arriving after the cap
was spent — the single most decision-relevant line ("that
delivery is the last gate") is the one the cap eats.
Blocker lists: sensible organically — max 3 blockers, max
522 chars, 11 distinct shapes over 29 pilot lines, all
sense-read below; the 11-item fixture list is unreachable
under seat-lesser gating (code bound 9, prereg). No list
fix landed or needed; naming every blocker is the truth
contract.

## Verdict vs frozen bars (§14 binding, pilot 8): NO-GO, killed-at-pilot

GATE pass: corpus complete 16/16, errors 0 both legs, flags
exact (sole difference CAPSPEND null vs '1'), stack fires
(initStamps 7 + sweeps 2 + launches 9, identical legs).
PILOT GATE FAIL: treatment primary 16 != 0 (numeric-spend
0 — that half fixed exactly — but cap-material-silence 16
days remains: 249105 13d + 249106 3d). Other pilot terms
pass: truth 14/14 = 100%, utterances 14 >= 3, control
defect contact 61 >= 1, identity exact, wall flat.
Primary improvement is real (61 -> 16, -74%) but the frozen
bar was 0; §14 forbids re-scoring. Extension 249109-116
unspent. CAPSPEND stays opt-in, no default flip.
Classification §14a: CONCEPT-DEAD for the chosen mechanism
as a complete fix (material-signature stamp alone cannot
zero cap-material silence while cap=3 total and villages
traverse 4+ material states — mechanism staged, metric
fair, concept insufficient), NOT metric-broken: the metric
caught exactly the harm, including 13 last-gate-silent days
on 249105 in BOTH legs. Successor mechanism named below is
a new prereg, not a re-score of this one.
IDENTITY pass (pilot): per-seed legs identical on
won/national/sat/full/fullEver/deedMet/faced5/wave5/lost/
gameDays/personDeaths/totalDeaths — voice-only confirmed.
GUARDRAILS (pilot read): all flat-equal; sense max 3
blockers / 522 chars within 5/700.

## Wall numbers (pilot 8, both legs identical)

national 7/8, sat/table 7/8 (full 4, lesser 3), fullEver
4/8, wins 7/8, wave5-unlocked 6/8, wave4 8/8, deed-met at
sit 5/8, deed-met-but-lesser 1/8 (sole capstone-undelivered),
deed-unmet 2/8 (wave5-never-unlocked), never-sat 1/8
(249102, survived 150d seat-none), lost 0/8, median
gameDays 91, people deaths 44 (monster 14, wild 9, stranger
4, ambush 3, rest scattered), total deaths 655 (monster
611), starvation 0. Classes: full 4, deed-met-but-lesser 1,
deed-unmet-at-sit 2, never-sat 1. Organic read, plain:
voice-only arm, no convergence claim. This band sits and
wins far more than capvoice's (full 4/8 vs 1/16) — substrate
drift since, not this lever; identity bar proves the lever
moved no outcome.

## Voice numbers (pilot 8)

Control: utterances 15, truth 15/15, numeric-spend 4,
cap-3 silence 89d of which cap-material 57d (249103 23d,
249106 20d, 249105 13d, 249104 1d), silence total 119d
(cap-3 89, stamp-same 24, other 6).
Treatment: utterances 14, truth 14/14, numeric-spend 0,
cap-3 silence 56d of which cap-material 16d (249105 13d,
249106 3d), silence total 121d (cap-3 56, stamp-same 58,
other 7). Treatment voices the last-gate line on 249103
d70, 249104 d90, 249106 d69 where control was cap-silent;
249108 needs only 2 voices treatment vs 3 control.
Residual harm shape: 249105 voices d59 short / d65 / d73
deliverable-but-wave5-barred (all material, both legs),
cap spent, d77 last-gate state silent 13d to the d91 full
sit — village delivered and sat full without ever hearing
delivery was the last gate. 249106 treatment residual:
d86 short:1 last-gate-material change cap-silent 3d.

## Sense-test (every distinct shape read)

11 shapes over 29 lines, all truthful, none robotic:
deliverable+1 wave blocker (8 lines, e.g. 249105 d73 Sofia
Chen "...deliverable now from Haven... But delivering it
would not by itself open the full seat — the ledger still
wants: only 1 of 2 different wave-5 monsters faced."),
deliverable last-gate (5, 249103 d70 Sunita Bajpai "...And
that delivery is the last gate the ledger names."),
deliverable+3 blockers (3, 249103 d54, 522 chars — longest,
still one readable breath: wave-5 + crises + standing),
short+2 wave blockers (3), short+1 (4), short+standing
variants (2), deliverable+standing (2), deliverable+
wave+standing (2). Early-state lists (d54) name 3 real
gates in plain words — a person keeping a ledger, not a
dump. Repetition nit: same frame+speaker can recur across
material states (Dale Hoffman d54/d81 different seeds);
within-seed frames vary by hash. No absurd list observed;
ladder blocker never printed on this band (peak already
National wherever capvoice fired).

## Panel (§15)

review_required screen (8 paired competent cases, pilot
seeds, 150d, substrate env, CAPSPEND declared intervention
before unset / after =1, --par 4; both legs 8 cases, 0
cached): every observed metric delta exactly 0 — table
win/entry/sitting 0.875 = 0.875, national 0.875 = 0.875,
village deaths 81.875 = 81.875/run, player deaths 2.25 =
2.25, community loss 0 = 0. review_required is the screen
label (luck percentiles insufficient/not_observed), no
regression_watch. Attached capspend-panel-{before,after}
.json.gz + compare md/json; compare exit 2 is the
review_required label, files written. Panel blind to voice
spend; prereg bars judge (§15) — NO-GO stands.

## Village assessment

249103 is the fix working: control spends voices d54/d57
(numeric)/d58 and never voices the d69 last-gate state
(23 cap-material days); treatment skips the numeric d57,
voices last-gate d70, sits full d92. 249105 is the residual
defect: three honest material voices d59-73, then silence
through the exact window the voice exists for. Who
thrived/died identical both legs by construction. Never-sat
249102 (national, wave5 unlocked, seat none 150d, 8 people
dead) never reached capvoice state — voice is a lesser-
window surface only. Blank filled: numeric-spend channel
(4 -> 0 pilot, proof + corpus). Blank documented, not
filled: flat cap-3 vs 4+ material states — last-gate line
eaten on 2/8 treatment seeds, 4/8 control.

## Successor lever (smallest first, named not landed)

1. Material re-voice cap-exempt, numeric suppressed (this
   arm's stamp + cap counts only first voice / or cap
   raised for material transitions): voices bounded by
   material transitions, last-gate always speakable. New
   prereg, fresh band; primary = cap-material-silence = 0
   is then achievable by construction — bar must instead
   bind voice count/spam (e.g. utterances <= 6/seed, no
   two material voices < 3d apart unless last-gate).
2. Or reserve: cap 3 but last-gate/deliverable transition
   always voices (one reserved line). Smaller blast radius,
   leaves short-state churn capped.
3. Wave-5 unlock + capstone delivery remain the seat
   chokes above voice (deed-unmet 2/8, deed-met-lesser 1/8
   this band).

## Metric review (§14)

Bars held and bit: primary=0 separated "improved" from
"fixed" — a friendlier bar (primary < control) would have
flipped a half-fix default-ON and buried the 249105 shape.
Weakness: primary sums utterances + days (mixed units);
successor should split numeric-spend (target 0) from
cap-material days (target 0) as co-primaries so neither
hides in the sum. Cap-material definition depends on
last-voiced signature from daily census — same-day voice +
census ordering verified against say days, no seed showed
census/say mismatch. Convergence: NOT converged on capvoice
spend (numeric channel converged, cap channel open);
converged on blocker-list readability for this substrate;
NOT converged on full seat (voice-only arm).

## Findings lines for coordinator

- [open] 2026-12-12 — table — CAPSPEND material-signature
  stamp NO-GO killed-at-pilot (sim-capspend-a, band
  249101-108): treatment primary 16 vs control 61
  (numeric-spend 0v4 fixed; cap-material silence 16v57
  remains), truth 14/14, identity exact, wall flat
  (national 7, sat 7, full 4, wins 7, wave5 6, median 91,
  people 44). Opt-in stays, no flip; extension unspent.
- [open] 2026-12-12 — table — flat cap-3 eats the last-gate
  line: villages traverse 4+ material capvoice states from
  ~d54, cap spent before deliverable/last-gate window
  (control 57 cap-material days/4 seeds, all last-gate
  events; 249105 silent 13d both legs). Successor: material
  re-voice cap-exempt or reserved last-gate line, new
  prereg with spam guardrail.
- [open] 2026-12-12 — table — blocker lists sensible
  organically (max 3, max 522 chars, 11 shapes sense-read;
  code bound 9 under seat-lesser, 11-item fixture
  unreachable): no truncation fix; naming all is truth.
