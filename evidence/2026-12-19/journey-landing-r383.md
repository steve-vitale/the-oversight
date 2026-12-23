# Journey landing r383 — leg 0 LANDING (days 1–14 judged, horizon d28)

Lane A leg 0. Base master `269a33bde`. Prereg +
instruments committed first (`8638be20d`), fix `3f607096f`
[needs-eyes]. Worktree clean at claim. Heartbeat: NEVER
succeeded this run — first attempt and a later 90s retry
both timed out (124) on registry lock contention, and the
setsid 600s heartbeat loop logged nothing; coordinator
please note the run was alive throughout (known sibling
contention, r379 shape but worse). Lock/rotation/merge/
release untouched by worker — coordinator closeout.

Plainly, per Steve Dec 8/9: this landing band does not
show convergence and is not reported as doing so.
Ordinary unshaped villages only; no shaped fixture.

## Prereg summary
`evidence/2026-12-19/journey-landing-r383-prereg.md`.
Seeds **290101–290110** fresh (whole-token grep exit 1,
positive control 280101 found), DAYS=28, competent
verbatim, driver `scripts/journey-landing-r383-20261219.js`
(r379 verbatim except header/seeds/OUTDIR, diff-verified),
FAVOR_ACCEPT default ON, WALK_ACCEPT off, SECRET_PROBE
default ON, all lever flags UNSET (shipped defaults).
Q1–Q6 bars carried verbatim from r379 (Q2 r371
denominator, binding Q6-roster). Blank attacked:
confession outcome-derail via voiceLine state opener.

**Pilot:** 290101–290103 exit 0, System d8/d8/d8, all
alive, FATAL 0. Gate passes; panel 290104–290110 exit 0.

## Panel
10/10 seeds, 146 files in `hidden_files/evidence/
2026-12-19/landing-r383-after/` (126 transcripts, 10
census, 10 system). Analyzers 16/16 exit 0, 1,760 lines
(`landing-r383-analyzers.log`). FATAL 0. Panel played
BEFORE the fix (shipped defaults).

| seed | spawn | systemDay | over | deaths | pantry/person |
|---|---|---|---|---|---|
| 290101 | Kelly | 8 | no | 2 (ambush d9, wound d18) | 2,370 |
| 290102 | Lorenzo | 8 | no | 0 (+Karl fled d23) | 1,261 |
| 290103 | Felix | 8 | no | 0 | 4,464 |
| 290104 | Ethel | 8 | no | 1 (monster d26) | 4,915 |
| 290105 | Minh | 8 | no | 0 | 2,538 |
| 290106 | Milton | 9 | no | 1 (ambush d18) | 8,063 |
| 290107 | Karl | 8 | no | 1 (monster d9) | 3,657 |
| 290108 | Kathleen | 9 | no | 1 (wound d21) | 2,839 |
| 290109 | Eli | 9 | no | 1 (ambush d6) | 4,834 |
| 290110 | Norman | 9 | no | 1 (stranger d18, scholar) | 2,014 |

10/10 villages alive at horizon. Deaths 8 total (r379:
6): scholar **1** (Norman, "a stranger" d18, mantle to
Mo d20, latency 2), non-scholar 7 (3 ambush, 2 monster,
2 wound), **starvation 0**, plus Karl fled 290102 d23
unnamed in narration. Contests fired 14, ended 13, open
1 (siege fired d28 290109, open at horizon, no
participants). Monster kills 324 (r379: 346). Fights 14,
pocket 0, sealed 0, stuckTurns 2.

**M-PR1: 0** (open siege is not terminated; no participant
death joined; deathsMissing 0).
**M-PR2: 0 scoped** (332 autopsies, 53 LEDGER, 2 LEDGER
nulls — both monster deaths d28 under the still-open
siege, scoped out: not participant deaths, contest not
ended).

## Q1 adjudication — NOT GO: zero-DMG refused 2 + Q5 + silent departure; scholar/starvation PASS
- Alive 10/10. System 10/10 by d9 (d8 ×6, d9 ×4).
- **Resolved scholar deaths 1 ≤ 2 panel-total — PASS**
  (Norman d18, mantle latency 2 ≤ 2; series r357 1,
  r361 2, r366 3, r371 1, r375 2, r379 0, r383 1).
- **Starvation deaths 0 — PASS.**
- **Zero-DMG refused-turns 2 — BAR FAILS** (r379 PASS 0):
  290102 d23 Paparazzo, scholar moves 1,0 / 0,0(!moved) /
  0,1(!moved), failedMove=2, allies killed it, scholar
  took 58. Second zero-DMG (290109 d10) stood through by
  choice, refused 0. Refused-all-fights watch 5.
- Practice PASS — 10/10 moved, 53 cells d1→d14, 83
  d1→d28, skill0→pos 64, 2,568 reps. Hunt practice 4
  reps, max 2, 3 villagers >0, H0-ESTABLISHED.
- D1/D2/D3/HEED-V all 0 (HEED legacy 1: 290110 d9).
  Warned-but-unresolved 0 (warn_you sittings 5).
- R66: **NOT-HUNGRY** (starvationDeaths 0, slideSeeds
  0, bandSeeds 5, noSlide 5).
- Other: CONTEST LEDGER GO, OUTING CHAIN-COMPLETES-FAR
  (88 favors, 9 kept, 4 broken, 75 open), R68 PARTY GO
  (offered 3, spoken 3, accepted 1), NOD-LOOP 0,
  plenty-voice 38–56/seed.
- Q1 is **NOT GO**: zero-DMG refused bar flips to FAIL,
  Q5 closers fail, Q6-roster silent fails. Scholar,
  starvation, R66 watches pass.

## Q2 — commit-offer r371 denominator: PASS 0.0%
- **Binding: denom 9, neverOffered 0, residual 0.0%
  ≤ 15% — PASS.** r348 revised also 0/9 (probeExcluded
  5, settledStateExcluded 2); endMootExcluded 0,
  statedNever 0. Old residual 18.8% descriptive. The 2
  stated resolutions are the away refusals below.

## Q3 — confessions: supply 2 — menu PASS, outcome PASS
People check by worker: 290101 + 290110 sittings in
full, all confession/NV/closer/grief/away/party/case/
roster sittings, counts grep-verified against corpus
(126 transcripts).

- **Supply 2/126** (Katarina 290104 d3, promise;
  Diego 290110 d9, comfort). **Menu-derailed 0/2 —
  PASS. Outcome-derailed 0/2 — PASS** (both replies
  clean authored lines, undecorated by luck: neither
  villager carried a betrayed voice state into the
  answer). r379 failed 1/3; this band passes on supply
  that never rolled the derail — the mechanism was
  still live, hence the fix below. Confession callback
  (`alive:thread:secret`) offered, picked 0.

## Q4 — NV: literal bars PASS 0/4; interpreter absent
- 4 commNone sits, all deliberate d2 (Lada, Vasyl,
  Miyu, unnamed 290110), all with turns.
- **Fluent staged-beat English 0/4. English party
  menu 0/4. English betrayal menu 0/4.** NOD-LOOP 0.
  speak_back offered in 2 sits, picked 0, **0 fluent
  quotes** (single-word "Food?"/"Water?" proud-English
  beats only).
- **Interpreter auto-translate: no interpreter present
  in any NV sitting (0/0)** — nothing to measure this
  band; Steve-call stands.

## Q5 — closers: double-goodbye FAIL 6 clear / 15 verbal winddown, twelfth band; buried 6
- **Unambiguous double-goodbye 6/15 verbal winddown
  sittings — BAR FAILS**, borderline 9/15 — every
  verbal winddown still ends with a second ending
  ("This was good." / smiling "Come back anytime." /
  "Same time tomorrow, maybe." / "Right. Well. That's
  the whole goodbye."). Twelfth band. Finished-farewell
  Steve-call; measure only.
- **Winddown-commit buried answers 6 — BAR FAILS**
  (fabricated "Good — that X, settled. Feels better
  said out loud." closers after the ending: news ×3,
  plant lesson, question, foraging help; r379 9/21).
- **Smiling/warm closer on live/owed grief: 0 clear**
  in the 3 mourning sittings (closers were "Sorry. I
  need a minute.", thanks-for-listening, arm squeeze).

## Q6 — people check: FAIL; roster silent bar FAILS
Best: Adaeze 290107 d10 mourning Jalen ("I keep saving
Jalen a seat. Then I remember. Every time, I remember
second.") and Naran 290106 d19 on Ella ("Ella always
took the burnt piece. Said someone had to. I take it
now."). Worst: Ursula 290101 d9 — 28 turns, four
compare_maps loops ("We're even, truly." ×4), winddown
goodbye, then "This was good. They mean it."
**Q6-roster (a) unexplained 0 — PASS; (b) silent 1 —
BAR FAILS:** Karl (accused in the Enda ambush case)
fled 290102 d23; the only narration that day is
unnamed — "They got away. Into the trees. You'll be
looking over your shoulder for a while." A named
villager leaves the roster and the stream never names
him. r379 passed with exiles voiced; the fled path is
the unvoiced one.
**Grief: mourned on screen 3/8 deaths** (mourning menu
offered+picked in exactly 3 sittings — Ella, Jalen,
Jovan named and specific; supply still binds, quality
when supplied is the best writing on the panel).
Away-guard 2 refusals (Marcus 290102 d8, Ethan 290103
d11), **remedy 0/2**, refusal still contradicts its
scene (NPC in a haven conversation saying they're away
from Haven, then naming the beast at the haven fire).
Party invites offered/picked 3, 1 accept (Nikos), 2
characterful refusals (Devon, Diego); `dlg:invite`
offered in 13 sittings, picked 0. **Case framing
insertion 7/126, case picks 0** (r379: 16/127, 1 pick —
insertion halved, picks now zero). Betrayal walk
offers declined 27/27. Warm-closer presence 74/126
sittings (over-claim proxy; clearest after deflections,
e.g. Francesca d7 "Thanks for listening" after a
deflected question and two menu pages). Stale "Day
one" **1** (Lucas 290109 d3 opener). Grant voice absent
in transcripts; System gift voice 10/10.

**People verdict: FAIL.** Confessions clean, NV clean,
mourning specific and moving when supplied, party
refusals characterful — and endings still lie:
double-goodbye twelfth band, buried settled 6, Karl
fled unnamed, away remedy 0/2 contradicting its scene,
case framing 7 sittings for 0 picks, warmth as reflex.

## Census in plain words
Ten villages, all alive at day 28, eight dead between
them — three ambushed, two to monsters, two of wounds
that wouldn't close, and one scholar killed by a
stranger on day 18, succeeded by Mo two days later —
nobody starved, and one accused man, Karl, fled into
the trees on day 23 without the narration ever naming
him. The System arrived day 8–9 everywhere. Two people
confessed something; both were answered cleanly. Three
of the eight dead were mourned by name, specifically
and well. Nonverbal villagers got no English menus and
no fluent quotes, and no interpreter showed up to
translate unasked. Five villages sit in the hungry
band, none slides. Leaders by trust end at 90–98. The
cracks are in the talking and one fight: goodbye twice
(6 clear, twelfth band), settled claims after endings
(6), a scholar whose moves failed twice while allies
killed the Paparazzo around him, grief supplied for 3
of 8 dead, and a case nobody will investigate framed
into 7 conversations.

## Reachable / fun / winnable
- **Reachable: YES** for landing content incl.
  confessions, NV surfaces, mourning, party invites,
  case framing (walked, unpicked).
- **Fun: HOLDS, with named drag.** Adaeze/Naran
  mourning, Diego's swim confession, party refusals
  with character; double goodbyes, buried settled,
  unnamed flight, away loop, case framing, compare_maps
  loop are the drag. Zero-DMG refused flips back to
  FAIL this band.
- **Winnable: not judged on this leg** (horizon d28).
  No convergence claim from this band.

## Fixes (this run's blank)
- **Confession outcome-derail root-caused and fixed
  [needs-eyes]** (`3f607096f`): the secret handler
  wrapped the authored reply in `voiceLine`, whose
  merged voice-state openers include betrayed "Why do
  you ask? " / "What's this about? "
  (characterGen voice.states.betrayed; voiceMods adds
  'betrayed' on a recent broken promise/rumor/stealing
  memory). Greta's r379 derail was that opener stacked
  on the comfort variant. Fix: secret replies
  (promise/comfort/offer incl. literacy/silence/
  deflect) speak plain — authored line verbatim, same
  shape as voiceLine's existing ask_favor guard.
  Proof `scripts/test-landing-r383-secret-plain-
  20261219.js`: betrayed-state villager, decoration
  RNG forced on — RED 5/6 pre-fix (every kind
  decorated: "I, uh — …", "Listen — …", "Fine — …"),
  GREEN 6/6 post-fix, control proves ordinary
  voiceLine still decorates. Same-seed fixcheck
  (290104+290110 replay post-fix,
  `landing-r383-fixcheck/`): 5 confessions fired
  (RNG divergence after the removed decoration draws),
  all 5 replies exact authored pool lines, villages
  alive, System d8/d9 unchanged.
- **Documented, not fixed:** zero-DMG refused 2
  (290102 d23 failedMove ×2 — combat movement, not
  this run's blank; no toughness/gear tuning);
  Karl fled unnamed (silent bar FAIL — fled-path
  narration naming is a clean future blank);
  double-goodbye 6/15 + borderline 9; buried settled
  6; away remedy 0/2; grief mourned 3/8; case framing
  7/0 picks; stale "Day one" 1; interpreter absent.

## Metric review (standing)
- M-PR1 0, M-PR2 0 scoped. Both hold (open siege at
  horizon correctly scoped out of both).
- Q1 NOT GO on zero-DMG refused (flips back to FAIL,
  2) + Q5 + silent departure. Scholar deaths 1 ≤ 2
  PASS, starvation 0 PASS, R66 NOT-HUNGRY.
- Q2 binding **0.0% (0/9) PASS**, r348 identical.
- Confession bars PASS 0/2 — but supply never rolled
  the derail state; the fix removes the mechanism, so
  future outcome PASSes are structural, not luck.
  Supply rate Steve-call stands.
- NV bars hold 0/4, speak_back leak 0; interpreter
  0/0 absent this band.
- Double-goodbye FAIL 6/15 twelfth band, buried 6 —
  finished-farewell remains a Steve-call blocker
  between landing and GO.
- **Q6-roster (a) PASS, (b) FAILS on the fled path**
  (Karl unnamed) — keep both bars binding; the fled
  narration line exists but does not name the departed.
- Away remedy 0/2, grief mourned 3/8, case framing
  7/picks 0. Deaths 8, kills 324, fights 14:
  telemetry quiet below. No metric change proposed.

## Telemetry
`telemetry-check.js --baseline landing-split.json
--metrics systemDay,villagerDeaths,monsterKills,
folTelemetry.fires,starvAutopsies` (absolute-path glob):
**quiet (10 files, 5 metrics, no large deviations)**,
exit 0. No LOUD lines; baseline not rolled (precedent).

## Gate
Exactly what ran: r383 proof RED 5/6 → GREEN 6/6;
`scripts/test-origin-confession-journal.js` 6/6;
`scripts/test-landing-r319-secret-menu-20261205.js`
PASS all; `scripts/test-voice-question-decoration-
20261108.js` PASS; driver + conversation.js
`node --check` PASS. Pre-existing, verified on
unmodified base src: `scripts/test-convo-engine-
trust.js` 6 pass 1 fail (verbatim closer) — identical
base and post-fix; `scripts/test-journey-deepening-
r125-secret-variety-20261110.js` harness error
(second staged secret opener does not fire) —
identical on base, which is why the r383 proof stages
one secret sitting per fresh run. `node scripts/
check.js --quick` timed out at 300s under load
(~93/344 scripts, 3 F shown, identities not captured)
— NOT claimed green; targeted gate above is the gate.
Jest not run (no package.json/jest; node proofs).
Safe-commit index clobber struck after both commits
(staged-deleted/MM) — repaired via ls-tree -r |
update-index --add --index-info pipe, completed-empty
`git status` + empty `git diff HEAD` verified each time.

## Closeout record
- Run note: evidence/2026-12-19/journey-landing-r383.md.
- Telemetry quiet, baseline NOT rolled.
- Commits: prereg+instruments `8638be20d`, fix
  `3f607096f` [needs-eyes], evidence note (this commit).
- Merge / rotation / release / lock: coordinator
  closeout. Heartbeat never succeeded (registry lock
  contention, 60s + 90s timeouts + silent loop) —
  coordinator please note run was alive; do not read
  the stale heartbeat as death.
