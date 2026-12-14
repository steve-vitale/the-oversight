# Journey landing r352 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `oversight-playtest-loop-20261212T0745Z`, scheduled Sat
2026-12-12 01:45 CST. Lane A leg 0. Base master `2c82fa60e`.
Prereg + driver + analyzers committed first (`750dc233d`).

Plainly, per Steve Dec 8/9: this landing band does not show
convergence and is not reported as doing so. The ordinary
national/full-seat picture (scale r351: national 5/8, full
priced 0/8, full sat 0/8, lesser wins 7/8) is unchanged by
this leg.

## Pre-flight / incidents
- Registration incident (coordinator record): first attempt
  killed by VM/service restart mid-checkout (~07:47Z, uptime
  1 min; unregistered partial tree, empty index, no registry
  entry); coordinator removed that tree+branch and
  re-registered cleanly at `2c82fa60e` (sibling
  sim-guardform-b had landed meanwhile, no src change).
  Main tree clean, disk 54%, reap 10/16 active, held dirty
  trees not ours.
- Seeds **212101–212110** played as assigned, re-verified
  fresh before play (lookaround whole-token rg over
  evidence+scripts *.md/*.js/*.sh/*.txt: no hits; naive
  `rg -w` matches decimal floats, excluded by lookarounds).
- Heartbeat: registry flock contended. Worker attempt timed
  out 100s; detached loop (setsid pid 10769, log
  hidden_files/evidence/2026-12-12/landing-r352-
  heartbeat.log) succeeded 08:10:59Z, next attempt 08:17:59Z
  skipped (registry lock held >120s, script exit 0), loop
  kept retrying every ~7 min and was killed at closeout.
  Registry heartbeat may read stale while the run was live.
- Safe-commit index clobber on the prereg commit (3 files
  staged-deleted) — repaired via `git ls-tree -r HEAD --
  <paths> | git update-index --add --index-info`, hashes
  verified worktree=HEAD, status + diff clean.

## Prereg summary
`evidence/2026-12-12/journey-landing-r352-prereg.md`. Seeds
212101–212110, DAYS=28, competent verbatim, driver
`scripts/journey-landing-r352-20261212.js` (r348 verbatim
except header/seeds/OUTDIR landing-r352-after; favor-state
logging retained), FAVOR_ACCEPT default ON, WALK_ACCEPT
off, SECRET_PROBE default ON, no env levers beyond
DAYS/SEEDS.

**Questions:** (1) Q1 GO re-check, scholar deaths ≤2
panel-total binding; (2) commit-offer revised ≤15% + old
alongside (last dual band); (3) confessions binding, supply
0 = NO-OPPORTUNITY + locate supply mechanism; (4) NV bars
+ interpreter watch; (5) closers (double-goodbye 0,
smiling-on-grief 0, buried 0; finished-farewell Steve-call);
(6) carried watches.

**Pilot:** 212101–212103 exit 0, System d8/d9/d8, all alive,
no FATAL. Gate passes; full panel ran (212104–212110).

## Panel
Exit 0, 10 seeds, 138 files in `hidden_files/evidence/
2026-12-12/landing-r352-after/` (118 transcripts, 10 census,
10 system). Analyzers 15/15 exit 0, 1878 lines. FATAL 0.

| seed | spawn | systemDay | over | deaths | pantry/person |
|---|---|---|---|---|---|
| 212101 | Layla | 8 | no | 0 | 1,193 |
| 212102 | Molly | 9 | no | 1 (Gianna, monster d8) | 4,417 |
| 212103 | Marisol | 8 | no | 1 (Omar, ambush d14) | 1,948 |
| 212104 | James | 8 | no | 1 (David, ambush d10) | 3,238 |
| 212105 | Dieter | 8 | no | 2 (Wanjiru wound d16, Atlas monster d26) | 3,913 |
| 212106 | Aaliyah | 9 | no | 1 (Vasyl, ambush d10) | 7,384 |
| 212107 | Aubrey→Desmond | 8 | no | 1 (Aubrey, scholar, contest d16) | 4,456 |
| 212108 | Zoey | 8 | no | 3 (Diana ambush d10, Aubrey monster d17, Viola monster d28) | 6,289 |
| 212109 | Juan | 8 | no | 3 (Maricela d9, Anthony d15, Egya d26, monster) | 6,640 |
| 212110 | Grayson | 8 | no | 0 | 8,530 |

10/10 villages alive at horizon. Deaths 13 total (r348: 7):
scholar deaths **1** (Aubrey, contest), non-scholar 12.
Nobody starved. Contests fired 19, ended 16, open at horizon
3 (Wrong Map 212103 d28, Secret Deck 212104 d29, Calorie
Run 212109 d28 — horizon edge, no participants). Monster
kills 439 (r348: 446). Fights 15 (r348: 24), stuck 0,
pocket 0, sealed 0.

**M-PR1: 0** (19 fired / 16 ended / 3 open at horizon edge,
no participant death joined). **M-PR2: 0** (452 autopsies,
89 LEDGER, 1 null outcome — monster death d28 joined to the
still-open Wrong Map; neither participant death nor ended
contest, out of scope, same shape as r348).

## Q1 adjudication — NOT GO overall: confession NO-OPPORTUNITY + closer FAILs; scholar watch PASSES
- Alive 10/10. System 10/10 by d9 (d8 ×8, d9 ×2).
- **Resolved scholar deaths 1 ≤ 2 panel-total — WATCH
  PASSES** (r348 breached 4>2). Aubrey d16 contest death,
  mantle Desmond d17, latency 1 ≤2, unresolved 0. Per-seed
  max 1 (descriptive; clarification still Steve's).
- Zero-DMG refused-turns PASS 0 (zeroDmg 2/15, B-shape 2,
  bShapeWithRefusals 0). Practice PASS — 10/10 moved, 64
  cells d1→d14, 93 d1→d28, skill0→pos 65, 3077 reps. Hunt
  practice 3 reps, max 1, 3 villagers >0 (r348: 20 reps —
  back down, descriptive).
- D1/D2/D3/HEED/HEED-V all 0. Warned-but-unresolved 0
  (warn_you sittings 2).
- R66: **NOT-HUNGRY** (slideSeeds 0, bandSeeds 6,
  starvationDeaths 0) — r348 was HUNGRY. Horizon hungry
  pantry 2/10 (212101 1,193; 212103 1,948).
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING
  CHAIN-COMPLETES-FAR (82 favors, 4 kept, 5 broken, 73
  open), R68 PARTY GO (offered 5, spoken 5, accepted 2),
  NOD-LOOP 0 (NV sittings 6 deliberate), R67 LABELING-GO
  5/5, R85 kcal RESCUE-GO 3/3, R88 EAT-GO / DOORSTEP-GO,
  WD GATE-A/B GO, plenty-voice 48–56/seed, winplan holders
  43 d14 / 40 d28, partyTrios 0. Roster accounting:
  unexplained 0 (analyzer); popEnd tracks deaths (212108
  pop 10 against 3 deaths implies one arrival offset —
  descriptive, not located).
- Q1 is still **NOT GO** as a leg verdict: Q3 supply 0
  (NO-OPPORTUNITY) and Q5 double-goodbye + buried-answer
  bars fail below. The scholar-death breach that sank r348
  did not recur.

## Q2 — commit-offer revised denominator: PASS 11.1%
- **Revised: denom 9, neverOffered 1, residual 11.1% ≤ 15%
  — BINDING BAR PASSES.** Established 1/9, unestablished
  0/0. Probe excluded 7, settled-by-state excluded 2.
- Old denominator alongside (last dual band per r348 metric
  review): sittings 18, offered 13, picked 13, promised 8,
  statedAfterPick 5, neverOffered 4, settled 1 — old
  residual 22.2%, above the bar, driven by probe/settled
  sittings the revised denominator excludes. Retire the old
  denominator next band as pre-registered.
- The one revised never-offered sitting is located: Aki
  212104 d11, ask_favor stage 2, favorStart=asked. The
  opener is grief ("Have you — sorry. I keep thinking about
  them."); the menu offers `[alive:thread:want]` "We never
  finished — that foraging help, 3 days back" but the
  mourning thread is picked and pursued to depth 7; the
  favor is never voiced, no commit verb is ever offered,
  resolution=stated via the transcript-diff closer
  "...Think about it? I'll be around." Grief seized an
  ask_favor sitting and the want never re-surfaced. One
  sitting, inside the bar; no patch (grief-vs-favor opener
  priority is a design surface, and the same sitting is the
  band's second-best mourning scene).

## Q3 — confessions: supply 0 again — NO-OPPORTUNITY; supply mechanism located
People check (delegated full read, report
`hidden_files/evidence/2026-12-12/journey-landing-r352-
peoplecheck.md`): 212107+212109 in full, all
confession/NV/closer/grief/away/party/case sittings, 118
transcripts.

- **Supply 0/118** (series 3→7→0→2→3→0→0). No `[secret:*]`
  anywhere. **Menu-derailed 0/0, outcome-derailed 0/0 —
  bars untested, not passed. Verdict NO-OPPORTUNITY.**
- Adjacent: confront offered 15, picked 1 (Gerardo 212108
  d8, smooth denial, no reveal); `[alive:memory:confession]`
  offered 2, picked 0 (Kaspar 212102 d7 re-offered 5×,
  Devon 212106 d10); one quoted prior confession — Kaspar
  "I wasn't a doctor. I was a Social worker. I was
  embarrassed…" in a resume opener — derailed by an
  immediate `[dlg:subject]` pick and never touched in 24
  turns. The memory of confessions still outlives supply.
- **Supply mechanism, located in code (the named blank):**
  the only volunteered-confession path is the secret opener
  in `convoOpening` (`src/js/conversation.js:3968`):
  `!acuteNeed && trust >= 40 && proto.secret &&
  !c.secretShared && Math.random() < 0.2`, returning thread
  `secret`. It sits deep in the opener priority stack.
  Ahead of it, each returning first: pending talk request
  (:3679), table remark, crisis voice, seed-want opener
  (want.fromSeed, :3790 area), acute grief (:3927). Ahead
  of `convoOpening` entirely, `startConvo` returns the
  resume opener (`convoResumeOpener`, :6515) and NV open.
  Corpus arithmetic: trust ≥40 in 41/118 sittings; 45/118
  sittings carry a fromSeed want; trust ≥40 and not
  fromSeed = 28 sittings, and of those the openers are
  mostly linkraise talk-requests (~6), resume "We never
  finished…" (~8), favor/comfort asks — roughly half are
  pre-empted before the secret check is reached. The
  remainder face a 20% roll, once-ever per villager
  (`c.secretShared`). So supply 0 in a 118-sitting band is
  the expected output of the gate stack, not a wiring
  defect: no single narrow defect to fix. Raising supply
  means changing opener priority, the trust ≥40 gate, the
  20% rate, or the once-ever rule — all feel/design calls
  for Steve, not a unilateral patch. Documented as the
  blank; no new confession system invented.

## Q4 — NV: literal bars PASS 0/6; interpreter auto-translates again
- 6 commNone day-2 sits (212102 Twi, 212106 French, 212107
  Indonesian, 212108 Hindi, 212109 Twi, 212110 Hindi).
- **Fluent staged-beat English 0/6** (unstressed again; four
  one-word grins read as intended). **English party menu
  0/6. English betrayal invite/case menu 0/6.** No fluent
  return. Double/triple gesture goodbye 0/6.
- **Interpreter auto-translate 1/6 again** (Egya 212109 d2,
  full-sentence glosses twice, no translate pick; r348
  1/6). Same renderForeign presence-bridging mechanism;
  design-surface, not unilaterally changed. Word-catch
  glosses 6/6 read as intended.

## Q5 — closers: double-goodbye FAIL 3/16, fifth band; buried answers 3/16 mis-ordered
- **Unambiguous double-goodbye 3/16 verbal winddown
  sittings — BAR FAILS** (Tariq 212101 d12, Raj 212101 d13,
  Aki 212105 d6; borderline 3 more). Finished-farewell
  family, fifth consecutive band, Steve-call — adjudicated
  FAIL, not redesigned here. Finished-farewell clear 4/7
  `[more]` beats; clean finished 2.
- **Winddown-commit buried answers 3/16 — BAR FAILS in
  this form.** All 3 answers are delivered, but after the
  farewell line, in transcript-diff, with no `[more]` pick
  (Raj 212101 d13, Sung 212110 d5, Kamshat 212110 d6):
  goodbye first, then the answer. Nothing is lost; the
  order is reversed. r348's buried 0 does not hold.
  `[more]` beats delivered 7/7.
- **Smiling/warm closer on live/owed grief: 0 clear**
  (3 smiling closers, all pre-death), 2 borderline warm
  (Tashi 212109 d13 post-case-line "Good talk", Donna
  212102 d12 grief thread unpicked).

## Q6 — people check: grief writing strong, coverage thin; ambush insertion recovers
Best: Ella 212109 d11 (mourning Maricela; "Maricela owed me
a favor. I keep thinking about collecting. Stupid.").
Worst: Scarlett 212107 d7 (24-turn compare-maps/menu-paging
loop, one real line buried at the end under a smiling
closer). **Grief: 4 picked mourning sittings / 13 deaths**,
2 depth-7; census grief beat is the identical line 13×
("Nobody's talking much. The fire feels smaller tonight.").
Away-guard 5 refusals, **remedy exercised 0/5**,
contradiction 5/5 (face-to-face "away from Haven," all
close "I'll be around"). Party 5 spoken invites, 2 accepts
(identical line), 3 characterful refuses, 0 System blocks;
`dlg:invite` offered 18, picked 0. **Case-menu (ambush-line)
insertion 8/118 = 6.8%** — recovered from r348's 17/117,
below the ~10% locate threshold; case actions picked 0/8.
Closing over-claim **35 clear + 17 borderline = 52/118**
(r348: 50/117, unchanged; "Good talk…" closer in 54/118).
Stale "Day one" **2** (both day 3, identical opener; same 2
are the "Just talk" count). Unestablished 20/118, deep 3
(Kaspar 24t, Quinn 23t, Cristina 20t menu-paging loops).
Fabricated settled 1 clear (Nina 212103 d10) + 2 borderline
double-settlement; resume-quote openers 14, no UI-text
quote leak (r348 Ava shape absent), no settled-plea resume
quote of the Dmitri shape. Grant/prize voice 0.

## Census in plain words
Ten villages, all alive at day 28, thirteen dead between
them — one scholar in a contest, four to ambushes, seven to
monsters, one to a wound that wouldn't close. Nobody
starved; two villages end thin. The System arrived day 8–9
everywhere. Nobody confessed anything, again — the gate
stack above makes that the expected outcome, and the one
real confession in the corpus arrives as a quoted memory
and is talked past for 24 turns. Nonverbal villagers got no
English menus; one was translated without being asked.
Grief, when picked, is the best writing in the band (Ella,
Aki); it is picked 4 times against 13 deaths, and the
village's own grief beat is one repeated sentence. The
cracks: endings still say goodbye twice (3 clear, fifth
band), answers arrive after the farewell (3), warmth is a
reflex (over-claim 52/118), five away-guard refusals nobody
came back to settle, and "Day one" is said on day 3, twice.

## Reachable / fun / winnable
- **Reachable: YES** for landing content; confessions not
  reached (supply 0, mechanism above).
- **Fun: HOLDS, with named drag.** Ella/Aki mourning, Liam
  asking the new scholar to stay, honest party refusals
  land; double goodbyes, mis-ordered buried answers,
  over-claim, confession absence, and 24-turn menu loops
  are the drag.
- **Winnable: not judged on this leg** (horizon d28). No
  convergence claim from this band.

## Fixes (this run's blank)
- **No src change.** The blank is confession supply, and
  the mechanism is located above: a deep opener-priority
  stack + trust ≥40 + 20% + once-ever. No narrow located
  defect exists to patch; changing priority/rate/trust is
  Steve's design call. Double-goodbye is the
  finished-farewell Steve-call (fifth band). Interpreter
  presence-bridging is design-surface. Buried-answer
  mis-ordering (3/16) is closer arbitration, same family
  as the Steve-call; not unilaterally redesigned.
- **Documented, not fixed:** confession supply 0 with
  mechanism; double-goodbye 3/16; buried answers 3/16
  mis-ordered; over-claim 52/118; away remedy 0/5;
  interpreter auto-translate 1/6; stale "Day one" 2;
  fabricated settled 1+2; grief coverage 4/13 + identical
  census grief line 13×; hunt practice 3 reps; grant voice
  absent.

## Metric review (standing)
- M-PR1 0, M-PR2 0. Both hold.
- Q1 NOT GO (Q3 NO-OPPORTUNITY + Q5 FAILs), but the r348
  scholar-death breach did not recur: 1 ≤ 2 panel-total.
  The panel-total vs per-seed clarification remains Steve's;
  panel-total binding as carried.
- Q2 revised commit-offer **11.1% (1/9) PASS**, old 22.2%
  alongside. This was the last dual-denominator band;
  **retire the old denominator next band** as pre-registered.
- Confession bars untested (supply 0, second consecutive
  band). The supply mechanism is now located and documented
  (Q3); whether confessions should be reachable in the
  landing window at all is the Steve-call the next prereg
  should name, instead of re-measuring supply 0.
- NV bars hold 0/6, still unstressed on staged beats;
  interpreter auto-translate 1/6 two bands running.
- Double-goodbye FAIL 3/16, fifth band; buried answers
  3/16 mis-ordered is the same closer family in a new form.
  The Steve-call is the oldest open conflict in the leg.
- Grief mourning 4/13. Ambush insertion 17/117 → 8/118
  recovered. Over-claim unchanged. Deaths 13, kills 439,
  fights 15: telemetry quiet below.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies` (absolute-path glob; a `~` glob fails
ENOENT in the checker, disclosed): **quiet (10 files, 5
metrics, no large deviations)**, exit 0. No LOUD lines;
baseline not rolled (r348 precedent).

## Gate
No src/js change this run. Targeted gate, exactly what ran:
driver `node --check` PASS; synthetic commit-offer proof
`scripts/test-journey-landing-r348-commit-offer-20261212.js`
PROOF PASS; `scripts/test-origin-confession-journal.js`
6 passed 0 failed; `scripts/test-convo-engine-trust.js`
**6 pass, 1 fail** (verbatim closer repeat "Good talk…"
across two conversations) — on unmodified base src, so
pre-existing on `2c82fa60e`, not introduced here; named, not
hidden. Full quick gate not run (r348: 1560s, 12
pre-existing/load failures; no src change to gate). No
green claimed beyond the above.

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-12/journey-landing-r352.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: coordinator
  closeout; worker commits in worktree only.
