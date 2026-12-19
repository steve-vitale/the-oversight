# Journey landing r375 — leg 0 LANDING (days 1–14 judged, horizon d28)

Lane A leg 0. Base master `ef3e75a38`. Prereg +
instruments committed first (`5a4d9fe76`), instrument
fix `0685bca21`, diagnostic+fix `37194f5e6` [needs-eyes].
Disk 50%; worktree clean at claim. Heartbeat attempts
failed all run (registry lock held >120s by sibling
loops; retry later per script) — run alive throughout,
lock/coordinator closeout untouched by worker.

Plainly, per Steve Dec 8/9: this landing band does not
show convergence and is not reported as doing so.
Ordinary unshaped villages only; no shaped fixture.

## Prereg summary
`evidence/2026-12-18/journey-landing-r375-prereg.md`.
Seeds **276101–276110** fresh (whole-token grep exit 1,
positive control 265101 found, no lever-claims hit),
DAYS=28, competent verbatim, driver
`scripts/journey-landing-r375-20261218.js` (r371 verbatim
except header/seeds/OUTDIR + departure instrument delta,
diff-verified), FAVOR_ACCEPT default ON, WALK_ACCEPT
off, SECRET_PROBE default ON, all lever flags UNSET
(shipped defaults; social r373 fix in, askgate/capdamp
opt-in unset). Q1–Q6 bars carried verbatim from r371
(Q2 r371 denominator) plus new binding Q6-roster bars:
unexplained departures 0, silent departures 0.

**Pilot:** 276101–276103 exit 0, System d9/d8/d8, all
alive, FATAL 0. Gate passes; panel 276104–276110 exit 0.

## Diagnostic (instrument validation, not panel evidence)
Replay seed 265110 with the new driver
(`landing-r375-diag-265110/`): Hazel + Omar were
**exiled on day 12** via resolveCase('exile') and
**both voiced in the narration stream the same day**:
"Omar is exiled. \"Take what you can carry and go.\" The
village watches them walk until the trees close." and
the same for Hazel. r371's "silent exile" was
**instrument blindness** — the driver had no departure
scan and transcripts record sittings, not the narration
stream. **No voicing fix** (nothing was silent; canon
"no silent actions" held). Roster analyzer on the diag
corpus: pop 12→10, removals 2 exiled, unexplained 0,
silent 0.

The naming-voter ghost was real: Tariq's d14 namebeast
sitting listed Hazel as backer of "The Loud Beast" two
days after her exile. **Fix landed** (`37194f5e6`
[needs-eyes]): gone proposers (exiled/fled/dead) no
longer render as present voters in the namebeast
backers list (game.js) or the lately-naming lines
(convoTopics.js), extending the DEAD DON'T PUSH
precedent; the proposal stands in the tally, a name
nobody present backs drops from rendered options.
Proof `scripts/test-landing-r375-naming-ghost.js`
red→green staged on seed 265110.

## Panel
10/10 seeds, 148 files in `hidden_files/evidence/
2026-12-18/landing-r375-after/` (128 transcripts, 10
census, 10 system). Analyzers 16/16 exit 0, 1814 lines.
FATAL 0.

| seed | spawn | systemDay | over | deaths | pantry/person |
|---|---|---|---|---|---|
| 276101 | Enrique | 9 | no | 1 (Charmaine d17) | 1,603 |
| 276102 | Priya | 8 | no | 0 | 3,620 |
| 276103 | Gianna | 8 | no | 0 | 2,228 |
| 276104 | Carmela | 9 | no | 0 | 2,765 |
| 276105 | Aaliyah | 9 | no | 2 (Aizhan ambush d7, Nicole d26) | 3,646 |
| 276106 | Gabriela→Hassan→Lokesh | 9 | no | 2 scholar (wild d21, starvation d25) | 3,114 |
| 276107 | Moshe | 8 | no | 3 (Carlos d15, Kōwhai+Emma d25) | 3,675 |
| 276108 | Axel | 8 | no | 2 (Renee d7, Takashi d21) | 3,069 |
| 276109 | Chris | 8 | no | 1 (Diana ambush d14) | 2,740 |
| 276110 | Roman | 8 | no | 1 (Yana d14) | 5,403 |

10/10 villages alive at horizon. Deaths 12 total (r371:
8): scholar 2 (both 276106, resolved, mantle latency
0 then 2), non-scholar 10. **One starvation death**
(Hassan 276106 d25, scholar at the time — pantry edible
28,975 kcal at autopsy, scholar kcal 2,220; starving
beside a full pantry, mechanism not located, documented
below). Contests fired 19, ended 18, open at horizon 1
(The Guest, fired d28). Monster kills 435 (r371: 393).
Fights 15, pocket 0, sealed 0, stuckTurns 0.

**M-PR1: 0** (19 fired / 18 ended / 1 open at horizon
edge, no participant death joined). **M-PR2: 0 scoped**
(447 autopsies, 67 LEDGER, 7 LEDGER nulls all monster
autopsies joining the still-open Guest — out of scope:
not participant deaths, contest not ended; same shape
as r371).

## Q1 adjudication — NOT GO: starvation watch + Q5 fail; zero-DMG flips back to PASS
- Alive 10/10. System 10/10 by d9 (d8 ×6, d9 ×4).
- **Resolved scholar deaths 2 ≤ 2 panel-total — PASS**
  (both 276106: Gabriela wild d21 → Hassan same day;
  Hassan starvation d25 → Lokesh d27, latency 2 ≤ 2).
- **Starvation deaths 1 > 0 — stay-green FAIL.** Hassan
  starved d25 with 28,975 edible kcal in the pantry and
  scholar kcal 2,220 on the autopsy. Either the cause
  label or the eating path is lying; not located this
  run, named as the sharpest blank below.
- **Zero-DMG refused-turns 0 — PASS** (r371 FAIL 2;
  zeroDmg 2/15: 1 stood-through, 1 no-strikes, refused
  0 in all fights).
- Practice PASS — 10/10 moved, 57 cells d1→d14, 93
  d1→d28, skill0→pos 72, 3116 reps. Hunt practice 17
  reps, max 5, 11 villagers >0.
- D1/D2/D3/HEED-V all 0. Warned-but-unresolved 0
  (warn_you sittings 7).
- R66: **HUNGRY** (starvationDeaths 1, slideSeeds 1 —
  276104, bandSeeds 5, noSlide 4; r371 NOT-HUNGRY).
- Other: CONTEST LEDGER GO, OUTING CHAIN-COMPLETES-FAR
  (92 favors, 7 kept, 12 broken, 73 open), R68 PARTY GO
  (offered 3, spoken 3, accepted 2), NOD-LOOP 0,
  R67 LABELING-GO 2/2, R85 kcal RESCUE-GO 6/6 / water
  UNTESTED, plenty-voice 39–56/seed.
- Q1 is **NOT GO**: starvation watch and Q5 closers
  fail. Scholar watch, zero-DMG, Q2, Q3, Q4,
  Q6-roster pass.

## Q2 — commit-offer r371 denominator: PASS 0.0%
- **Binding: denom 8, neverOffered 0, residual 0.0%
  ≤ 15% — PASS.** r348 revised also 0/8 (probeExcluded
  4, settledStateExcluded 6); endMootExcluded 0,
  statedNever 0. Old residual 11.1% descriptive.

## Q3 — confessions: supply 3 — bars PASS tested
People check (delegated full read, report
`hidden_files/evidence/2026-12-18/journey-landing-r375-
peoplecheck.md`): 276106 + 276104 in full, all
confession/NV/closer/grief/away/party/case/roster
sittings, 128 transcripts.

- **Supply 3/128** (Vanessa 276101 d9 candy bar; Nino
  276103 d15 froze when it mattered; Aizhan 276105 d7
  can't swim — confessed the day she is ambushed and
  killed). **Menu-derailed 0/3, outcome-derailed 0/3 —
  BINDING BARS PASS TESTED**, no case interruption;
  Vanessa's allowed one follow-up beat (r371: none).
  Memory-confession offered 2, picked 0. Confront
  offered 16, picked 0.

## Q4 — NV: literal bars PASS 0/9; interpreter 2/2 present
- 9 commNone sits (7 deliberate d2 + 2 organic Mia
  276105 d13/d15, both 0-turn leave-immediately, probe
  beats correctly gestured).
- **Fluent staged-beat English 0/9. English party menu
  0/9. English betrayal menu 0/9.** NOD-LOOP 0.
  speak_back offered 9/9, picked 0/9, **0 fluent
  quotes** — r368 leak stays gone.
- **Interpreter auto-translate 2/9 commNone = 2/2 where
  an interpreter was present** (r371: 2/2), [nv:translate]
  picked 0/2 — presence-bridging systematic, Steve-call.
  Narrator gloss word-level plus **1 full-sentence**
  (Mia 276105 d15; r371: 0).

## Q5 — closers: double-goodbye FAIL 6/20, tenth band; buried 6/20
- **Unambiguous double-goodbye 6/20 verbal winddown
  sittings — BAR FAILS** (r371: 3/13; rate worse),
  borderline 6 more. Tenth consecutive band.
  Finished-farewell Steve-call; measure only.
- **Winddown-commit buried answers 6/20 — BAR FAILS**
  (r371: 3/13) — including the band's only case finding
  (Ingrid 276110 d10) delivered after the goodbye.
  [more] beats 6/6 picks; finished-farewell clear 6/6.
- **Smiling/warm closer on live/owed grief: 0 clear**
  on grief; 2 warm over owed cases (Nikos, Grace).

## Q6 — people check: FAIL; roster bars PASS, exile never walked
Best: Jovan 276108 d8 mourning Renee ("I keep saving
Renee a seat… I'm picking up Renee's share of the
work"). Worst: Grace 276109 d13 — three plots against
Diana acquitted, opens "Nobody's settled it", scholar
leaves in 0 turns, closes "This was good" + fabricated
"that raid, settled"; Diana ambushed dead d14.
**Q6-roster (a) unexplained 0 — PASS; (b) silent 0 —
PASS**, with the honest caveat: all 12 removals were
deaths (killed 10, ambushed 2), no non-death departure
occurred this band (all 7 census cases acquitted), so
(b) passed without the exile path being walked; the
diagnostic replay is the voiced-exile proof. **Grief:
mourned on screen 2/12 deaths** (2/5 with later
sittings in-corpus; r371: 4/8); census grief line
identical 12×. Away-guard 5 refusals, **remedy 0/5**
(Yana joins the party in the sitting she cannot
promise dawn). Party invites picked 3: 2 accepts, 1
refusal; `dlg:invite` offered 12, picked 0. **Case
insertion 4/128, case picks 1/4 sittings** (first picks
in four bands; r371: 0/7). Closing over-claim **33
clear + 18 borderline = 51/128**; "Good talk" closer
50/128. Fabricated settled **3 clear**. Stale "Day
one" **2** (both day 3). Unestablished 21/128, deep 7
sittings ≥15 turns. Grant/prize voice 0.

**People verdict: FAIL.** Confessions rose and landed,
NV clean, case actions finally picked, no silent
departures — villagers act like people in ones and
twos. The village around them does not: goodbye-twice
tenth band and worsening (6/20 + buried 6/20), away
remedy 0/5, warmth reflex 51/128, plotters acquitted
three times while their target dies unremarked, grief
named for 2 of 12 dead.

## Census in plain words
Ten villages, all alive at day 28, twelve dead between
them — two scholars in one village (Gabriela to the
wild, Hassan starved four days later beside a full
pantry), two ambushed, eight more to monsters and the
wild — and nobody exiled, nobody fled, every departure
a death and every death on the removal log. The System
arrived day 8–9 everywhere. Three people confessed
something, and all three landed; one confessed she
couldn't swim the morning she was killed. Nonverbal
villagers got no English menus and no fluent quotes;
both with an interpreter nearby were translated
unasked. One village slides hungry (276104), five sit
in the band. Leaders by trust end at 90–100 in most
villages; scholars themselves at 3–19. The cracks:
endings say goodbye twice (6 clear, tenth band),
answers after farewells (6/20), away refusals never
remedy (0/5), warmth is a reflex (51/128), and a man
starved next to 29,000 kcal of food.

## Reachable / fun / winnable
- **Reachable: YES** for landing content incl.
  confessions (supply 3, bars pass tested), NV surfaces,
  case investigation (picked at last).
- **Fun: HOLDS, with named drag.** Jovan's mourning,
  Aizhan's confession, case picks; double goodbyes and
  buried answers worsening, away loop, over-claim,
  unasked translation, full-pantry starvation are the
  drag. Zero-DMG back inside the bar is this band's
  relief; the silent-exile ghost is closed as
  instrument blindness + naming-ghost fix.
- **Winnable: not judged on this leg** (horizon d28).
  No convergence claim from this band.

## Fixes (this run's blank)
- **Diagnostic verdict:** r371 silent exile was
  instrument blindness; exile was voiced d12 both
  times. No voicing change.
- **Naming-voter ghost fix landed** [needs-eyes]
  (`37194f5e6`): gone proposers filtered from namebeast
  + lately-naming renders; proof red→green.
- **Instrument landed:** departure instrument (removal
  log + narration scan + roster analyzer + synthetic
  proof 7/7 with broken controls). First diag replay
  caught its own wrap aborting pre-setup (state.village
  null) — fixed and re-proven before panel (`0685bca21`).
- **Documented, not fixed:** Hassan full-pantry
  starvation (mechanism unlocated — sharpest blank);
  double-goodbye 6/20 + borderline 6; buried 6/20;
  interpreter 2/2 present + 1 narrator full-sentence
  gloss; away remedy 0/5; over-claim 51/128; grief
  mourned 2/12 + census line 12×; fabricated settled 3;
  stale "Day one" 2; grant voice absent.

## Metric review (standing)
- M-PR1 0, M-PR2 0 scoped. Both hold.
- Q1 NOT GO on starvation watch (1) + Q5. **Scholar
  watch PASSES at the bar (2 ≤ 2)**; series resolved:
  r357 1, r361 2, r366 3, r371 1, r375 2. Zero-DMG
  refused-turns flips back to PASS (0) after r371's 2 —
  watch, not a family. Starvation flips to FAIL (1,
  full-pantry shape) after r371's 0 — mechanism hunt is
  the named successor blank; if the cause label lies,
  the watch measures labels, propose autopsy-cause audit
  next band.
- Q2 binding **0.0% (0/8) PASS**, r348 identical.
- Confession bars **pass tested** (supply 3, best yet).
  Supply rate Steve-call stands.
- NV bars hold 0/9, speak_back leak 0; interpreter 2/2
  present. Presence-bridging systematic.
- Double-goodbye FAIL 6/20 tenth band, buried 6/20 —
  both rates worse. Finished-farewell remains a
  Steve-call blocker between landing and GO.
- **Q6-roster bars PASS first band** (unexplained 0,
  silent 0) but silent passed untested on panel (no
  non-death departure); diagnostic replay carries the
  voiced-exile proof. Keep both bars binding; a band
  with an actual exile is the real test.
- Away remedy 0/5, grief mourned 2/12, case picks 1/4,
  over-claim 51/128. Deaths 12, kills 435, fights 15:
  telemetry quiet below. R66 HUNGRY.

## Telemetry
`telemetry-check.js --baseline landing-split.json
--metrics systemDay,villagerDeaths,monsterKills,
folTelemetry.fires,starvAutopsies` (absolute-path glob):
**quiet (10 files, 5 metrics, no large deviations)**,
exit 0. No LOUD lines; baseline not rolled (precedent).

## Gate
Src changed (game.js + convoTopics.js naming renders).
Targeted gate, exactly what ran: driver `node --check`
PASS; roster proof PROOF PASS 7/7; naming-ghost proof
red (pre-fix) → PROOF PASS; r371 commit-offer proof
PROOF PASS; `scripts/test-origin-confession-journal.js`
6 passed 0 failed; `scripts/test-convo-engine-trust.js`
**6 pass, 1 fail** (verbatim closer repeat) — same
failure as r352–r371 on unmodified base src,
pre-existing, named not hidden. Jest not run (no
package.json/jest in worktree root; targeted node
proofs per task). No green claimed beyond the above.

## Closeout record
- Run note: evidence/2026-12-18/journey-landing-r375.md.
- Telemetry quiet, baseline NOT rolled.
- Commits: prereg+instruments `5a4d9fe76`, instrument
  fix `0685bca21`, diagnostic+fix `37194f5e6`
  [needs-eyes], evidence note (this commit).
- Merge / rotation / release / lock: coordinator
  closeout. Heartbeat failed all run (registry lock
  contention) — coordinator please note run was alive.
