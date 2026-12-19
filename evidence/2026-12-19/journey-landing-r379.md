# Journey landing r379 — leg 0 LANDING (days 1–14 judged, horizon d28)

Lane A leg 0. Base master `f3b9cfbda`. Prereg +
instruments committed first (`0fd1e9373`), instrument fix
`50bd99a1b`. Disk 54%; worktree clean at claim. Heartbeat:
succeeded twice, timed out on registry lock contention
three times (known sibling-loop contention; retried, run
alive throughout). Lock/rotation/merge/release untouched
by worker — coordinator closeout.

Plainly, per Steve Dec 8/9: this landing band does not
show convergence and is not reported as doing so.
Ordinary unshaped villages only; no shaped fixture.

## Prereg summary
`evidence/2026-12-19/journey-landing-r379-prereg.md`.
Seeds **280101–280110** fresh (whole-token grep exit 1,
positive control 276101 found), DAYS=28, competent
verbatim, driver `scripts/journey-landing-r379-20261219.js`
(r375 verbatim except header/seeds/OUTDIR + R379
scholar-death trace instrument, diff-verified pure
logging), FAVOR_ACCEPT default ON, WALK_ACCEPT off,
SECRET_PROBE default ON, all lever flags UNSET (shipped
defaults; capflip default ON, crisis stale-resume fix,
medsupply opt-in unset since r375). Q1–Q6 bars carried
verbatim from r375 (Q2 r371 denominator, binding
Q6-roster).

**Pilot:** 280101–280103 exit 0, System d8/d8/d8, all
alive, FATAL 0. Gate passes; panel 280104–280110 exit 0.

## Diagnostic (instrument validation, not panel evidence)
Replay seed 276106 with the new driver
(`landing-r379-diag-276106/`): **Hassan does not die**
under current defaults (capflip default ON changed the
trajectory; he ends d28 hp 93, feverish d26, alive).
Two findings stand:
1. **The r375 autopsy numbers were an instrument
   artifact — proven.** r375 census d25 snap: scholar
   kcal 2,400, hp 1, pop 11. The autopsy fields (kcal
   2,220, pantry 28,975) match the **d27 snap exactly**
   (successor Lokesh), because checkStarvationDeaths
   first ran on the d27 snapshot. "Starved beside
   28,975 kcal with 2,220 in the bank" was never
   Hassan's body. Driver fixed (`50bd99a1b`):
   starvAutopsies now stamp `snapDay` + `deathBody`
   from the deathTrace playerDeath record.
2. **Eating path works in replay; no src defect
   located.** Trace d21–d25: villageMeal refills Hassan
   to ~2,250–2,400 kcal every night after resolveDay;
   resolveDay burns 2,200, so bedtime kcal ~2,100 goes
   slightly negative → small-deficit STARVING tick
   (2–3 hp) most nights, then the meal. He is flagged
   `away` in village.away the whole time (mantle
   successor) yet still fed. HP collapse in r375
   (100 d24 → 1 d25) is consistent with fight/disease
   damage plus a finishing starvation tick, but the
   death does not reproduce, so the r375 cause label
   cannot be adjudicated from this replay. Code read:
   endDay labels `res.killedBy || 'starvation'` after
   sickness/pellet ticks, but sickness kills route
   through hurtVillager→playerDeath with the honest
   cause first, so no lying-label path was proven.
   **No src change.** The deathTrace instrument stays
   in the driver so any future scholar starvation is
   captured at the moment of death.

## Panel
10/10 seeds, 147 files in `hidden_files/evidence/
2026-12-19/landing-r379-after/` (127 transcripts, 10
census, 10 system). Analyzers 16/16 exit 0, 1,842 lines.
FATAL 0.

| seed | spawn | systemDay | over | deaths | pantry/person |
|---|---|---|---|---|---|
| 280101 | Esmeralda | 8 | no | 1 (Ingrid ambush d11) | 2,180 |
| 280102 | Adrian | 8 | no | 0 | 5,673 |
| 280103 | Anna | 8 | no | 1 (Elijah ambush d9) | 1,201 |
| 280104 | Casey | 8 | no | 0 | 1,603 |
| 280105 | Natalia | 9 | no | 0 | 4,523 |
| 280106 | Siobhan | 8 | no | 0 (+2 exiled d10) | 2,942 |
| 280107 | Dakota | 8 | no | 1 (Hao ambush d12) | 1,712 |
| 280108 | Anna | 9 | no | 2 (Claire d8, Evelyn d22, monster) | 3,055 |
| 280109 | Anthony | 8 | no | 1 (Olivia ambush d9) | 4,438 |
| 280110 | Lillian | 8 | no | 0 | 1,506 |

10/10 villages alive at horizon. Deaths 6 total (r375:
12): scholar **0**, non-scholar 6 (4 ambush, 2 monster),
**starvation 0**, plus 2 exiles (Francesca + Boris
280106 d10, both voiced). Contests fired 19, ended 19,
open 0. Monster kills 346 (r375: 435). Fights 14, pocket
0, sealed 0, stuckTurns 0.

**M-PR1: 0** (19 fired / 19 ended / 0 open).
**M-PR2: 0 scoped** (352 autopsies, 52 LEDGER, 0 LEDGER
nulls).

## Q1 adjudication — NOT GO: Q3 outcome-derail + Q5 fail; starvation/scholar/zero-DMG all PASS
- Alive 10/10. System 10/10 by d9 (d8 ×8, d9 ×2).
- **Resolved scholar deaths 0 ≤ 2 panel-total — PASS**
  (no mantle pass all band; series r357 1, r361 2, r366
  3, r371 1, r375 2, r379 0).
- **Starvation deaths 0 — PASS** (r375 FAIL 1; Hassan
  shape does not recur, diagnostic above).
- **Zero-DMG refused-turns 0 — PASS** (zeroDmg 2/14:
  1 others-killed, 1 stood-through, refused 0).
- Practice PASS — 10/10 moved, 51 cells d1→d14, 100
  d1→d28, skill0→pos 74, 3,185 reps. Hunt practice 17
  reps, max 3, 13 villagers >0, H0-ESTABLISHED.
- D1/D2/D3/HEED-V all 0. Warned-but-unresolved 0
  (warn_you sittings 4).
- R66: **NOT-HUNGRY** (starvationDeaths 0, slideSeeds
  0, bandSeeds 9, noSlide 1; r375 HUNGRY — flips back).
- Other: CONTEST LEDGER clean (fired 19/ended 19/open
  0, deathsMissing 0), OUTING CHAIN-COMPLETES-FAR (93
  favors, 7 kept, 5 broken, 81 open), R68 PARTY GO
  (offered 5, spoken 4, accepted 2), NOD-LOOP 0,
  plenty-voice 51–56/seed.
- Q1 is **NOT GO**: Q3 confession outcome-derail and
  Q5 closers fail. Every Q1 stay-green watch passes.

## Q2 — commit-offer r371 denominator: PASS 0.0%
- **Binding: denom 9, neverOffered 0, residual 0.0%
  ≤ 15% — PASS.** r348 revised also 0/9 (probeExcluded
  3, settledStateExcluded 3); endMootExcluded 0,
  statedNever 0. Old residual 20.0% descriptive.

## Q3 — confessions: supply 3 — menu PASS, outcome FAIL 1/3
People check (delegated full read, report
`hidden_files/evidence/2026-12-19/journey-landing-r379-
peoplecheck.md`, counts verified against corpus):
280104 + 280106 in full, all confession/NV/closer/
grief/away/party/case/roster sittings, 127 transcripts.

- **Supply 3/127** (Zoe 280101 d3; David 280107 d8;
  Greta 280110 d8). **Menu-derailed 0/3 — PASS.**
  **Outcome-derailed 1/3 clear — BINDING BAR FAILS**
  (Greta answers comfort "Thank you for trusting me"
  with "Why do you ask? Saying it out loud — I didn't
  think it would help"; verified in transcript by
  worker). 2 more borderline (David follow-up cut by
  winddown; Zoe dissolves into filler + betrayal
  insertion). r375 passed 0/3; this band flips it.
  Confession callback offered 3, picked 0.

## Q4 — NV: literal bars PASS 0/10; interpreter 1/1 present
- 10 commNone sits (7 with turns: 6 deliberate d2 + 1
  organic probe; 3 zero-turn Yuki).
- **Fluent staged-beat English 0/10. English party
  menu 0/10. English betrayal menu 0/10.** NOD-LOOP 0.
  speak_back offered 5, picked 0, **0 fluent quotes**.
- **Interpreter auto-translate 1/1 where present**
  (Fatima 280102 d2) — presence-bridging systematic,
  Steve-call. Narrator glosses framed as scholar
  comprehension, no full-sentence NPC English.

## Q5 — closers: double-goodbye FAIL 6/21, eleventh band; buried 9/21
- **Unambiguous double-goodbye 6/21 verbal winddown
  sittings — BAR FAILS** (r375: 6/20), borderline
  15/21 — every verbal winddown ends with a second
  ending; only the excuse varies. Eleventh band.
  Finished-farewell Steve-call; measure only.
- **Winddown-commit buried answers 9/21 — BAR FAILS**
  (r375: 6/20, worse).
- **Smiling/warm closer on live/owed grief: 0 clear**
  in mourning sittings; warm closers over owed,
  unvoiced grief noted (Elena, Natalie, Desmond).

## Q6 — people check: FAIL; roster bars PASS with exile walked
Best: Ruth 280101 d12 mourning Ingrid ("I found
Ingrid's cup by the water. I washed it. I don't know
why I washed it."). Worst: Stan 280103 d12 — mismatched
recap, case hijack, player leaves turn 0, closer claims
"that raid, settled."
**Q6-roster (a) unexplained 0 — PASS; (b) silent 0 —
PASS, and this time the exile path was walked:**
Francesca + Boris exiled 280106 d10 (ambush-of-Vikram
plot), both voiced same day in the narration stream
("Francesca is exiled. 'Take what you can carry and
go.'…", same for Boris) plus schism crisis line. The
r375 caveat (silent passed untested) is retired.
**Grief: mourned on screen 2/6 deaths** (mourning menu
offered in exactly 2 sittings — supply is the whole
problem); census grief line identical 6×; Evelyn d22
death linesDuring empty (death, so outside the silent
bar, but unvoiced in transcript). Away-guard 3
refusals, **remedy 0/3**, and the refusal contradicts
its scene (NPC at haven saying they're away). Party
invites offered 5, picked 4, 2 accepts, 1 refusal + 1
deferral; `dlg:invite` offered 15, picked 0. **Case
insertion 16/127, case picks 1 sitting** (r375: 4/128,
1/4 — insertion supply quadrupled, picks flat).
Betrayal insertions 18, declined 18/18. Closing
over-claim **41 clear + 16 borderline = 57/127** (r375
51/128, worse; 9 fabricated "settled" closers, 2 at
turns=0). Stale "Day one" **0**. Grant voice absent in
transcripts; System gift voice 10/10.

**People verdict: FAIL.** NV clean, confessions land,
exiles voiced, party lines characterful — and endings
still lie: double-goodbye eleventh band, buried 9/21,
over-claim 57/127, grief supplied twice in 127
sittings, away remedy 0/3, case system shouting over
16 conversations for 1 pick.

## Census in plain words
Ten villages, all alive at day 28, six dead between
them — four ambushed, two to monsters, no scholar
deaths, nobody starved — and two people exiled after a
murder plot, walked out of the village in plain sight
with the whole fire watching. The System arrived day
8–9 everywhere. Three people confessed something; two
landed clean, one answered comfort with "Why do you
ask?" Nonverbal villagers got no English menus and no
fluent quotes; the one with an interpreter nearby was
translated unasked. Nine villages sit in the hungry
band, none slides. Leaders by trust end at 90–100;
scholars themselves at 0–15. The cracks are all in the
talking: goodbye twice (6 clear, eleventh band),
answers after farewells (9/21), warmth as reflex
(57/127), grief named for 2 of 6 dead, and a case
nobody will investigate inserted into 16 conversations.

## Reachable / fun / winnable
- **Reachable: YES** for landing content incl.
  confessions, NV surfaces, exile/case resolution
  (walked and voiced), party invites.
- **Fun: HOLDS, with named drag.** Ruth's mourning,
  exile schism, party refusals with character;
  double goodbyes, buried answers, over-claim, case
  hijack, away loop, unasked translation are the drag.
  Starvation and scholar watches back inside the bar;
  confession outcome-derail is this band's new flip.
- **Winnable: not judged on this leg** (horizon d28).
  No convergence claim from this band.

## Fixes (this run's blank)
- **Diagnostic verdict:** Hassan death does not
  reproduce under current defaults; r375 autopsy
  numbers proven a later-snapshot instrument artifact
  (d27 successor values); eating path verified working
  in replay; no lying-label path proven. **No src
  change.**
- **Instrument landed:** scholar-death trace
  (deathTrace + scholarVitals, pure logging) and
  starvAutopsy snapDay/deathBody stamp, so the next
  scholar starvation is captured at death, not at the
  next snapshot.
- **Documented, not fixed:** confession outcome-derail
  1/3; double-goodbye 6/21 + borderline 15; buried
  9/21; interpreter 1/1 present; away remedy 0/3;
  over-claim 57/127; grief mourned 2/6 + census line
  6×; case insertion 16/1 pick; fabricated settled 9.

## Metric review (standing)
- M-PR1 0, M-PR2 0 scoped. Both hold.
- Q1 NOT GO on Q3 outcome-derail + Q5. **All Q1
  stay-green watches pass**: scholar deaths 0 (series
  1,2,3,1,2,0), starvation 0 (flips back), zero-DMG
  refused 0, R66 NOT-HUNGRY (flips back).
- Q2 binding **0.0% (0/9) PASS**, r348 identical.
- Confession menu bar passes; **outcome bar flips to
  FAIL 1/3** — first flip since supply returned.
  Supply rate Steve-call stands.
- NV bars hold 0/10, speak_back leak 0; interpreter
  1/1 present. Presence-bridging systematic.
- Double-goodbye FAIL 6/21 eleventh band, buried
  9/21 — buried rate worse. Finished-farewell remains
  a Steve-call blocker between landing and GO.
- **Q6-roster bars PASS with the exile path walked**
  (2 voiced exiles) — the r375 untested caveat is
  retired; keep both bars binding.
- Away remedy 0/3, grief mourned 2/6, case insertion
  16/picks 1, over-claim 57/127. Deaths 6, kills 346,
  fights 14: telemetry quiet below.
- Starvation watch measures cause labels; with
  deathBody stamping, future labels are auditable at
  death. No metric change proposed.

## Telemetry
`telemetry-check.js --baseline landing-split.json
--metrics systemDay,villagerDeaths,monsterKills,
folTelemetry.fires,starvAutopsies` (absolute-path glob):
**quiet (10 files, 5 metrics, no large deviations)**,
exit 0. No LOUD lines; baseline not rolled (precedent).

## Gate
No src change. Targeted gate, exactly what ran: driver
`node --check` PASS; roster proof PROOF PASS 7/7;
`scripts/test-origin-confession-journal.js` 6 passed 0
failed; `scripts/test-convo-engine-trust.js` **6 pass,
1 fail** (verbatim closer repeat) — same pre-existing
failure as r352–r375 on unmodified base src, named not
hidden. Jest not run (no package.json/jest in worktree
root; targeted node proofs per task). No green claimed
beyond the above. Safe-commit index clobber struck
after both commits (staged-deleted, then MM) — repaired
via ls-tree/update-index pipe, completed-empty
`git status` + empty `git diff HEAD` verified each time.

## Closeout record
- Run note: evidence/2026-12-19/journey-landing-r379.md.
- Telemetry quiet, baseline NOT rolled.
- Commits: prereg+instruments `0fd1e9373`, instrument
  fix `50bd99a1b`, evidence note (this commit). No src
  change, nothing [needs-eyes].
- Merge / rotation / release / lock: coordinator
  closeout. Heartbeat succeeded 2×, lock-contention
  timeouts 3× — coordinator please note run was alive.
