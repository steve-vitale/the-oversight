# Journey leg DEEPENING — r321 run note (2026-12-05, Lane A)

## Run
Run `journey-deepening-20261205T1645Z-r321` (scheduled Sat 2026-12-05
10:45 CST), leg 2 deepening, rotation read **2** → write 2→3 at
closeout. Base master `14c04230b` (establishment r320 over crisis
r318, landing r319, scale r317, deepening r316). Pre-flight: no
pre-existing Lane A lock; lock created 2026-12-05T17:20:48Z; main tree
clean on a completed status; disk 47%; pull already up to date; reap
completed, other owners' dirty trees untouched (9/16 active). Canon:
docs/CANON.md, MONSTER-WAVES.md, CONVERSATIONS.md (head). INFRA: a VM
restart (~17:35Z) killed the first worktree registration mid-checkout
before its registry write; partial tree (branch == master, no work)
unlocked/removed, branch deleted, registration re-run (exit 0,
~20 min checkout under load; first heartbeat skipped — registry lock
held by Lane B registration — heartbeat loop on 600s thereafter).
Prereg frozen before pilot:
`evidence/2026-12-05/journey-deepening-r321-prereg.md`, committed with
instruments `23b87e08a` before any seed ran. Safe-commit index clobber
on that commit — repaired via ls-tree -r | update-index --add,
verified clean.

## Panel
**FRESH band 110451–110458** (110351–110358 rejected, named in r320
prereg; freshness scope in prereg — zero hits). Pilot 110451–110453
clean, then 110454–110458. Driver + analyzer are r316 clones verbatim
except tag/seeds/regexes (diff-verified: 4 driver lines, 6 analyzer
lines). Competent policy, DAYCAP 100, RUN_PROBE=0, no env levers.
Pilot exit 0, panel exit 0, analyzer exit 0 (1,869 lines), 103
transcripts.

7/8 villages alive at horizon (days 80–102, pops 5–9, 60 people);
110455 village-lost d80 (scatter-hunger, debrief attributed). Final
scale: global 2/8 (110453 global d78, 110458 global d82, both held to
last-living deed), regional 6/8. No `ev:"national"` court answer
emitted (regionalLog carries only the global transition) — scale
transitions are the evidence. No table/seat/SITVERB surface anywhere.
Player deaths 33 (the wild 22, the arena 8, starvation 2, a stranger
1); debrief fell counts sum 55. Exiles 0.

## Verdicts (frozen bars)
- **Q1 WAVE-5 FACED: NO-GO — unlocked once, never faced.** Unlocked
  **1/8** (110452 d76), faced 0/8, w5 kills 0 (GO bar ≥2/8 faced;
  r316 unlock 0/8, r312 unlock 1/8 faced 0/8). Wave-4: 48 fights /
  7 kills (r316 30/5), banked2 **1/8** (110452, the unlock seed —
  leading indicator and unlock moved together), player deaths 33
  (r316 22), survival 7/8. The door opened on the one village that
  banked two living wave-4 killers, then nobody walked through in
  the remaining 19 days. Descriptive only, fresh band.
- **Q1b HOLDER-DEATH MOOT-CLOSE: wild UNTESTED** (descriptive per
  r316 metric review): mootedCloses=0, strandedDays=0, overwrites=0,
  favorEndSittings=1 (110452 d38).
- **Q2 STRANDED: GO (vacuous).** 0 stranded runs/dawns panel-wide.
- **Q3 GROWTH-LINE: GO.** badLines=0, growthCalls=12, lineDays=12.
- **Q4 descriptive:** trios/quads **0** (departures 163 on 7/8 seeds,
  partyFights 779 — pairs only, again); bows equipped 26; trick
  learned rate 0.86 (r316 0.75), countered-12 still 0/8, w4 kills
  known 2/7; muster slain 1 titan, march slain 1; coalition
  reached10=3, stuck79=7 (r316 4/5); exiles 0; warn_you heeded in 3
  sittings; parting: 103 transcripts, 72 goodbye lines + 37 closing
  lines, **6 carrying both — all six nonverbal double-gestures**
  (fixed below; the r316 same-want shape did not recur: Quinn/Wanda/
  Maya warn-closes all single). Ladder opens/mints/holds 8/8, all
  five tracks minted 8/8. Second links: 2–5 links on last-living
  deeds, seasoned up to 4 (110453). **Win-plan ignition 8/8** (r316
  7/8) — but 110458 ignited with departures 0 / partyFights 0 while
  ending global: ignition without launch is the new shape to watch,
  not a tuning call off one seed.

## Village assessment (plain words)
Eight villages, seven standing at day 90+ with 60 people between
them. The healthy end: 110456 ends pop 9, plant knowledge 43–46 for
everyone, pantry 13,170 kcal; 110453 global, pop 8, knowledge even
at 27–33, pantry 9,308; 110458 global pop 9 despite never launching
a party. The thin end: 110451 pop 5 after 7 player deaths and two
starvation deaths, knowledge split 6–46; 110452 unlocked wave 5 but
ends pop 6 with an empty pantry; 110455 scattered hungry at day 80
with 6 people still alive. Transcript moods: steady 49, hungry 19,
grateful 18, grieving 13, cheerful 4 (of 103 sittings). Knowledge is
deep for established villagers and near-zero for newcomers (several
0–4) — the teaching pipeline, not discovery, is what newcomers wait
on. People bond (81 proposals, 13 accepts), warn, promise, and
teach; nobody was exiled. The villages look alive; wave 5 still
does not get faced even when it unlocks.

## People check — PASS with nits (6 full transcripts read)
Quinn (110452 d80, bartender): warning specific ("the treeline at
dusk. Don't."), heeded after four presses, single goodbye — r316 fix
holds in the wild. Wanda (110451 d45, forager, trust 90): warning
heeded, field answer specific — but "What did you see out there?"
answered with a guava plant lesson, a mismatched reply. Hector
(110458 d80, mortician): pocketed thing deflected honestly, outing
accepted benign ("Don't tell the others. Everyone needs one place."),
single closing. Maya (110457 d80, ER nurse, hungry): opener "Tell me
something that isn't about food or monsters" drops straight into the
betrayal outing menu (r316 outing-lure nit persists), then the
warning engages and resolves, single goodbye. Leo (110455 d80, trail
crew, grieving, village's last day): company favor named plainly,
requirement honest ("Meet beside a fire on night 80"), promise
thanked, outing declined with a pocketed thing, goodbye names the
promise ("Tonight, then. I'll be by the fire."). Lena (110453 d80,
ER nurse, grateful): repay want surfaces as "You said you'd help with
the creek water run. It's still open — but that promise is dead" —
still-open-but-dead is muddy, and deflecting it files her as
"unpaid, and counted" though she was the one owed. Wants are real,
deflections honest, endings resolve or plant; nits are the outing
lure, Wanda's mismatched answer, and Lena's repay framing.

## Blank filled
**Nonverbal double-gesture goodbye — FIXED [needs-eyes].** All 6
transcripts carrying both a closing line and a goodbye line are
nonverbal sittings ending with two different farewell gestures (e.g.
110455 d26 Sanne: "A final nod…" + "They press their palms
together…"). Root cause: endConvo picks the gesture twice — the base
wasNV branch (r313) speaks nvEndLine pick A into the engine
transcript, then the NV wrapper picks nvEndLine again (cycle
advances to B) and swaps only the returned transcript copy + r.line
to B. Engine transcript and returned line disagree at every NV
ending. Fix in the NV endConvo wrapper (`src/js/conversation.js`):
reuse `r.line` when the base already spoke the gesture; pick fresh
only when the base returned none (redundant endConvo still gestures).
Proof `scripts/test-journey-deepening-r321-nv-double-gesture-20261205.js`
6/6: RED on old code reproduced the two-gesture mismatch; GREEN
after — one gesture, identical in r.line, returned transcript, and
engine transcript; redundant-endConvo control still gestures, no
English. Regressions green: r316 wantclose-coherence 9/9, r313
closer arbitration 5/5.

Documented blanks for the build arm, in order: (1) wave-5 faced 0/8
even when unlocked (110452, 19 days, no facing) — facing, not just
banking, is now a named stage. (2) 110458 ignition without launch
(departures 0, global anyway). (3) Outing lure as betrayal menu
without sitting context (Maya; r316 nit, third band). (4) Lena-class
repay framing: dead promise + deflect counted against the owed
villager. (5) Court/national answers still not emitted — scale
transitions only.

## Reachable / fun / winnable
Reachable: regional everywhere, global held 2/8, wave-5 unlocked 1/8,
titan muster/march slain, bonds/favors/warnings/secrets fire
in-window; wave-5 fights and table/seat surfaces never appeared.
Fun: villages bond, grieve, promise, warn, teach, and one scattered
hungry with its debrief honestly attributed; the anticlimax is an
unlocked wave 5 nobody faced and a global village that never
launched a party. Winnable: still stops at the threshold — faced
0/8, trios never form, counters never reach 12, no seat surface
even on global seeds within this horizon.

## Metric review
1. **Q1 faced bar** now separates three stages cleanly: banked2 1/8
   → unlock 1/8 → faced 0/8. Keep ≥2/8 faced; banked2 + unlock day
   as leading indicators worked as designed.
2. **Q1b** descriptive retirement held: UNTESTED again, no wild
   shape, no staged re-run owed.
3. **Double-goodbye** watch caught a new member of the family (NV
   double-gesture, 6/103, all NV) while the r316 same-want shape
   stayed fixed (0 recurrences). Keep counting both-lines
   transcripts; arbitration now covers exit, mood, same-want
   coherence, and NV gesture reuse.
4. **Ignition denominator** (new this run): 8/8 ignited vs r316 7/8,
   but 110458 shows ignition ≠ launch. Next prereg: report ignited
   x/8 AND launched (departures>0) x/8.
5. **Telemetry** quiet (8 files, 4 metrics vs r316-rolled baseline)
   — baseline rolled per prereg condition, with backup
   (deepening.json.20261205-pre-r321.bak).

## Gate / closeout
One src/js change (NV gesture reuse, proof 6/6 red→green) plus
driver/analyzer/prereg/this note. Panel corpus was played on the
pre-fix base; the fix touches only NV endConvo line selection and is
proven staged, not re-panelled. Relevant regressions green (r316
9/9, r313 5/5). Telemetry quiet, baseline rolled. Merged locally,
pending ship; no push/bump.
