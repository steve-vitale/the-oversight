# Default-ON flip for the w5seek stack — EVIDENCE (arm sim-stackflip-a)

Run fleshout-20261212T1215Z Loop A, axis scale-onramp.
Base 0c82b48b1, prereg abd41d4fb frozen before corpus,
lever+instruments 2a1ea1fc2 [needs-eyes]. Fresh band
231101-231116 verified (whole-token evidence md +
scripts js no hits, filenames substring false positives
only, live claims Loop B 229/230 + sibling 232). Paired
identical seeds: control all stack flags explicitly =0
(W5SEEK/MEETSUPPLY/SIGNSCHOLAR/FIRSTCONTACT/
HOLDERBYPASS/DEEDPARTY/ASKVOICE/SIGNLAUNCH/COMPWIDE/
HOLDERSUCC/RANGERSTAMP/FRAGILESWEEP/WINDOWRESTRAINT=0,
INITSTAMP unset/inert) vs treatment flipped flags UNSET
(new defaults read ON; SIGNLAUNCH/COMPWIDE/HOLDERSUCC/
RANGERSTAMP/FRAGILESWEEP/WINDOWRESTRAINT=0 pinned both
legs, INITSTAMP unset), harness substrate identical both
legs, 120d death-aware, competent. Pilot 8 both legs:
pilotKill false (composite 0->5, full 0->2), extended
pooled 16 both legs (32/32, errors 0; control pilot
231108 re-run after a 600s driver timeout under sibling
load, panel-after resumed from 14 cached cases after a
shell SIGTERM — corpus files complete, no seed re-rolled).
Proof scripts/test-sim-stackflip-a.js 13/13 pre+post
corpus (unset fires, =0 silences, browser-form vm gates
ON with no process, opt-in set stays off); askvoice
15/15 + companionsupply 15/15 after updating only the
unset-pinning/guard-form assertions the flip legitimately
changes. Summaries stackflip-{pilot,pooled}-summary.json;
perseed-stackflip-a/ (32 files). §15 panel attached
(stackflip-panel-{before,after}.json.gz, compare md/json
— see Panel). Telemetry vs scale-wall baseline attempted
— REFUSED recorder-corpus exit 2 (known); baseline NOT
rolled. Index clobber after both safe-commits, repaired
per AGENTS.md. conversation.js/competent.js untouched.

Lever: W5SEEK, MEETSUPPLY, SIGNSCHOLAR, FIRSTCONTACT,
HOLDERBYPASS, DEEDPARTY, ASKVOICE default ON, opt-out
=0, browser-safe (no process reads ON), at every src/js
site (win-plan.js helpers + villager-agency.js inline
HOLDERBYPASS/MEETSUPPLY). Bare-process.env guards fixed
(SIGNSCHOLAR flipped; SIGNLAUNCH/COMPWIDE stay opt-in
=1, now typeof-guarded). INITSTAMP default-ON under
W5SEEK kept. Historical drivers that delete these env
vars now run stack-ON unless they pin =0.

## Verdict vs frozen bars (§14 binding, pooled 16): GO — flip stays landed

GATE pass: errors 0, residual 0 both legs, equal n,
recorded flags exact (treatment flipped flags recorded
unset/null). MECHANISM pass: control stack silent
(initStamps/sweeps/launches/bypass ticks/ask/stamp/block
lines all 0); treatment initStamps 15, sweeps 5,
deedpartyLaunches 10 (all widened), holderBypassTicks
124. PRIMARY pass: composite (full-ever + deed-met-at-
sit) 1 -> 8 (bar >= +2), full-ever 0 -> 3 (bar >=),
deed-met-at-sit 1 -> 5 (bar >= -1). Faced capped-2
5 -> 11, faced pooled 5 -> 18, deed-met-ever 1 -> 5
(reported). GUARDRAILS pass: wins 16 = 16, national
15 = 15, sat/table 16 = 16, wave5-unlocked 8 = 8,
wave4-unlocked 16 = 16, lost 0 = 0, median gameDays
96 -> 95 (bar >= -3), starvation 0 = 0. PEOPLE DEATHS
pass: 72 -> 69 total (-3; bar <= +max(5, 7.2)),
4.500 -> 4.313/run (-0.188; bar <= +0.5). Monster
deaths 1276 -> 1302 reported as activity only; total
deaths 1348 -> 1371 not judged. VOICE pass (sweep
voices 5 = sweeps 5, stamp lines 15 = initStamps 15,
ask lines 10 = deedpartyVoices 10, block lines 1 =
blockVoices 1 treatment; all 0 control; sense-read
below). Pilot read (8): composite 0 -> 5 (full 0 -> 2,
deed 0 -> 3, people 39 -> 41) — extension added full
231111 + deed 231111/231113, people reversed to -3.

## What the GO does and does not say (plain)

This band is stronger than stackenable's: ordinary
villages reach national 15/16 and win lesser 16/16
either way, wave 5 unlocks 8/16 (identical both legs —
the stack cannot act before unlock, and the 8
never-unlock seeds are outcome-identical). Where wave 5
did unlock, control deed-met was 1/8 and full-ever 0/8;
treatment deed-met 5/8 and full-ever 3/8. Unlike
stackenable (deed-only, full flat), the composite here
is not deed-only: full seats themselves move 0 -> 3.
That is convergence on the deed->full chain where wave 5
unlocks, on this band, under competent policy — not
proof ordinary play converges end to end: half the band
never unlocks wave 5 at all, national/wins do not move,
and 5 treatment villages still sit lesser deed-unmet or
deed-met-without-full. Wave-5 unlock remains the first
gate; full-after-deed pricing is now partly answered
(5 deed-met treatment, 3 full).

## Bucket census (pooled 16, control -> treatment)

Classified 150 -> 134 seed-days (wave-5 window only;
treatment sits earlier on several seeds). Control:
deed-met 27 (231113 organic), no-fit-holder 123
(eligible-but-not-stamped 89, range 14, not-engaged 11,
unfit 5, absent-Haven 4) — the unasked window.
Treatment: deed-met 56, fresh-sign 41, gate-never-asked
25 (on-expedition 10, engaged 6, profile 5, away 2,
indoor 2), sweep-fired 5, sweep-blocked 4 (no-try-stamp
3, cooldown 1), no-fit 3 (range), residual 0 = 0.
Per-seed movers: 231106 faced 1 -> 3 deed+full (sit
d96 -> d90, people 12 -> 9); 231107 faced 0 -> 3
deed+full (sweep d81, people 4 -> 6); 231111 faced
0 -> 4 deed+full (sweep d85, people 4 = 4); 231108
faced 1 -> 3 deed, still lesser (people 4 -> 6);
231113 faced 2 -> 4 deed both legs, sit d113 -> d101,
people 2 -> 0; 231103 faced 0 -> 1, sit d98 -> d95,
people 3 -> 4, block voiced d90; 231110 faced 1 -> 0
treatment (organic contact perturbed away, sweep+launch
fired, people 11 -> 8); 231101 unlock on sit day d94,
stamp voiced, no runway, identical outcome. 8/16 seeds
identical outcome (never unlocked: 231102/104/105/109/
112/114/115/116).

## Wall numbers (pooled 16, judged n; control -> treatment)

national 15/16 = 15/16, sat/table 16/16 = 16/16,
full-ever 0/16 -> 3/16, wins 16/16 = 16/16, wave4-
unlocked 16/16 = 16/16, wave5-unlocked 8/16 = 8/16,
faced capped-2 5 -> 11, faced pooled 5 -> 18, deed-met
at sit 1/16 -> 5/16, composite 1 -> 8, median gameDays
96 -> 95, lost 0 = 0, starvation 0 = 0, people deaths
72 -> 69 (4.500 -> 4.313/run), monster deaths
1276 -> 1302 (activity), total deaths 1348 -> 1371,
sweeps 0 -> 5, deedparty launches 0 -> 10 (widened 10,
fallbacks 2), initStamps 0 -> 15, bypass ticks 0 -> 124,
ask lines 0 -> 10, block lines 0 -> 1. People death-
cause shares control: monster 23/72 (32%), the wild 15
(21%), contest 5, ambush 5, a stranger 4, wound 4;
treatment: monster 20/69 (29%), the wild 11 (16%),
contest 6, ambush 5, a stranger 4, wound 4 — same shape,
no new cause class from the stack. All-death causes
dominated by expedition/villager-combat/combat both legs
(monster activity).

## Sense-test

Stack voices truthful in who/walks/count: 15 stamp lines
name the holder taking the errand with faced count
honest (231107 Ernestine d80 two-to-face, Naran d81 one
faced, Stan d82, Ruby d86; 231113 Brian d64); 10 ask
lines all ASKVOICE-default truthful — 8 at faced5=0 say
"faced none yet" (231103 Kai->Berik d83, 231106
Aidan->Rowan d79, 231108 Larry->Tomiris d74, 231111
Xavier->Olivia d89, 231113 Brian->Olivia d69), 2 at
faced5=1 say one faced / second to meet (231107
Ruby->Stan d90, 231113 Nadia->Olivia d74); no "second
Producer faced" claim at faced 0 anywhere. 5 sweep lines
honest (231107 Surinder/Ruby d81 faced-none stated,
direction chosen; 231111 Mere/Sam d85; 231113 Ethan/Gina
d66, Gina/Ethan d71). 1 block line (231103 Mara d90
"Who walks out with me today? Nobody asked can walk")
on the sole residual day. Control transcripts read as
people without the stack (pantry checks, foraging,
codex entries; 231107 control 310 captured lines ~70%
unique) — but the deed shortfall is silent there: 150
window-days, zero ask/stamp/sweep/block lines, while
treatment villagers name the errand, ask a neighbor
straight out, sweep blind when no sign exists, and say
so when nobody can walk. Remaining silence treatment:
gate-never-asked 25 days + sweep-blocked 4 days voiced
only by stamp lines, not a block line.

## Panel (§15)

review_required screen (16 paired competent cases,
flipped stack flags declared intervention, before =0
after unset/null recorded): table win/entry/sitting
1 = 1, national 0.9375 = 0.9375, community loss 0 = 0
(all cross-check the analyzer exactly), village deaths
84.25 -> 85.6875/run regression_signal (interval
0.4375..2.625 — village definition counts monster
deaths; analyzer totals 1348 -> 1371 cross-check exact,
people deaths 72 -> 69 is the judged price, down),
player deaths 1.6875 -> 1.5625/run no_material_signal.
Panel is the instrument, prereg bars the judge (§15) —
verdict above stands; village-deaths signal is monster
activity from more Producer contact, named not hidden.

## Village assessment

231107 is the stack working end to end: Ernestine
stamps d80, Surinder sweeps with Ruby d81, Naran/Stan/
Ruby re-stamp as holders rotate, Ruby asks Stan
truthfully at faced 1 d90, village faces 3 Producers
and sits FULL (control lesser, faced 0). 231106/231111
convert the same way to full seats. 231113 shows the
stack accelerating an already-organic deed village
(sit d113 -> d101, zero people deaths treatment).
231110 is the caution, as in stackenable: faced 1
organically in control, 0 treatment — arming re-rolls
who walks where; net faced still 5 -> 18. Who bled:
people deaths fell pooled (-3); +2 each on 231107/231108
deed seeds, offset by -3 on 231106/231110 and -2 on
231113. Who thrived: three villages took full seats
that never showed one in control. Blank filled: players
now get the stack by default (browser form proven), at
no measured people cost on this band. Blanks documented:
wave-5 unlock 8/16 is the first gate (8 seeds identical);
deed-met without full on 231108/231113; gate-never-asked
25 treatment days (holders busy/engaged/profile).

## Successor lever (smallest first, named not landed)

1. Wave-5 unlock (8/16 never, identical both legs) —
   sibling wave5gate census owns the classification; the
   stack cannot act before it. This is now the binding
   gate for full seats in ordinary play.
2. Full-after-deed: 5 deed-met treatment, 3 full —
   231108/231113 deed-met lesser; what else prices full?
3. Historical-driver audit: drivers deleting stack env
   vars now run stack-ON; any future control leg must
   pin =0 explicitly (documented in code + prereg).

## Metric review (§14)

Bars held and bit where they should: composite +2 was
met with full itself moving (0 -> 3), answering
stackenable's metric-review worry on this band — the
full>=control sub-bar was not vacuous here. People-
deaths definition worked again: people -3 vs monster
+26 — under village-total (+1.44/run, panel regression
signal) this would read as a deaths regression; under
people definition the price is legible and negative.
Pilot gate behaved (composite +5 pilot, no kill term,
extension confirmed). Weakness: band strength (national
15/16, wins 16/16 both legs) means guardrails had no
room to move — a weaker band could price the flip
differently; stackenable's weaker band (+5 people,
inside bar) is the complementary read. Convergence:
converging on deed->full where wave 5 unlocks (deed
1/8 -> 5/8, full 0/8 -> 3/8); NOT converged on wave-5
unlock (8/16) or national/wins (flat, already high).

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — stack default-ON flip
  GO pooled 16 (sim-stackflip-a, band 231101-116):
  control all-stack =0 vs treatment unset defaults,
  composite 1->8 (full 0->3, deed 1->5), faced capped
  5->11 pooled 5->18, wins/national/sat/wave5/lost/
  starvation flat, median 96->95, people deaths 72->69,
  monster 1276->1302 activity. W5SEEK/MEETSUPPLY/
  SIGNSCHOLAR/FIRSTCONTACT/HOLDERBYPASS/DEEDPARTY/
  ASKVOICE now default ON opt-out =0 browser-safe;
  SIGNLAUNCH/COMPWIDE guards fixed, stay opt-in.
  Historical drivers deleting these vars now run ON.
- [open] 2026-12-12 — win-plan — wave-5 unlock 8/16
  both legs is the binding full-seat gate post-flip
  (231101-116: unlocked deed 1/8->5/8 full 0/8->3/8;
  never-unlock seeds outcome-identical). Armed stack
  can still lose organic contact (231110 faced 1->0).
