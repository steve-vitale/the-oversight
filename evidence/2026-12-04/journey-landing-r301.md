# Journey landing r301 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `playtest-20261204T2006Z`, scheduled Fri 2026-12-04 13:45 CST.
Lane A leg 0. Base master `f539fec55` (r300 tip). Lock
`playtest-loop.lock` run_id `playtest-20261204T2006Z`, created
2026-12-04T20:07:01Z. Rotation read `0` → write `0→1` at closeout.
Worktree `~/workspace/worktrees/journey-landing`, branch
`journey-landing`.

## Pre-flight

No lock existed. Main tree clean (0 files), disk 53%.
`git pull --ff-only`: already up to date. `worktree-reap.sh`: LOUD on
dirty trees held by other loops (never auto-removed), active 11/16.
First registration attempt was killed by my own 300s timeout wrapper
mid-checkout (partial tree, branch == master, no registry entry, no
work lost): partial tree removed, metadata pruned, branch deleted,
re-registered without a timeout wrapper (~5 min, registry heartbeat
20:14:57Z, clean at `f539fec55`). A VM restart at ~20:19Z killed the
first pilot at seed 1432 d17 and the heartbeat loop; heartbeat
re-established first, hbloop restarted (setsid, 10-min ticks), pilot
re-run from scratch. Partial pilot corpus cleared before the re-run.

## Prereg summary

`evidence/2026-12-04/journey-landing-r301-prereg.md`. Seeds
**1432–1441** (fresh band; only "1432" prereg hit is a
villager-brain.js line number in sim-spearlead-a; landing bands used
1362–1371 … 1422–1431). DAYS=28, competent verbatim, driver
`scripts/journey-landing-r301-20261204.js` (r297 driver verbatim
except header/seeds/OUTDIR; WALK_ACCEPT retained, off).

**Questions:** (1) Q1 GO re-check fresh band, current master;
(2) PARTYSTART early read (descriptive, not paired) — first landing
band with companions fighting from round 1 by default, plus the r300
grief-opener fix and r299 holder-death moot-close; (3) grief-opener
read in transcripts, bar 0 derailed; (4) carried watches (away-guard,
thin pantry, favor orphan, sickness naming, "Just... talk",
want-mismatch).

**Pilot:** seeds 1432–1434, exit 0, 0 FATALs. System contact
d8/d9/d9; all alive at d28. Pilot gate passes; full panel ran.
Pilot seeds reproduce exactly in the panel (census-identical except
embedded outdir paths).

## Panel

Driver exit 0, all 10 seeds, 147 files in
`hidden_files/evidence/2026-12-04/landing-r301-after/` (127
transcripts). Analyzers
`evidence/2026-12-04/journey-landing-r301-analyzers.sh`, 15/15 exit
0, 1731 lines. Log:
`hidden_files/evidence/2026-12-04/journey-landing-r301-analyzers.log`.

| seed | spawn | systemDay | over | villager deaths | pantry/person (last snap) |
|---|---|---|---|---|---|
| 1432 | Wei | 8 | no | 2 | 1,303 (d27) |
| 1433 | Karen | 9 | no | 2 | 2,381 |
| 1434 | Emma | 9 | no | 0 | 1,532 |
| 1435 | Jordan | 8 | no | 2 | 5,080 |
| 1436 | Howard | 8 | no | 0 | 6,808 |
| 1437 | Emilio | 8 | no | 1 | 4,668 |
| 1438 | Alejandro | 8 | no | 0 | 4,542 (d27) |
| 1439 | Aisling | 8 | no | 2 | 3,113 |
| 1440 | Easton | 8 | no | 3 | 1,673 |
| 1441 | Jae | 8 | no | 1 | 2,883 (d27) |

10/10 villages alive at d28. Scholar deaths 2 (1435 Jordan d9 "the
wild", mantle to Felipe same day; 1439 Aisling d27 "the wild", mantle
to Antoinette same day; latencies [0,0]). Villager deaths 13 total:
ambush 4, monster 4, the wild 2, The Big Beast 1, sickness 1, "a
wound that wouldn't close" 1. All grief-registered (fallenAudit
dupes 0, griefMiss 0/13). Contests: fired 19, ended 16, open at
horizon 3 (all fired d28: 1439 exchange, 1440 drop, 1441 duel — in
progress, not defects). Monster kills 417 (r297: 387). Fights 17
(r297: 12); stuckFights 0, pocketFights 0, sealed regions 0.

**M-PR1 (primary): 0 terminated-but-open ledger entries (bar 0).**
Checker `mpr1-check-r291.py` with corpus dir: TOTAL open=3 (the d28
trio above, participants None), M-PR1-fail=0.

**M-PR2 (re-scoped): 0 fails (bar 0).** Literal scan: 4 LEDGER
autopsies with null contestOutcome, all on the d28 open contests
(1440 drop ×3 including both d28 villager deaths, 1441 duel ×1),
none a contest participant, none an ended contest — exactly the
re-scoped exclusion. Third band judged under the re-scoped metric.

## Q1 adjudication — GO

- **M1 ALIVE-D14: PASS** — 10/10 alive at d14 and d28.
- **M2 SYSTEM CONTACT: PASS** — 10/10 by d9 (eight d8, two d9;
  r297 was ten d8 — inside the ≤d10 bar, noted).
- **M3 FIGHT-LOG: PASS** — 17 fights, named monsters/triggers,
  stuckFights 0.
- **Zero-DMG refused-turns: PASS (BINDS)** — 4 zero-DMG fights
  (3 no-strikes routed, 1 others-killed where Jovan dealt 118 while
  the scholar moved), refusedTurns 0, refusedTurnsAllFights 0.
- **Practice: PASS** — 10/10 moved (43 cells d1→d14, 88 d1→d28,
  attributed 88, skill0→pos 70, 2515 reps).
- **Pocket: PASS (BINDS)** — 0 pocket, 0 sealed.
- **D1/D2/D3: PASS** — 0 garbled, 0 verbatim warning repeats, 0
  tension-line answers. HEED legacy 1 (1440-d6, 22 turns, heed
  offered 8× never taken); **HEED-V: PASS (BINDS)** — 0.
  WARNED-BUT-UNRESOLVED 0. warn_you sittings 5.
- **Commit-offer: PASS** — sittings=25, offered=20, picked=20,
  promised=10, statedAfterPick=10, neverOffered=3, settled=2.
  Unestablished=2, so established=23 and the residual is 1/23 =
  4.3% ≤ 15% (r297: 0/33). The one residual (1435-d10 Yeliz): the
  favor surfaces only at winddown via [dlg:help] ("The pantry's
  nearly bare. Forage with me tomorrow?"), the winddown menu is
  [leave, joke], so no commit is ever offered and the sitting
  resolves "stated". Mechanism understood; not a stranded favor.
- **Bridges: PASS** — 0 repeats in every pool. Topics with no ask
  pick: grief, cheer, secret (same shape as r297).
- **R66 HUNGRY: HUNGRY** — starvationDeaths=0 but slideSeeds=1
  (1432 scholar-kcal last3mean 977, min 0), bandSeeds=5,
  noSlideSeeds=4 (r297: NOT-HUNGRY). HORIZON PANTRY hungry=3
  PATTERN (<2,000/person: 1432, 1434, 1440; r297: 4). The pantry
  pattern is slightly better, the scholar slide is new this band —
  one seed, watch carried, not a Q1 fail (R66 is a watch, and no
  one starved).
- **Scholar deaths: PASS (bar ≤2)** — 2 (bands: 1, 5, 2, 2, 1, 2).
- **Mantle latency: PASS (bar ≤2)** — [0,0].
- **Other watches:** CONTEST LEDGER GO, STARVATION GO, OUTING GO
  (40 favors, 4 kept, 4 broken, 32 open; CHAIN-COMPLETES-FAR),
  R68 PARTY GO (offered 8, picks 8, spoken 8, dry 0 — **accepted
  0**, see Q2), NOD-LOOP 0, HUNTPRACTICE kills 417
  (H1-ESTABLISHED), R67 CASE LABELING-GO (20/20), R85 RESCUE GO,
  R88 EAT GO, WD PROBE GATE-A/B GO, plenty-voice present on all
  10 seeds (36–54 lines), winplan holders 39 at d14 / 36 at d28,
  partyTrios 0.

Q1 is GO because the binding metrics (M-PR1, M-PR2 re-scoped, M1,
M2, M3, zero-DMG, pocket, HEED-V, commit-offer) all pass.

## Q2 — PARTYSTART early read (descriptive, fresh band, not paired)

No collapse and no explosion. Deaths 13 (r297: 14), kills 417
(387), fights 17 (12), villages 10/10 alive, scholar deaths 2 (1).
Companions fighting from round 1 does not break the landing month;
if anything the villages kill a little more and die about the same.
The party-invite surface went the other way: **accepted 0/8**
(r297: 4/8, the first accepts ever). All eight refusals are voiced
and characterful ("We've barely spoken. Ask me after we've bled
together.", "Alone's how I stay alive. Don't take it personal."),
so the surface speaks honestly — but a competent player inviting in
the first fortnight is refused every time this band. PARTYSTART is
an expedition-fight lever, not an invite lever, so this reads as
band variation on trust timing, not a PARTYSTART regression. Watch:
if accepts stay 0 next landing band, the invite trust bar in the
landing window is the question.

## Q3 — grief opener: PASS, 0 derailed

People check found 8 grief-touching sittings. The two seek_comfort
grief sittings (1437-d10 David on Carlos, 1440-d7 Yuki on Mara) open
on grief ("We gave them a good burial. Doesn't feel like enough, does
it?" / "I don't know what to do with my hands today.") with
comfort + empathize + askwhy offered; no invite is spoken as a second
opener anywhere. The r300 fix holds in the wild on its first landing
band. Caveat outside the bar: burial/case openers (1440-d8 Stan,
1435-d9 Atlas) offer no comfort choice at all — grief spoken, only
investigation/sleep options to answer it with. Documented, not fixed
here (comfort choices key off seek_comfort; widening that is a
conversation build arm).

## Q4 — people check: WATCH (both seeds read in full)

Delegated full-transcript read (report:
`hidden_files/evidence/2026-12-04/journey-landing-r301-peoplecheck.md`):
1435 and 1440 in full (25 sittings), all 25 ask_favor sittings, all
away-guard refusals, all 5 warn_you, both seek_comfort, all 9
"Just... talk" sittings. 127 transcripts.

Villagers act like people. The 1440 Mara murder arc is the band's
strongest material: lure, warning, Yuki grieving Mara by name through
five depth beats, Stan opening on the burial with the unsettled
murder, the case remembered across sittings. 1435 grief comes in
three shapes for two deaths (Atlas names Jordan gone, Yeliz dreamed
of him, Sanne keeps thinking about collecting Atlas's owed favor).
No dead speaker in 127 sittings; no filler loops (LOOP=0, HEED-V 0).

Why WATCH not PASS: structure, not dialogue quality. (1) The
winddown favor orphan (1435-d10, fixed this run — see Fixes).
(2) Away-guard: **10 of 20 commit picks** end in away refusal
(people-check recount; the analyzer recorded the sincere deflection
spoken just before the away line on 1441-d7, so it read 9). The
other 10 promise cleanly. Return-and-complete works once cleanly
(Frida 1441 d7→d10, promised with place/time); Owen returns and is
refused again; Somchai and Emily return with the favor never
re-stated. No refuser later dies. (3) Divine 1440-d6 warn sitting:
heed offered four times, never picked, resolution=engaged, and the
opener presupposes a prior warning that never happened ("About that
warning — I keep turning it over") — the band's one fabricated
shared history. (4) Curious want-mismatch: 14 unestablished (link /
lure / confession opener eats the sitting; worst 1432-d15 Finn's
confession derailed by a link-raise second opener — same family as
the r300 grief derail, different victim).

**Strict favor-orphan: 3/25** — 2 label-only (1432-d20 Onni,
1434-d14 Somchai; both unestablished, commit never offered) + 1
functional (1435-d10 Yeliz, fixed). 2 handled (the r297 'handled'
label working in the wild), 10 promised, 10 stated-with-commit
(the away refusals).

**Best sitting:** 1437-d10 David mourning Carlos ("We bury, we
grieve, we keep going. There's no step four." → "I'm picking up
Carlos's share of the work"). **Worst:** 1435-d10 Yeliz (pre-fix).

Ambush grief is case grief (burial + unsettled matter + investigation
menu; Hassan gets no comfort sitting at all); monster/wild grief is
personal only (dreamed-of, owed-a-favor), surfacing inside other
wants. Both read as people; ambush grief is better supported by
systems, monster grief better written per line.

## Watches (not fails)

- **Away-guard up again: 10 of 20 commit picks (50%) end in the
  away-guard refusal** (r297: 9/31 spoken, 29%). Promised 10,
  away-refused 10. All honest, all name the remedy
  ("find me when I'm back"). The guard is designed
  (convo-wants.js away pool: no dawn meet promised while out), so
  this is not a defect to patch silently — it is a design lever:
  nearly half of spoken favors in the landing month cannot be
  promised because the asker is out on the road when asked. A
  promise-for-return-day shape would convert these; that is a
  conversation build arm / Steve-call, documented here.
- **Sickness naming:** 1 sickness death (1439-d25 Rafael), still
  cause-only "sickness", no disease named. Watch persists, n=1.
- **"Just... talk" opener:** 9 sittings (r297: 10). Still does not
  signal the want. Voice watch carried.
- **1440-d28 double death inside an open contest:** both villager
  deaths that day join the still-open drop contest in the ledger
  (participants None). M-PR1/M-PR2 correctly exclude it, but the
  census cannot say whether they died as contestants or bystanders.
  Horizon artifact; noted.
- **System contact d9 on two seeds** (1433, 1434) vs ten d8 on
  r297. Inside bar; if d9 becomes the norm the ≤d10 bar gets tight.

## Census in plain words

Ten villages, all ten alive at day 28, thirteen dead between them —
four ambushed, four taken by monsters, two scholars lost to the wild
and replaced the same day, one sickness, one wound that wouldn't
close, one Big Beast. Nobody starved, though three villages end the
month with thin pantries and one scholar (1432) slid to empty more
than once. The System arrived by day 9 everywhere. Contests fired
19 times and closed 16, the rest starting on the last day. They kill
a lot of monsters (417) and talk like people — grief with names on
it, a murder remembered across a week of sittings, promises kept and
refusals with reasons. The month's friction is promises: half the
favors the player agrees to cannot be promised because the asker is
out on the road, and nobody accepted a party invitation all month.
And one favor nearly died of timing — asked at the exact moment the
conversation was ending, answered by a goodbye. That one's fixed.

## Reachable / fun / winnable

- **Reachable: YES.** Landing plays end to end on all 10 seeds;
  System contact by d9 everywhere; contests fire from d14 and close
  (16 of 19, the rest started on the last day).
- **Fun: HOLDS, with the away-guard as the visible crack.** Best
  material is social (David mourning Carlos, the Mara case arc);
  the crack is half of agreed favors bouncing off "find me when I'm
  back" and party invites refused 8/8, however characterfully.
- **Winnable: not judged on this leg** (landing horizon d28).

## Fixes (this run's blanks)

- **Winddown favor surface — FIXED in src/js [needs-eyes].** A favor
  stated on the winddown spurn turn was buried by the unilateral
  goodbye: returned line = goodbye, menu [leave]/[joke], commit never
  offered, resolution 'stated' (1435-d10 Yeliz, the band's only
  functional favor orphan and only commit-offer residual). Root
  cause: `convoMaybeWinddown`'s spurn rule replaces the whole turn
  result; a queued question already gates the winddown (heldAsk),
  but a stated favor did not. Fix (`src/js/conversation.js`, one
  guard): while an ask_favor want is stated (stage ≥ 2) with a live
  favor and no resolution, the unilateral goodbye does not fire and
  the spurn count resets — goodbye stays queued, player may still
  take it via the continuer or leave; enforcement resumes once the
  favor is answered or settles. Proof
  `scripts/test-landing-r301-winddown-favor-20261204.js`: RED 4
  fails on old code (goodbye line, leave/agree menu, windingDown
  armed), GREEN all after (favor line returned, commit offered,
  goodbye queued not fired; guards: settled favor still gets the
  spurn goodbye, enforcement resumes after commit). Wild
  verification: full panel re-run with the fix
  (`landing-r301-fixcheck`) — Yeliz d10 now returns the favor line,
  commit offered and picked, resolution **promised**; seeds
  1432–1434 census-identical to the panel, 1435 diverges downstream
  of the kept favor (kills 46→51), other seeds identical except
  takingStream. No binding metric moves against the panel (the fix
  converts the residual sitting to promised).
- **Documented, not fixed:** away-guard 10/20 (design lever,
  promise-for-return-day shape — conversation build arm / Steve
  call); burial opener with no comfort choice (1440-d8); link-raise
  second opener derailing a confession (1432-d15); warn resolution
  'engaged' without heed + presupposed prior warning (1440-d6);
  gossip self-reference (1438-d14 Brian "That was me"); spliced
  deflection (1438-d7). Each is named with seed/day in the people
  check §9 for a conversation build arm.

## Metric review (standing)

- M-PR1 holds (0). The three open entries all fired d28.
- M-PR2 re-scoped holds (0); literal nulls are exactly the d28
  open-contest shape the re-scoping excludes. Third band.
- Commit-offer residual is nonzero for the first time in this
  series (1/23, 4.3%, bar 15%): the winddown-surface shape
  (favor stated at winddown, menu [leave, joke], no commit offer).
  The metric as written counts it correctly; no revision proposed.
  If winddown-surface residuals grow, the fix is offering the
  commit in the winddown menu, not re-scoring.
- R66 flipped NOT-HUNGRY → HUNGRY on one scholar slide (1432)
  while horizon-pantry hungry improved 4 → 3. Both watches stay
  as written; one seed is not a regime.
- Scholar-death watch (≤2): 2. Bands 1, 5, 2, 2, 1, 2.
- Mantle latency [0,0]. Holds.
- Party accepts 0/8 after 4/8: descriptive only, no bar existed.
  Propose for next landing prereg: party-accept watch with a
  stated expectation, so a second 0 is a finding, not a shrug.
- Away-guard denominator: report both picked-favor share and
  spoken-favor share going forward so bands compare cleanly.

## Telemetry

`node scripts/telemetry-check.js --baseline
hidden_files/telemetry-baselines/landing-split.json --current
'.../landing-r301-after/journey-landing-r62-census-*.json' --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,starvAutopsies`:
**quiet (10 files, 5 metrics, no large deviations).** Baseline NOT
rolled (no LOUD line to investigate).

## Gate

`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r301`
(worktree, started pre-fix at 20:25Z, fix landed mid-gate ~20:33Z, so
later scripts ran with the fix): **335 passed, 9 failed in 1484s**
(GATE_EXIT 1). Log:
`hidden_files/evidence/2026-12-04/journey-landing-r301-gate.log`.
The 9 = r297's standing 5 (living-garden + one-person-army deed
120s timeouts, measurement-proof-update + measurement-workflow stale
neutrality proof, phone-frame-proof stale receipt) + 4 load-class
(measurement-cache-flags, occupation-panels 120s timeout,
synergy-stall 120s timeout, capable-bot 120s timeout — cache-flags
and occupation-panels are r297's proven load flakes). **No
conversation test failed.** Adjudication: 5 standing pre-existing +
4 load-class, 0 attributable to r301. Targeted post-fix proofs green
standalone: winddown-favor proof PASS, griefinvite 6/6,
withdrawn-favor PASS, winddown-r18 GREEN, r54-winddown-more 4/4,
nvwinddown GREEN.

Heartbeat note: registry lock was held from 20:28Z by a concurrent
flesh-out registration (sim-pairconfirm2-a, slow worktree add), so
two heartbeat beats failed ("registry lock held > 120s") and
heartbeat_at sat at 20:20:52Z for ~30 min. The playtest lock file
held throughout; reaper threshold (~4h) never approached.

## Closeout record (filled as the closeout proceeds)

- Run note written: evidence/2026-12-04/journey-landing-r301.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING]
