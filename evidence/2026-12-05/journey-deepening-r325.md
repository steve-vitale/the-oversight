# Journey leg DEEPENING — r325 run note (2026-12-05, Lane A)

## Run
Run `playtest-a-20261205T2043Z` (scheduled Sat 2026-12-05 14:45 CST),
leg 2 deepening, rotation read **2** → write 2→3 at closeout. Base
master `7752f472a` (stayseverity-b over establishment r324, succession
r322 adoption, broadcastgrant-b, landing r323, deepening r321).
Pre-flight: no pre-existing Lane A lock; lock created
2026-12-05T20:43:29Z; main tree clean on a completed status; disk 45%;
pull already up to date; reap completed, other owners' dirty trees
untouched (8/16 active). Canon: docs/CANON.md manifest
(MONSTER-WAVES/CONVERSATIONS carried from r321 read same day). Prereg
frozen before pilot:
`evidence/2026-12-05/journey-deepening-r325-prereg.md`, committed with
instruments `6c1f24255` before any seed ran. Safe-commit index clobber
on that commit — repaired via ls-tree -r | update-index --add,
verified clean + diff empty.

## Panel
**FRESH band 110751–110758** (110651–110658 rejected, named in r324
prereg; freshness scope in prereg — zero hits). Pilot 110751–110753
clean, then 110754–110758. Driver + analyzer are r321 clones verbatim
except tag/seeds/regexes (diff-verified: 4 driver lines, 6 analyzer
lines). Competent policy, DAYCAP 100, RUN_PROBE=0, no env levers.
Pilot exit 0, panel exit 0, analyzer exit 0 (1,831 lines), 101
transcripts.

8/8 villages alive at horizon (days 90–100, pops 3–10, 57 people); no
village lost. Final scale: global 1/8 (110754, last-living deed d85,
5 links, 4 seasoned), regional 7/8. No national court answer emitted —
scale transitions are the evidence. No table/seat/SITVERB surface
anywhere. Player deaths 30 (wild 19). Exiles 0.

## Verdicts (frozen bars)
- **Q1 WAVE-5 FACED: NO-GO — unlocked once, never faced.** Unlocked
  **1/8** (110751 d94), faced 0/8, w5 kills 0 (GO bar ≥2/8 faced;
  r321 unlock 1/8 faced 0/8). Wave-4: 28 fights / 2 kills (r321
  48/7), banked2 **1/8** (110751, the unlock seed — leading indicator
  and unlock moved together again), player deaths 30 (r321 33),
  survival 8/8. The unlock came at day 94 with 2 days left in the
  village's run — facing never had a window this band. Descriptive
  only, fresh band.
- **Q1b HOLDER-DEATH MOOT-CLOSE: wild UNTESTED** (descriptive):
  mootedCloses=0, strandedDays=0, overwrites=0, favorEndSittings=0.
- **Q2 STRANDED: GO (vacuous).** 0 stranded runs/dawns panel-wide.
- **Q3 GROWTH-LINE: GO.** badLines=0, growthCalls=16, lineDays=16.
- **Q4 descriptive:** trios/quads **0** (departures 156 on 8/8 seeds,
  partyFights 646 — pairs only, again); bows equipped 36; trick
  learned rate 0.54 (r321 0.86), countered-12 still 0/8, w4 kills
  known 0/2; muster slain 2 titans, march slain 2; coalition
  reached10=3, stuck79=6 (r321 3/7); exiles 0; parting: 101
  transcripts, 83 goodbye lines, **0 carrying both a closing line and
  a goodbye line — the r321 NV double-gesture fix holds in the wild**
  (r321: 6/103, all NV). Ladder opens/holds 8/8, all five tracks
  minted 8/8. Second links: 1–5 links on last-living deeds, seasoned
  up to 4 (110754). **Win-plan ignited 8/8 AND launched 8/8**
  (departures 5–37 per seed) — the r321 ignition-without-launch shape
  did not recur.
- **Q5 people bars (watches):** 0 double-goodbye; Clarence (110758
  d80, grieving) closed with a quiet nod, no smiling grief closer;
  no fabricated settled-confession seen in read transcripts.

## Village assessment (plain words)
Eight villages, all standing at day 90+ with 57 people between them.
The healthy end: 110754 global, pop 8, plant knowledge 49–52 for
everyone, five links with four seasoned; 110758 pop 9, knowledge
45–48 even; 110757 pop 10. The thin end: 110756 ends pop 3 with
knowledge 12–14 after 8 player deaths; 110752 pop 8 but knowledge
split 2–52 (median 8 — newcomers never taught); 110751 unlocked wave
5 at day 94 but ends pop 7 having never faced it. Transcript moods:
steady 51, grieving 25, grateful 12, hungry 12, cheerful 1 (of 101
sittings). Knowledge is deep and even where the village is old, and
near-zero for newcomers — the teaching pipeline is still what
newcomers wait on. People bond (70 proposals, 12 accepts), promise,
confess, and teach; nobody was exiled. The villages look alive; wave
5 still does not get faced even when it unlocks.

## People check — PASS with nits (4 full transcripts read)
Gabriela (110751 d80, welder, hungry): food favor asked plainly,
promise thanked ("I won't forget who fed me when it mattered"),
single goodbye naming the debt — but "What did you see out there?"
answered with an elderberry root lesson (Wanda-class mismatched
reply, second band), and "Yeah?" drops into the outing/betrayal menu
without sitting context (r321 nit, persists). Long (110756 d80,
rancher, grateful): creek-water favor, requirement honest ("Meet at
Haven at dawn"), goodbye names the promise ("First light. Don't
sleep through it."). Clarence (110758 d80, electrician, grieving):
comfort met honestly, curious want real, quiet nod closer — no
smiling grief closer. Paul (110758 d45, tattoo artist): secret want
specific and human ("I can't read, and I'm scared it matters now"),
"Tell me more" answered honestly ("That's the whole of it. Sorry."),
single closing. Wants are real, deflections honest, endings resolve
or plant; nits are the outing lure and the field-answer mismatch.

## Blank filled
No game change this run: no senseless/dead-end blank found that is
safely fixable in-worktree with a proof (prereg condition). The
double-goodbye family is now verified closed in the wild (0/101).
Documented blanks for the build arm, in order: (1) wave-5 faced 0/8
even when unlocked (110751 unlock d94, no facing window; r321 unlock
d76, 19 days, no facing) — facing, not just banking, is the named
stage. (2) Outing lure as betrayal menu without sitting context
(Gabriela; third band). (3) Field-answer mismatch: "What did you see
out there?" answered with a plant lesson (Gabriela; second band).
(4) Newcomer knowledge near-zero while elders sit at 45–52 (110752
median 8) — teaching pipeline. (5) Court/national answers still not
emitted — scale transitions only.

## Reachable / fun / winnable
Reachable: regional everywhere, global held 1/8, wave-5 unlocked 1/8,
titan muster/march slain, bonds/favors/secrets fire in-window;
wave-5 fights and table/seat surfaces never appeared. Fun: villages
bond, grieve, promise, confess, and teach; the anticlimax is an
unlock at day 94 with no time to face what opened. Winnable: still
stops at the threshold — faced 0/8, trios never form, counters never
reach 12, no seat surface even on the global seed within this
horizon.

## Metric review
1. **Q1 faced bar** separates banked2 1/8 → unlock 1/8 → faced 0/8
   cleanly for the second straight band. Keep ≥2/8 faced; banked2 +
   unlock day as leading indicators worked as designed. Unlock day
   matters: d94 leaves no facing window, d76 (r321) left 19 days and
   still no facing — both shapes are NO-GO, differently.
2. **Q1b** descriptive retirement held: UNTESTED again, no wild
   shape, no staged re-run owed.
3. **Double-goodbye** watch: 0/101 both-lines transcripts. The
   arbitration family (exit, mood, same-want coherence, NV gesture
   reuse) now holds in the wild; keep counting, expect 0.
4. **Ignition denominator**: ignited 8/8 AND launched 8/8 — the
   two-number report did its job; ignition-without-launch did not
   recur. Keep both numbers.
5. **Telemetry** quiet (8 files, 4 metrics vs r321-rolled baseline)
   — baseline rolled per prereg condition, with backup
   (deepening.json.20261205-pre-r325.bak).

## Gate / closeout
No src/js change; driver/analyzer/prereg/this note only. Relevant
regressions green (r321 NV proof 6/6, r316 wantclose 9/9). Telemetry
quiet, baseline rolled. Merged locally, pending ship; no push/bump.
