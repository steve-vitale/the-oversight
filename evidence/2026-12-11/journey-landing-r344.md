# Journey landing r344 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `oversight-playtest-loop-20261211T2243Z`, scheduled Fri
2026-12-11 16:45 CST. Lane A leg 0. Base master `6e1eb19c1`.
Coordinator: claimed lock, main tree clean, disk 47%, pull
ff-only up to date, worktree `~/workspace/worktrees/
journey-landing` registered, heartbeat loop running
(registry lock jammed by a sibling register; heartbeat
retries every 8 min). Rotation read `0`; coordinator writes
`0→1` at closeout. Prereg + driver + analyzers committed
first (`396c08990`).

Plainly, per Steve Dec 8/9: this landing band does not show
convergence and is not reported as doing so. Ordinary
villages stalling short of national is a later-leg picture;
landing is judged here on its own frozen bars.

## Pre-flight / incidents
Safe-commit index clobber on the prereg commit (3 files
staged-deleted + untracked) — repaired via `git ls-tree -r
HEAD -- <paths> | git update-index --add --index-info`,
verified clean (completed status + diff HEAD empty). No
other infra incident in the worker run. Gate took 1255s
under load (r338: 778s).

## Prereg summary
`evidence/2026-12-11/journey-landing-r344-prereg.md`. Seeds
**189101–189110** (coordinator-verified fresh: zero hits in
evidence/*/*prereg*.md), DAYS=28, competent verbatim, driver
`scripts/journey-landing-r344-20261211.js` (r338 verbatim
except header/seeds/OUTDIR landing-r344-after,
diff-verified), FAVOR_ACCEPT default ON, WALK_ACCEPT off,
SECRET_PROBE default ON, no env levers.

**Questions:** (1) Q1 GO re-check fresh band; (2) confession
outcome binding carried (outcome-derailed 0, menu-derailed
0; supply 0 = NO-OPPORTUNITY; series 3→7→0→2 named); (3) NV
fluent 0, party-menu 0, betrayal-case English 0 with
thread/interpreter/invite-vs-case classification; (4)
closers (double-goodbye 0, smiling-on-grief 0;
finished-farewell descriptive, Steve-call); (5) carried
watches incl. commit-offer residual ≤15% binding with the
r338 adoption: residual split by established/unestablished
as the named question, mechanism located in the
never-offered sittings before any patch.

**Pilot:** 189101–189103 exit 0, System d9/d8/d9, all alive.
Gate passes; full panel ran (189104–189110).

## Panel
Exit 0, 10 seeds, 139 files in `hidden_files/evidence/
2026-12-11/landing-r344-after/` (119 transcripts). Analyzers
15/15 exit 0, 1866 lines.

| seed | spawn | systemDay | over | villager deaths | pantry/person (horizon) |
|---|---|---|---|---|---|
| 189101 | Dorothy | 9 | no | 1 (monster) | 6,901 |
| 189102 | Kofi | 8 | no | 0 | 2,928 |
| 189103 | Kwame | 9 | no | 0 | 7,239 |
| 189104 | Brunhilde | 8 | no | 2 (ambush, monster) | 1,038 |
| 189105 | Anthony | 8 | no | 1 (monster, d28) | 1,533 |
| 189106 | Everett | 9 | no | 0 | 2,624 |
| 189107 | Jae | 8 | no | 0 | 7,603 |
| 189108 | Renee | 8 | no | 1 (ambush) | 4,889 |
| 189109 | Felipe | 9 | no | 3 (monster, wound ×2) | 5,067 |
| 189110 | Henry | 8 | no | 1 (combat) | 6,263 |

10/10 villages alive at horizon. Villager deaths 9 total
(r338: 4): monster 4, ambush 2, wound-that-wouldn't-close 2
(Rosa 189109 d25, gen_ypvi3vf d26), combat 1 (Wanjiru 189110
d16). Scholar deaths 0. Contests fired 13, ended 12, open at
horizon 1 (Sweet Tooth, 189106, fired d28 — horizon edge, no
participants). Monster kills 436 (r338: 292). Fights 23
(r338: 14), stuck 0, pocket 0, sealed 0.

**M-PR1: 0** (13 fired / 12 ended / 1 open at horizon edge,
no participant death joined). **M-PR2: 0** (445 autopsies,
54 LEDGER, 2 null outcomes — both monster deaths d28 joined
to the still-open Sweet Tooth contest; neither participant
deaths nor an ended contest, so out of M-PR2 scope).

## Q1 adjudication — NOT GO: commit-offer residual breaches again
- M1 alive: 10/10. M2 System: 10/10 by d9 (6×d8, 4×d9).
  M3 fights: 23, stuck 0.
- Zero-DMG refused-turns: PASS, 0 (zeroDmg 10/23, B-shape 5,
  bShapeWithRefusals 0).
- Practice: PASS — 10/10 moved, 47 cells d1→d14, 84
  d1→d28, skill0→pos 68, 2654 reps. Hunt practice 2 reps,
  max 1, 2 villagers >0 (same as r338, descriptive).
- D1/D2/D3/HEED/HEED-V: all 0. Warned-but-unresolved 0
  (warn_you sittings 4).
- **Commit-offer residual: as first measured, sittings 24,
  offered 19, picked 19, promised 10, statedAfterPick 9,
  neverOffered 5, settled 0 — 5/24 = 20.8% > 15% binding,
  BAR FAILS.** Mechanism hunt (the preregged named question)
  found an instrument defect inside that number (below);
  with the analyzer repaired, neverOffered 4, settled 1,
  residual **4/24 = 16.7% — still > 15%, bar still fails**.
  Per §14 the miss is reported as a miss either way; Q1 is
  not GO this band even though every other binding metric
  passes.
  - **Split (named question):** by resolution, established
    sittings (promised/stated) 20, never-offered 1 = **5.0%**;
    unestablished sittings 4, never-offered 3 (the fourth is
    the settled Xavier sitting) = **75%**. The residual lives
    almost entirely in unestablished sittings, not in the
    offer surface for live asks: every sitting with a live
    committable ask offered and picked commit (19/19).
  - **The four never-offered sittings, mechanism each:**
    Finn 189101 d5 and Bill 189106 d7 are R53 topic-probe
    sittings — the driver deliberately pages topic menus and
    never engages the want (stage 0 throughout; the
    alive:want door was offered and the probe paged past
    it). Sari 189109 d9 is R53+R55 probe, 20 turns, want
    never surfaced. Marcus 189110 d14 is a settled favor
    (kept d6) at stage 2 — menuOptions honestly offers no
    commit for a closed favor, and no settled line was
    spoken because dlg:help was never in the menu to press,
    so the analyzer's spoken-line settled exclusion could
    not see it. None of the four is a live ask denied a
    commit verb.
  - **Instrument defect found and fixed:** Xavier 189103 d11
    pressed dlg:help and got the r247 named settled line
    ("It's already handled — the food I needed. Thank you
    for asking."), which the r107 analyzer's SETTLED_LINES
    (written before r247 naming) did not recognize — counted
    never-offered. One-line analyzer repair (add the named
    variant prefix); proof on this corpus neverOffered
    5→4 / settled 0→1, and on the r338 corpus neverOffered
    4→2 / settled 1→3 — **r338's 16.0% breach was itself
    two-thirds this instrument defect** (corrected r338
    residual 2/25 = 8.0%). Past verdicts stand as frozen;
    the series is not re-scored, but the instrument bias is
    now named. Corrected last-two series: 8.0% → 16.7%.
- R66: **NOT-HUNGRY** — slideSeeds 0, bandSeeds 4,
  starvationDeaths 0. Horizon hungry **2/10** (189104 1,038,
  189105 1,533), down from 4/10 the last two bands. Nobody
  starved.
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING
  CHAIN-COMPLETES-FAR (62 favors, 11 kept, 13 broken, 38
  open), R68 PARTY GO (offered 5, spoken 5, accepted 3),
  NOD-LOOP 0 (NV sittings 6 deliberate), R67 LABELING-GO
  3/3, R85 kcal RESCUE-GO 5/5, R88 EAT-GO / DOORSTEP-GO
  (triggered 1), WD GATE-A/B GO, plenty-voice 27–56/seed,
  winplan holders 35 d14 / 32 d28, partyTrios 0.

## Q2 — confessions: supply 3, both bars hold
People check (delegated full read, report
`hidden_files/evidence/2026-12-11/journey-landing-r344-
peoplecheck.md`): 189104+189108 in full, all confession/NV/
closer/grief/away/party sittings, 119 transcripts.

- **Supply 3/119** (Leo 189104 d11, Sreyashi 189107 d7,
  Tariq 189108 d21). Supply series 3 → 7 → 0 → 2 → 3: not
  NO-OPPORTUNITY.
- **Menu-derailed 0/3, outcome-derailed 0/3 — binding bars
  PASS.** All opened on the secret menu; SECRET_PROBE picked
  promise/comfort/offer once each, before any leave/naming
  overwrite.
- Scene judgment 2/3 read (Leo, Tariq: answer → two
  on-secret follow-ups; Tariq's plants a debt). The answer
  template is no longer identical wording but one semantic
  shape ("being known is the relief") regardless of pick.
  **Post-answer burial 1/3:** Sreyashi answered correctly,
  then compare_maps ×2 and a deferred pocketed want — the
  r338 Sanne harm repeated. Confront-reveals with no answer
  menu: 0 (r338: 2).

## Q3 — NV: literal bars hold 0/6; the invite exposure happened elsewhere
- 6 commNone day-2 sits (189101 Japanese, 189102 Swahili,
  189104 Hindi, 189106 Japanese, 189108 Portuguese, 189110
  Hindi), no interpreter in any.
- **Fluent staged-beat English: 0/6** — tellbeast/namebeast
  staged in a commNone sitting 0/6, bar unstressed again.
- **English party menu: 0/6. English betrayal-case/invite
  menu inside commNone sittings: 0/6.**
- **But the preregged exposure occurred outside the commNone
  denominator:** Ines 189108, commNone Portuguese on d2,
  returns d12 with commNone=false, no interpreter, fluent
  idiomatic English throughout, opening menu carrying the
  pre-gate English betrayal invite pair ("All right. Let's
  go." / "Not this time.", decline picked) plus English
  dlg:invite and an English invite_party refusal.
  Classification: **invite, not case** (no case menu).
  Mechanism, checked: the scholar's Portuguese exposure had
  crossed the "shape of sentences" threshold by then
  (system file), so commLevel legitimately left 'none' —
  this is not a flag leak. The sense gap is narrower and
  real: partial exposure ("catching whole phrases") renders
  as full idiomatic fluency with no learning beat in the
  sitting. Descriptive; no gate patch fits it.
- Double-gesture goodbye 6/6, triple 0. Auto-translate
  without a translate pick 0/6.

## Q4 — closers: double-goodbye bar FAILS 1, third band
- **Unambiguous double-goodbye: 1/17 winddown sittings —
  BAR FAILS** (Meera 189110 d6: "And... scene. Good talk." →
  answer → "This was good."). Same finished-farewell family
  as r334/r338; third consecutive band. This run does not
  overturn the parting call — adjudicated FAIL, conflict
  stays with the Steve-call.
- **Smiling/warm closer on live/owed grief: 0 clear, 1
  borderline** (Xavier 189103 d11, depth-8 missing-family
  longing; bar holds). Smiling closers total 3.
  Winddown-commit buried answers 0.
- Finished-farewell descriptive: 7 clear/17 (+7 borderline);
  two-beat verbal 17/17 followed by a closer, non-functional
  10/17 (59%, was 81% r338 — improving, still the norm).

## Q5 — people check: grief speaks, ambush collapses, away remedy cold
Best: Fiona 189104 d7 (seek_comfort honored, Maya mourned
by name and by taking her share of the work, depth 7).
Worst: Ines 189108 d12 (fluent return, above); runner-up
Sreyashi's buried confession. **Grief/mourning: 5 sittings /
9 deaths** — silence broken after three bands (2 deep:
Fiona, Ethan 189104 d8; 3 one-line-then-subject-change);
template pool visibly two lines. Away-guard 9/22 commit
picks (9/19 ask_favor), nine people once each, no repeat
loop, **remedy exercised 0/9** (r338: 1/8), "…Think about
it?" contradiction 9/9. Party 5 spoken invites, 3 accepts
(distinct voices), 2 refuses, 0 System blocks; dlg:invite
offered 11, never picked. Stage-0 staged seizure 5/14 clear
(+2 borderline), betrayal-case seizure 0 (bar holds; case
vote menu exposed on Xavier's family scene, never seized).
"Just talk" 4, **stale "Day one" 1** (189105 d3, was 3).
Unestablished 20/119 (deep ≥7: 1), closing over-claim
45/119. **Ambush-line insertion 4/119** (was 18/129 — sharp
improvement). Origin parrot 0, acknowledgment 2/2. Grant/
prize voice 0 in transcripts (full grant in system
narration 189110).

## Census in plain words
Ten villages, all alive at day 28, nine dead between them —
four to monsters, two to ambushes, two to wounds that
wouldn't close, one in combat; no scholar died. Nobody
starved and only two villages end thin, the best pantry
picture in three bands. The System arrived by day 9
everywhere. Three people confessed something and all three
were answered; two read as finished scenes, one got buried
after the answer. Nonverbal villagers got no English menus,
and the one who came back speaking English had honestly
been learned toward — just rendered far more fluent than
"catching whole phrases" earns. Grief finally speaks out
loud, five times. The cracks: the commit-offer residual
breached its binding bar again (16.7% repaired, 20.8% as
first measured) though the mechanism hunt shows it measures
probe sittings and a settled favor, not denied live asks;
one literal double goodbye for the third band running; and
nine away-guard refusals nobody ever came back to settle.

## Reachable / fun / winnable
- **Reachable: YES** for landing content, confessions and
  mourning included in the wild.
- **Fun: HOLDS, with named drag.** Fiona's mourning and
  Leo/Tariq's confessions land; second goodbyes (10/17
  non-functional), Sreyashi's burial, and Ines's unearned
  fluency are the drag. Ambush interruptions collapsed
  18→4.
- **Winnable: not judged on this leg** (horizon d28). No
  convergence claim from this band.

## Fixes (this run's blank)
- **Instrument fix (tooling, not src):**
  `scripts/analyze-landing-r107-commit-offer.js` settled-line
  list gains the r247 named variant ("It's already handled
  — "). Proof red→green on two corpora: r344 neverOffered
  5→4, r338 neverOffered 4→2. No env kill-switch (analyzer,
  not game surface); no [needs-eyes].
- **No src change.** The commit-offer breach's mechanism is
  located and it is not a menu defect: probe sittings that
  never engage the want (3) and a settled favor with nothing
  committable (1); live asks offered commit 19/19. Patching
  the offer surface against that would be the unproven lever
  the prereg forbids. The double-goodbye hit is the
  finished-farewell Steve-call shape; not overturned here.
  Ines's fluency is a rendering-of-partial-language sense
  gap with no located narrow gate.
- **Documented, not fixed:** commit-offer residual 16.7%
  binding breach (mechanism above; metric revision proposed
  below); confession answer-template single shape + burial
  1/3; double-goodbye 1 (Steve-call, third band); NV fluent
  bar still unstressed (no staged beast beat in commNone);
  partial-language fluency rendering; away remedy 0/9;
  grant voice absent from transcripts.

## Metric review (standing)
- M-PR1 0, M-PR2 0. Both hold.
- Q1 NOT GO on one binding metric: commit-offer residual
  16.7% > 15% (20.8% as first measured). The split answers
  the r338 question: established 5.0%, unestablished 75%.
  The residual as defined counts deliberate probe sittings
  and silent settled favors — sitting design, not offer
  failure. **Proposed revision for the next landing prereg**
  (not applied retroactively): denominator = ask_favor
  sittings excluding R53/R55 probe sittings and
  settled-favor sittings read from favor state (not spoken
  lines); ≤15% bar unchanged. Under that denominator this
  band would read 0/19 — which is why the revision must be
  frozen before the next corpus, not adopted from this one.
- Instrument bias named: r338's breach was two-thirds the
  unrecognized r247 settled line (corrected 8.0%). Earlier
  bands in the series may carry the same bias; not
  re-scored.
- Confession bars PASS with supply (3/3 answered, derails
  0). SECRET_PROBE stays default ON. Burial 1/3 and the
  single-shape answer template are the scene-quality watch.
- NV bars hold 0/6; the betrayal invite exposure finally
  occurred (Ines) but outside commNone, via legitimate
  language learning rendered too fluent. Bar stays; a
  commNone-exposed invite is still owed, and partial-
  language rendering is a new descriptive watch.
- Double-goodbye FAIL 1, finished-farewell family, third
  consecutive band. The Steve-call is now the oldest open
  conflict in the leg; bars keep failing until it is made.
- Grief silence broken (5/9). Ambush insertion 18→4. Thin
  pantry 2/10. Away remedy 0/9. Deaths 9 vs 4, kills 436 vs
  292, fights 23 vs 14: bloodier band, telemetry quiet
  below.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`: **quiet (10 files, 5 metrics, no large
deviations)**, exit 0. No LOUD lines; baseline not rolled.
(First invocation passed a literal `~` in the glob and
ENOENT'd; rerun with $HOME expanded — instrument invocation
error, not a deviation.)

## Gate
`node scripts/check.js --quick
--cacheDirectory=/tmp/jest-cache-playtest-r344` (worktree,
base `6e1eb19c1` + prereg commit; no src/js change this
run): **334 passed, 10 failed in 1255s** (GATE_EXIT 1).
Log: `hidden_files/evidence/2026-12-11/journey-landing-r344-
gate.log`. The 10 = r338's standing 9 (2 load-class 120s
timeouts living-garden + one-person-army;
measurement-proof-update, measurement-workflow,
phone-frame-proof, repay-broken-live-need,
deathcleanup-instrument; capable-bot table-seat asserts;
test-feast-ritual-proof) plus one new since r338:
test-measurement-cache-flags ("both actual CLI
configurations complete valid neutral panels"). This run
changed no src/js, so the new failure is pre-existing on
the base (bondvoice2 commits landed since r338's base) or
load-class; not introduced here. **No conversation test
failed.**

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-11/journey-landing-r344.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING —
  coordinator]
