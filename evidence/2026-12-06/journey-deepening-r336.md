# Journey leg DEEPENING — r336 run note (2026-12-06, Lane A)

## Run
Run `oversight-playtest-loop-20261206T0443Z` (scheduled Sat 2026-12-05
22:45 CST), leg 2 deepening, rotation read **2** → coordinator writes
2→3 at closeout. Base master `c2f581c7d` (arenafall-b over doorbeat-a,
fullseat-a, seqfix-b, establishment r335, trustremind-a opt-in flip,
landing r334, doorreact-a, succession r333, doorvoice-a, scale r332,
trustvoice-a, deepening r331). Pre-flight (coordinator): no
pre-existing Lane A lock; lock created 2026-12-06T04:43:49Z; main tree
clean; disk 54%; pull already up to date; reap SKIPPED (registry lock
held by another reaper, consecutive skips 1); register took ~7 min
under registry contention then succeeded, heartbeat at registration
and between steps. Canon: docs/CANON.md manifest
(MONSTER-WAVES/CONVERSATIONS relevant). Prereg frozen before pilot:
`evidence/2026-12-06/journey-deepening-r336-prereg.md`, committed with
instruments `323b64180` before any seed ran. Safe-commit index clobber
on that commit (3 files staged-deleted, worktree byte-identical to
HEAD) — repaired via ls-tree -r | update-index --add, verified clean
+ diff empty on completed status runs.

## Panel
**FRESH band 111251–111258** (zero-hit freshness across evidence,
scripts, hidden_files; probe 111259 also clean). Pilot 111251–111253
clean, then 111254–111258. Driver + analyzer are r331 clones verbatim
except tag/seeds/regexes (diff-verified: 4 driver lines, 6 analyzer
lines, utf-8 byte sizes identical). Competent policy, DAYCAP 100,
RUN_PROBE=0, no env levers, EVIDIR pointed at
hidden_files/evidence/2026-12-06. Pilot exit 0, panel exit 0,
analyzer exit 0 (1,658 lines), 85 transcripts, 8 seed JSONs.

7/8 villages alive at horizon (days 90–101, pops 8–12, 78 people);
111255 scattered from hunger at day 82 with 10 people still living and
an empty pantry (debrief attributed: scatter-hunger, not extinct).
Final scale: global 3/8 (111254, 111256, 111257), regional 5/8. No
national court answer emitted — scale transitions are the evidence.
No table/seat/SITVERB surface anywhere. Player deaths 21 (wild 15).

## Verdicts (frozen bars)
- **Q1 WAVE-5 FACED: QUIET — unlocked 3/8, faced 1/8.** Unlocked
  **3/8** (111258 d69, 111253 d71, 111251 d91), faced **1/8** (111253,
  first faced d78, 1 wave-5 fight, party size 1, 0 kills, 0 deaths),
  w5 kills 0 (GO bar ≥2/8 faced; r331 unlock 3/8 faced 1/8, r325
  unlock 1/8 faced 0/8). Wave-4: 35 fights / **9 kills** (r331 25/13,
  r325 28/2), banked2 **3/8** — exactly the three unlock seeds again —
  player deaths 21 (r331 19), survival 7/8. The unlock door opens at
  the same rate as r331 and earlier (d69/d71 vs d77/d79/d88), but
  facing conversion did not follow: the earliest unlock (111258 d69)
  never faced in 21 days, and the one faced fight was a solo scholar
  who killed nothing. Descriptive only, fresh band.
- **Q1b HOLDER-DEATH MOOT-CLOSE: wild UNTESTED** (descriptive):
  mootedCloses=0, strandedDays=0, overwrites=0, favorEndSittings=1.
- **Q2 STRANDED: GO (vacuous).** 0 stranded runs/dawns panel-wide.
- **Q3 GROWTH-LINE: GO.** badLines=0, growthCalls=4, lineDays=4 (all
  on 111251).
- **Q4 descriptive:** trios/quads **0** (departures 128 on 8/8 seeds,
  partyFights 598 — pairs only, again); bows equipped 50; trick
  learned rate 0.29 (r331 0.625), countered-12 reached on 0 seeds
  (r331 1), w4 kills known 0/9; muster slain 2 titans, march slain 2;
  coalition reached10=5, stuck79=4 (r331 4/8); parting: 85
  transcripts, 69 goodbye lines, **2 transcripts carrying two goodbye
  lines — the double-goodbye family is back in this leg** (r331 0/103,
  r325 0/101; both specimens below). Ladder opens/holds 8/8, all five
  tracks minted 8/8. Second links: 2–4 links on last-living deeds,
  seasoned up to 4 (111257). **Win-plan ignited 8/8 AND launched 8/8,
  min departures 8** (range 8–25; r331 min was 1 — launch depth is
  real this band). **Standing-pin watch: 3/8 last-living deeds at
  exactly 199** (111254, 111256, 111257 — all three already global;
  r331's 4/8 pins were regional). The other deeds sit at 100–405, so
  199 reads as a resting value, not a ceiling.
- **Q5 people bars (watches):** double-goodbye **2/85** (both the
  finished-farewell shape: a want-close goodbye, then "It's been a
  while. Glad we circled back to …" as a second goodbye); settled
  claims 2 lines, both earned in-sitting (repay raised, deflected,
  settlement spoken — the r331 Betty shape) — **0 fabricated settled
  claims**; no smiling grief closer among 21 grieving sittings
  (closers: quiet nod, arm squeeze, "Thanks for... you know. Just
  listening.", first-light promises).

## Village assessment (plain words)
Eight villages, seven standing at day 90+ with 78 people between
them; one (111255) scattered hungry at day 82 despite 10 living
people — the pantry hit zero and the village walked away from itself.
The healthy end: 111256 pop 12, plant knowledge 41–57 even, global;
111257 pop 9, knowledge 44–50, global, survived to day 101; 111258
knowledge 34–43 even and the earliest wave-5 unlock (d69) that nobody
ever walked through. The thin end: 111253 ends pop 11 with four
people at plant knowledge 1–3 beside elders at 41–45 — and it is
still the village that faced wave 5; 111255's three newcomers sat at
knowledge 1 beside 30–34 when the pantry emptied; 111252 two people
at 6–7. Transcript moods: steady 37, hungry 21, grieving 21, grateful
5, cheerful 1 (of 85 sittings). People bond (64 proposals, 10
accepts), warn, confess, and teach; three villages bank two wave-4
veterans and open wave 5, three reach global — the village side of
the game is working, the wave-5 fight itself is what nobody converts.

## People check — PASS with nits, one family back (6 full transcripts read)
Carol (111251 d60, bus driver, grieving): comfort accepted, gossip
answered with real village news (Diwa foraging, Tashi on water, a
knife found by smell), close "Thanks for... you know. Just
listening." — then a second goodbye, "It's been a while. Glad we
circled back to grief." The sitting never left grief; the resume line
is a finished farewell spoken after the farewell. Ruth (111255 d60,
librarian, grieving): hunger favor asked plainly ("My hands shake
when I try to work"), requirement answered honestly, promise taken,
outing lure declined cleanly, close "I'll be alright now. Thanks to
you." — then the same second goodbye, "Glad we circled back to that
food share," framing a favor raised minutes earlier as an old thread
returned to. Linh (111253 d60, mushroom grower, hungry): repay want,
deflection met with "that one's settled. I just like saying it out
loud." — settlement earned in the sitting, single closing. Ruth again
(111255 d80, hungry): bond declined honestly ("Suit yourself"), repay
raised and deflected the same earned way, single closing. Luke
(111256 d80, army medic, hungry): food favor promised, outing lure
accepted and paid off with a real secret place ("Don't tell the
others. Everyone needs one place."), single goodbye. Thabo (111252
d80, taxi driver, hungry): bond accepted, pantry promise named
honestly ("The promise died, not the need"), lure declined, warm
single close. Wants are real, deflections honest, endings resolve or
plant; the nits are the outing lure (4 of 6 sittings) and the
circled-back second goodbye (2/85 panel-wide).

## Blank filled
No game change this run: the one senseless shape found — the
finished-farewell second goodbye — is the family already open as a
Steve-call from r334/r335, so it is documented, not unilaterally
fixed; no other dead-end blank was safely fixable in-worktree with a
proof (prereg condition). Documented blanks for the build arm, in
order: (1) wave-5 faced 1/8, killed 0, second straight QUIET band —
unlocks hold at 3/8 and come earlier, but two of three unlocks never
faced (one with 21 days in hand) and the faced fight was solo;
facing conversion + party-at-the-door are the named stages.
(2) Finished-farewell second goodbye back in deepening (2/85, both
"circled back" resume lines after a complete want-close) — joins the
r334/r335 Steve-call with fresh specimens. (3) 111255 scattered from
hunger at day 82 with 10 people alive — worth a build-arm look at
whether a stocked-knowledge village (elders 30–34) should starve out
with no recovery beat. (4) Standing resting at exactly 199 on 3/8
deeds, now on global villages — the pin moved up a rung with the
villages. (5) Outing lure as betrayal menu without sitting context
(persists, 4/6 read sittings). (6) Newcomer knowledge near-zero while
elders sit at 41–45 (111253, 111255) — teaching pipeline. (7)
Court/national answers still not emitted — scale transitions only.

## Reachable / fun / winnable
Reachable: regional everywhere, global 3/8, wave-5 unlocked 3/8 and
faced 1/8, titan muster/march slain, bonds/favors/secrets/warnings
fire in-window; wave-5 kills and table/seat surfaces never appeared.
Fun: villages bond, grieve, promise, warn, and teach, launch depth is
real (min 8 departures), and a secret-place outing paid off in
character. Winnable: the village half keeps strengthening (global
3/8 vs r331 1/8, earlier unlocks) but the fight half stalls at the
same door — faced-not-killed for the second straight band, trios
still never form, and no seat surface even on global seeds within
this horizon.

## Metric review
1. **Q1 faced bar** separates banked2 3/8 → unlock 3/8 → faced 1/8 →
   killed 0 cleanly for the second straight band; QUIET is the right
   word and the bar should not move. Unlock day stopped predicting
   facing (d69 never faced, d71 faced in 7 days) — facing is a
   conversion problem, not a window problem.
2. **Q1b** descriptive retirement held: UNTESTED again, no wild
   shape, no staged re-run owed.
3. **Double-goodbye** watch: 2/85 after two clean bands — the family
   is intermittent, not closed. Both specimens are the circled-back
   resume line; count that exact shape next band, expect it to track
   the finished-farewell Steve-call.
4. **Ignition denominator** (r331 adoption a): ignited 8/8, launched
   8/8, min departures 8 (r331 min 1) — the min-departures number
   earned its place; keep reporting it.
5. **Standing-pin watch** (r331 adoption b): 3/8 deeds at exactly 199,
   all global this time. The watch works; what 199 means needs a
   build-arm answer, not a metric change.
6. **Telemetry** quiet (8 files, 4 metrics vs r331-rolled baseline) —
   baseline rolled per prereg condition, with backup
   (deepening.json.20261206-pre-r336.bak; w3fights 23→18, engaged.w3
   49→46, fightsTotal 91→109, fightsByWave.3 23→18).

## Gate / closeout
No src/js change; driver/analyzer/prereg/this note only. Relevant
regressions green (r321 NV proof 6/6, r316 wantclose 9/9). Telemetry
quiet, baseline rolled. Pending coordinator merge; no push/bump.
