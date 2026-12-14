# Journey leg DEEPENING — r316 run note (2026-12-05, Lane A)

## Run
Run `journey-deepening-20261205T1145Z-r316` (scheduled Sat 2026-12-05
05:45 CST), leg 2 deepening, rotation read **2** → write 2→3 at
closeout. Base master `6f8196c66` (gear-voice evidence over SITVERB
default-ON, court-silence voice, social dialogue fixes, scale closer
arbitration, establishment r315). Pre-flight: no pre-existing Lane A
lock; lock created 2026-12-05T12:01:12Z; main tree clean on a completed
status; disk 45%; pull already up to date; reap completed, leaving only
other owners' dirty trees untouched (8/16 active). Worktree
`journey-deepening` registered by this run (registry run_id
`2026-12-05T12:01:58+00:00`), heartbeat verified at registration and on
a 600-second loop. Prereg frozen before pilot:
`evidence/2026-12-05/journey-deepening-r316-prereg.md`, committed with
instruments `c013c186d` before any seed ran. Safe-commit index clobber
on that commit — repaired via ls-tree -r | update-index --add,
hash-verified clean.

## Panel
**FRESH band 110151–110158** (pilot 110151–110153 clean, then
110154–110158; freshness scope in prereg — zero hits across 2,092
preregs and all evidence Markdown). Driver + analyzer are r312 clones
verbatim except tag/seeds/regexes (diff-verified). Competent policy,
DAYCAP 100, RUN_PROBE=0, no env levers — defaults as shipped. Pilot
exit 0, panel exit 0, analyzer exit 0 (1,976 lines), 119 transcripts.

All 8 villages alive at horizon (days 90–102, pops 6–10, 66 people).
Final scale regional 7/8, global 1/8 (110157). National was reached on
2/8: 110152 national d77 → global d78 → fell back to regional d83;
110157 national d93 → global d94 and held. No `ev:"national"` court
answer is emitted in regionalLog (only the driver-answered global
feast), so the court answer itself remains unemitted — scale
transitions are the evidence, not an invented answer. No table/seat/
SITVERB surface appears anywhere in the corpus. Deaths 589 panel-wide
(expedition 264, villager combat 229, combat 57, the wild 14, monster
8; starvation 1, thirst 1, dehydration 1). Exiles 0.

## Verdicts (frozen bars)
- **Q1 WAVE-5 FACED: NO-GO — the door never even unlocked.** Unlocked
  **0/8**, faced 0/8, w5 kills 0 (GO bar ≥2/8 faced; r312 unlocked 1/8
  d98, faced 0/8; r307 faced 1/8 QUIET). Wave-4: 30 fights / 5 kills
  (r312 32/3), banked2 **0/8**, scholar/player deaths 22 (r312 28),
  survival 8/8. Two villages reached national and one held global, yet
  no village banked two living wave-4 killers — scale progress and
  the wave-5 door have decoupled on this band. Descriptive only,
  fresh band, no attribution; the wall is at banking veterans, before
  facing.
- **Q1b HOLDER-DEATH MOOT-CLOSE: wild UNTESTED again** (sixth band):
  mootedCloses=0, strandedDays=0, overwrites=0, favorEndSittings=0.
  The staged proof owed by r312's metric review was re-run:
  `test-journey-deepening-r299-holderdeath-20261128.js` **35/35 PASS**
  (forage + water holder-death closes, bearer-dead/holder-alive
  untouched, roster-gone close, endDay wiring). The mechanism works
  staged; the wild shape still has not occurred on this leg.
- **Q2 STRANDED: GO (vacuous).** 0 stranded runs/dawns panel-wide.
- **Q3 GROWTH-LINE: GO.** badLines=0, growthCalls=5, lineDays=5.
- **Q4 descriptive:** trios/quads **0** (departures 183 on 7/8 seeds,
  partyFights 641 — pairs only, again); bows equipped 26; trick
  learned rate 0.75 (r312 0.54), countered-12 still 0/8, w4 kills
  known 0/5; muster slain 2 titans, march slain 2; coalition
  reached10=4, stuck79=5 (r312 5/8 — reach down, stuck down); exiles
  0; warn_you heeded in 3 sittings, no engaged-unnamed shape in
  transcripts read; parting: 119 transcripts, 99 single-goodbye, 19
  no-goodbye each carrying exactly one closing line, **1
  double-goodbye** (Annie, below — fixed this run). Ladder
  opens/mints/holds 8/8, all five tracks minted 8/8. Second links:
  maxlinks 2–5 on every seed; max seasoned links 3 on the two
  national villages, 0 on 110158. Win-plan ignited 7/8 — **110158
  never ignited** (planSeeds 0, departures 0, partyFights 0) despite
  surviving to d96 regional with 4 links (0 seasoned) and 6 scholar
  deaths; the village fought 16 scholar fights and ended all-grieving
  (pop 6). One unignited village in eight is the plan-ignition blank
  below, not a tuning call off one seed.

## Village assessment (plain words)
Eight villages, all standing at day 90+ with 66 people between them.
The healthy end is real: 110157 ends global, all eight steady, plant
knowledge 46–55, table plans live; 110156 ends grateful/steady with
deep knowledge; 110155 steady/grateful. The grieving end is also real:
110154 ends with all ten people grieving and 110158 with all six
grieving — the two all-grieving villages are also the two that never
seasoned enough links (110154 max 1 seasoned, 110158 zero) and, for
110158, never started a win plan at all. Knowledge is deep everywhere
(plants 25–55 for most, a few newcomers at 2–14) and bows are common
(26 equipped), yet wave-4 kills are scarce (5 on 30 fights) and no
village kept two wave-4 killers alive at once. Scholars died 22 times.
People bond (87 proposals, 16 accepts), ask favors, warn each other,
and teach plants; nobody arrived in the transcripts read and nobody
was exiled. The villages look alive; the road past wave 4 does not.

## People check — PASS with nits (6 full transcripts read)
David (110151 d80, mechanic): the guilty-secret question is engaged
honestly ("We're all doing math that doesn't add up"), then the
outing lure ("Come get air with me") arrives as a betrayal menu with
no spoken invitation context in the sitting — declined cleanly, single
goodbye, want engaged. Sofia (110153 d80, gardener): bond declined
with character, food favor named, Haven-door requirement honest,
promise given and thanked — then "Come see what I found" as a
betrayal-accept outing; the favor promise and the outing sit side by
side without either acknowledging the other. Vedika (110152 d80,
midwife, Hindi-only): language barrier honest, Priya translates basic
questions (food, sleep, leader, days) — but the food question repeats
verbatim three exchanges later, a small filler loop; closing gesture
plus goodbye, no English leak. Annie (110157 d79–80): bond accepted,
warning heeded after four heed presses (the deepen line lands), then
d80 resumes "that warning" quoting the jujube teaching as if it were
the warning's content — mismatched shared history — and ends with the
panel's only double-goodbye (fixed below). Frieda (110158 d80, mason,
hungry): food want specific and urgent, "Finish the fight before
helping" requirement honest, promise thanked, outing declined with a
rain check. Bessie (110154 d80, radio DJ, hungry): same food want,
door requirement honest, field answer specific ("a spring that runs
clear — I'll mark it on your map"), single goodbye. Wants are real,
deflections honest, endings resolve or plant; the nits are the
outing-lure context, the repeated NV question, and Annie's resume
quote.

## Blank filled
**Same-want coherence double-goodbye — FIXED [needs-eyes].** Annie's
d80 ending spoke the warn_you want-close ("Good. Just — be careful. I
mean it.") and then the coherence close beat for the same want thread
("Good — that warning, settled. Feels better said out loud."). Root
cause: r308/r313 one-goodbye arbitration suppresses exit and mood
farewells when a want-close speaks, but exempts coherence beats as
content — including when the closed thread IS the want thread the
want-close just settled. Fix in `endConvo`
(`src/js/conversation.js`): capture the ledger's lastClosed before
calling `convoCloseLine`; when a want-close speaks and lastClosed.tid
is 'want', consume the coherence beat silently. A beat for a
different thread still lands. Proof
`scripts/test-journey-deepening-r316-wantclose-coherence-20261205.js`
9/9: RED on old code reproduced Annie's exact two lines; GREEN after
— same-want tail is the want-close only, distinct-topic control still
carries both beats. Regressions green: r308 one-goodbye 3/3, r313
closer arbitration 5/5, r201 settled-favor 9/9, r263 settled-closer
PASS. (Two older suites fail on pre-existing harness/corpus setup —
test-conversation-coherence harness null-village, test-talktranscript
missing judged corpus — neither touches this change; not claimed.)

Documented blanks for the build arm, in order: (1) wave-5 unlock 0/8
with banked2 0/8 while national/global progressed — veteran banking,
not scale, is the binding wall on this band. (2) 110158 win-plan
never ignited in 96 days (7/8 ignited) — ignition coverage still has
a hole shape worth a named diagnostic. (3) Annie-class resume quote:
the warning thread resumed quoting a plant-teaching beat as the
warning's content. (4) Outing lure arrives as betrayal menu without
sitting context (David/Sofia). (5) Court/national answers still not
emitted by driver/analyzer — scale transitions only.

## Reachable / fun / winnable
Reachable: regional everywhere, national 2/8, global held 1/8, titan
musters slain, bonds/favors/warnings/secrets all fire in-window;
wave-5 content did not unlock once. Fun: villages bond, grieve,
promise, warn, and teach; the anticlimax is a global village that
never faced wave 5 and two all-grieving end states. Winnable: still
stops at the threshold — 0 wave-5 unlocks, trios never form,
counters never reach 12, and no table/seat surface appeared even on
the global seed within this horizon.

## Metric review
1. **Q1 faced bar** keeps separating door-open from walked-through,
   but this band shows the prior stage (unlock/banked2) is where the
   signal now lives: 0/8 unlock with national 2/8 is not bar noise.
   Keep ≥2/8 faced; report banked2 as the leading indicator it
   already is in the prereg.
2. **Q1b** staged proof is green (35/35) and the wild shape is
   UNTESTED six bands running. Proposal: retire the wild watch to a
   descriptive count; the staged proof is the verification.
3. **Double-goodbye** watch: 1/119, root-caused and fixed same-run
   with a distinct-topic control. Keep counting; the arbitration now
   covers exit, mood, NV, accepted-proposal, and same-want coherence.
4. **Win-plan ignition** needs a denominator watch in the next
   prereg (ignited x/8 with the unignited seed named), so 7/8 vs 8/8
   is a tracked signal rather than a narrative aside.
5. **Telemetry** quiet (8 files, 4 metrics vs r192 baseline) for the
   second consecutive court-answer band — baseline rolled per the
   prereg's frozen condition, with backup.

## Gate / closeout
One src/js change (same-want coherence arbitration, proof 9/9
red→green) plus driver/analyzer/prereg/this note. Panel corpus was
played on the pre-fix base; the fix touches only endConvo closer
selection and is proven staged, not re-panelled. Relevant regressions
green (r308 3/3, r313 5/5, r201 9/9, r263 PASS, holder-death 35/35).
`check.js --quick` hit its 900s timeout at 313/344 scripts with 8
unnamed F dots (parallel completion order; names print only in the
final summary the timeout prevented) — gate inconclusive, not
claimed green; the two failures identified standalone
(test-conversation-coherence harness, test-talktranscript corpus) are
pre-existing setup failures. Telemetry quiet, baseline rolled (see
metric review). Merged locally, pending ship; no push/bump.
