# Journey leg DEEPENING — r299 run note (Lane A, build + panel)

## Run
Run `playtest-loop-a-20261128T1609Z` (scheduled Sat 2026-11-28 09:45 CST).
Rotation read `2` (deepening); write `2→3` at closeout with read-back.
**Base:** local master `7da40d711` (pulled, already up to date).
Pre-registration:
`hidden_files/evidence/2026-11-28/journey-deepening-r299-prereg.md`
(frozen before any judged sim). Panel 109801–109808 (FRESH, verified
against the full corpus) + probe 109809 (Q1 stand-down probe only, NOT
scored) + re-panel probe 109603 (r287's stranded seed, NOT scored).
This run is BUILD + PANEL, not a pure panel: r293 already gave the clean
B1-base read, and its two open items could not move in a third pure
panel — the holder-death strand (no living holder to cancel) and the
days-81–100 coverage gap (sampled convo days end at day 80).

**Machine restart + heartbeat:** the machine restarted ~16:23Z (uptime
7 min at 16:30:29Z), killing the first heartbeat loop; the heartbeat
went 19 min stale behind sibling registration-lock contention
(sim-pairconfirm-a, then sim-raiserejudge-a) before the beat landed
16:37:56Z. Restored; last checked age 6.5 min at ~16:56Z. No work lost;
the panel ran after the restore.

## Pre-registered questions (summary; full text in the prereg)
- **Q1 (PRIMARY):** the bearer-end close in the wild, first panel on
  the event-sitting base. Bar: any stranded dead-bearer run closes
  within 1 dawn of the ending being ready (the 109054 shape); a
  stranded run that stays open past a ready ending is NO-GO on the
  fix's wild reach. No stranded run appearing = UNTESTED-in-the-wild.
- **Q1b (build arm A):** holder-death moot-close — when a favor's
  holder dies/leaves while a joint forage/water run is live-unreturned,
  the dawn sweep closes it (returned, 0 delivered, mooted, favor moot).
  Staged proof only; wild verification needs a holder-death shape.
- **Q2 (regression bar):** growth-line honesty — 0 bad lines.
- **Q3 (descriptive):** the wave-5 kill wall, march-flee, PLANWAKE,
  DEPARTFIT, moot-close, standing-199, killbundle/re-arm, worngun,
  eulogy bypass.
- **Q4 (descriptive):** bow watch + Q4-AWAY n-floor (THIN-PROBE < 10).
- **Q5:** people check — 1–2 full transcripts, sense not counts.
- **Q6:** census + reachable / fun / winnable.

## Build arms (what changed vs r293's panel base `2b25d4be0`)
- **Arm A (game build):** `convoCloseDeadHolderRuns()` in
  `src/js/convo-wants.js`, called from `endDay()` in `src/js/game.js`
  beside `recoverBearer`. Scope forage_help + water_haul only;
  deliberately NOT the bearer-dead/holder-alive shape. Open promise
  `v.promises[vid]` left untouched (follow-up watch only).
- **Arm B (driver instrument):** daily `answerFavorEnd(G, ctx)` in the
  r299 driver, called in `policy.daily` after `answerLiveRequest`;
  scans the ledger with exported pure function
  `favorEndUrgentLedger(G, vid)` (ledger-direct, NOT the game function,
  because outside a sitting `convoFavorEndUrgent` can follow a stale
  want.favor — proven by case E of the proof test). At most one
  favor-end sitting per day, logged `q1FavorEnd: true`.
  CONVO_DAYS stayed `[45, 60, 80]`.
- **Base delta vs r293:** sim-damage-b PARTYSTART lever live
  (expedition party fights from round 1); landing r297 withdrawn-favor
  'handled' resolution; social r297 trail persistence + per-line
  reframe + heed-deepen pre-check; succession r291
  mourning-above-naming; seatvoice-a capstone line. Panel comparisons
  are band-to-band + base delta + instrument delta, all disclosed.

## Panel results

### Q1 — GO, first wild verification
One favor-end sitting fired: **seed 109807, day 51, holder Mara
Vasquez** (army medic, intense, trust 85, grieving). Transcript
`journey-deepening-r299-transcript-109807-day51-mara_vasquez.txt`:
the menu offered `dlg:favor_cancel` FIRST (r280 sort working); the
picker pressed it after a `betrayal:accept` first turn. The line:
"You unload your share: 0 kcal into the pantry. Mara's share stays
with them, wherever they are. The outing belonged to Jaskaran, who is
gone — their share is lost with them. The promise was missed;
unloading does not earn kept-promise credit." Ledger: Mara's
forage_help `favor-mara_vasquez-6-3` runLive true days 48–50 → false
day 51. Bearer Jaskaran = scholar gen_vxz15sh, died day 51 "the wild"
(trustDeaths). Closed at the first sitting after the bearer died,
**0 stranded dawns** panel-wide. This ends the 9-run UNTESTED streak.
- **109603 re-panel probe (NOT scored):** the known stranded shape
  closes too — and it closes via Arm B, not Arm A. Salih
  (gen_9syzfdw, electrician, sardonic, trust 98, grieving), forage_help
  `favor-gen_9syzfdw-45-10`, runLive true days 68–71; the favor-end
  sitting fired day 72 and the cancel was pressed ("The outing belonged
  to Jacob, who is gone — their share is lost with them."). The r287
  44-day strand / r293 29-day strand is now **1 dawn**. The holder was
  still alive at the close, so the Arm A sweep never needed to fire
  (`mootedReturns` empty, `strandedFavorLog` empty). Determinism note:
  the shape moved (r293's base stranded to day 100 with the holder
  dying day 75); on the r299 base the bearer died day 71 and the
  sitting closed it day 72 before the holder could die — the probe
  verifies Arm B on the matched seed, not Arm A.
- **Q1b — UNTESTED in the wild.** `mootedCloses=0`, strandedDays=0,
  overwrites=0. No holder-death shape appeared on the panel or the
  probe. Staged proof + 109603 matched probe stand; Arm A waits for a
  wild holder-death shape.

### Q2 — GROWTH-LINE-GO
badLines=0, growthCalls=6, poolDays=7, lineDays=6, cooled 0/0. The
"enough, if the morning holds" clause fired; the cooled path still
never fired (0 cooled days/calls — it needs a contest death between
dawn and the call).

### Q3 — descriptive: the wave-5 wall got taller
- **Wave 5: unlocked 0/8, faced 0, killed 0 — LOCKED on all 8 seeds**
  (r293: 2/8 unlocked). The binding constraint is the veteran bar:
  `banked2=false` everywhere — 7 wave-4 kills happened but no seed
  banked 2 living wave-4 veterans, so the deed gate never opened.
  Kills happen, killers die (32 scholar deaths panel-wide), no living
  veterans accumulate.
- **Wave 4: 22 fights / 7 kills** (r293: 30/6), killsPerSeed 0.875.
  Per seed: 2/1, 1/1, 5/2, 4/1, 0/0, 4/0, 3/1, 3/1. All 7 kills by
  unknown-trick beasts (w4killsKnown=0). Trick pipeline: learned rate
  0.615, countered-12 = 0 on all 8 seeds (no-countered12 stall
  everywhere); 13 trick families countered 3+ times, none 12.
  109805 fought ZERO wave-4 fights and survived to day 101 — a quiet
  pocket with no wave-4 contact at all.
- March-flee: marchDays=3, arrived=3, foughtOnMarch=3, slainOnMarch=2,
  held={} → MARCH-SLAIN; no flee-at-full-strength streaks. March-gap
  panel UNMEASURED (stoodDown=0). Probe 109809: STANDDOWN-GO
  (probeDay 63, removed=1, stoodDown=1, released=1, strandedDays=0).
- PLANWAKE: plans ignited 8/8, parties stay pairs — trios=0, quads=0
  (twelfth deepening run running). Departures 102 (r293: 152), party
  fights 448 (r293: 595) — both down ~1/3 band-to-band; no suppression
  flagged (DEPARTFIT clean), descriptive only, band variance not
  excluded.
- Moot-close: 0 overwrites / 0 closes — UNTESTED again
  (mootedCloses 0 >= liveRunOverwrites 0 holds vacuously).
- Standing-199: end-deed snapshot reads 199 on 3/8 seeds (r293: 6/8);
  daily-trace maxima run 100–302, above the end snapshot on 5/8
  (e.g. 109803 trace max 302, end snapshot 199). The two measures
  still disagree; the scale leg owns reconciling them.
- Killbundle / re-arm: F2-MUSTER-RESETS GO (resets=4, rearmed=1,
  stale=0). Worngun/eulogy: no panel lines surfaced (descriptive
  only).
- **109805 NEEDS-POLITY-CHECK** (all other seeds EXPLAINED): reached
  regional day 32 on ZERO standing, sat 20 regional days before
  standing first moved (firstPos day 52), maxed at 100 — regional scale
  without standing, plus zero wave-4 contact. A quiet-pocket shape:
  the village linked up (two seasoned links) and survived without ever
  meeting the wave that defines the leg. Flagged for the scale leg, not
  a defect verdict.

### Q4 — bow watch + away
weaponTeach=0 (flag off holds — no defect), weaponCraft=28,
ammoCraft=176, equippedBows=24, bowKnowers=85 (bow=59,
crude_bow=47 — a knower can hold both). Bows reach villages in live
play. Q4-AWAY: total=14, **VARIED — first non-THIN-PROBE band**
(r287 n=6, r293 n=7); dominant awayline-dawnmeet, share 0.36.

### Q5 — people check (4 full transcripts read)
- **109807 day-51 Mara (army medic, intense, trust 85, grieving) —
  the Q1 close: GOOD.** Opens in grief ("I keep expecting to see them
  by the fire. Then I remember." — the bearer, Jaskaran, died that
  day), the cancel is offered first, the unload line names the dead
  bearer and the missed promise honestly. The sitting resolves the
  outing and the grief in one move.
- **109603 day-72 Salih (electrician, sardonic, trust 98, grieving) —
  the probe close: GOOD.** Same shape, same honest line ("The outing
  belonged to Jacob, who is gone"). The want is repay, resolved broken
  — the favor-end close is the resolution.
- **109807 day-45 Vito (piano tuner, mischievous, trust 97, grateful)
  — warn_you heeded, the 11th voice: GOOD.** Opens with a confession
  ("Before the scattering, I ran when I should have stayed"), the
  picker sits in silence, then the warning surfaces ("the treeline at
  dusk. Don't.") and deepens honestly ("Promise me that. Please." /
  "...I keep seeing it. Whatever it was, out past the treeline. I don't
  want to be the one telling the fire you didn't come back."). The
  heed-deepen lines are distinct per press (r297 pre-check working).
  Minor quirk: two goodbye lines in a row ("Good. Just — be careful. I
  mean it." / "This was good.") — same shape as r293's Gladys, now
  twice-observed; cosmetic.
- **109802 day-80 Leonard (dry cleaner, anxious, trust 91, grieving)
  — pocketed, deflected: GOOD.** Opens in grief ("Every laugh out
  there feels wrong today. Then I feel wrong for thinking it."), the
  D-THING mention fires naturally ("Still carrying that small thing
  from last time." — pats a pocket, "Another time, then — still
  stands."), and the deflection is in-character ("Right. Never mind."
  + pats the pocket anyway). D-THING mentioned 3× this band (109802
  d80, 109806 d60, 109808 d60) vs 0 on r293.
- Watches: the r277 latch-reset watch still awaits a repeat warner
  (Vito warned once); no dead speaker in any transcript read
  (dead-is-dead holds); 0 dry sittings (fizzle fix holds); 0 menu
  flips.
- **Q5u resolved — journal/sitting requirements line:** the feared
  mismatch cannot occur for the bearer-ended shape. When the bearer
  (the scholar) dies, the mantle handoff releases the promise
  (`ledger.js`: `kept='released'`, `inherited=true`), so the notebook
  shows a 'released' row with NO requirements line; the sitting's
  ending is the only surface offering the close, and it agrees with
  the journal (no kept-promise credit). Pinned as proof case J in the
  favorend test (21/21) — the watch's premise (an OPEN promise on a
  bearer-ended run) doesn't occur. The B1 requirements answer itself
  reads as guidance ("This outing belonged to A, who is gone. Their
  share is lost with them. Unload what you carry and close the
  books."), not a past event.

### Q6 — census + verdicts
- 6/8 survived to day 101; **109803 lost day 88, 109808 lost day 97**
  (both scatter-hunger; debrief attributed). Ending pops: 10, 9, 9 (at
  loss), 8, 10, 8, 8, 5 (at loss).
- Scholar deaths: 32 across the band (r293: 30); 109806 alone lost 7
  scholars (5 in the wild). Wild player deaths 16.
- Ladder: all 8 reach stage 3 (first stage day 14); opens 8/8, holds
  8/8. Trust: **1 stranger gain** (109806 day 33, new bearer
  gen_11g4xz9, +12, firstContact null) vs r293's 0 panel-wide —
  panel verdict CARRIED, no new trust verdict; descriptive only.
  Coalition: reached10=3, stuck79=7. F8: UNMEASURED (0 hits).
  Refusal-heard GO (33 refused, 11 spoken, 0 bad days). Parting: 124
  total, 94 warm/cold, 0 no-close. Cistern: CLEAN. Secret: 5 openers,
  all addressed, SECRET-HOLDS. Want SURFACES (5/5 established),
  outcome MIXED (landed=2).
- **Reachable: yes** — deepening content reached on 8/8 (wave 4 fought
  on 7/8; 109805 the quiet exception). **Fun: mostly** — villages live
  and talk like people, and the favor-end close finally fires in the
  wild, but the wave-5 door stayed shut on every seed this band; the
  anticlimax moved from unlock-without-a-facing to no-unlock-at-all.
  **Winnable: unchanged** — wave 5 never unlocked, let alone faced;
  no seed approached a win.

## Village assessment (plain words)
Six of eight villages lived through the deepening window; two starved
out, one on day 88 and one on day 97. The villages fight — 22 wave-4
fights, 7 kills — but every kill came from a beast nobody knew how to
counter, and nobody learned a counter that mattered. No village banked
two living wave-4 killers, so the wave-5 door never opened on any seed:
the kills happen and then the killers die. One village never met a
wave-4 beast at all and still reached regional standing on links alone.
People keep making plans (102 departures) but always in pairs. The
people talk like people — Mara closes the books on a dead friend's
outing the morning after he dies; Vito begs you not to go past the
treeline at dusk; Leonard pats his pocket and can't say what's in it —
and for the first time in nine runs, the favor-ending actually fires in
the wild instead of stranding for a month.

## Blanks filled / new findings
1. **Favor-end close verified in the wild (Q1 GO):** the event sitting
   closes a bearer-ended run at the first sitting after the bearer
   dies (0 stranded dawns panel-wide; the known 109603 strand is now
   1 dawn). Ends the 9-run UNTESTED streak.
2. **Q1b still untested:** holder-death moot-close waits for a wild
   holder-death shape. Staged proof stands.
3. **109805 quiet pocket (NEW):** regional scale with zero standing
   for 20 days + zero wave-4 contact. Flagged NEEDS-POLITY-CHECK for
   the scale leg.
4. **Q4-AWAY first VARIED band (n=14):** the away-line instrument
   finally has a non-thin sample.
5. **Q5u resolved:** journal/sitting mismatch cannot occur — the
   mantle handoff releases the promise at bearer death (proof case J).
6. **Double goodbye (trivial, twice-observed):** Vito day-45 serves
   two goodbye lines in a row. Cosmetic.
7. **One stranger trust gain (descriptive):** 109806 day 33, +12 to a
   new bearer with no first contact. First in a while; no verdict.

## Metric review
- Q1 bar met (GO) — first wild verification; do not re-score. Q1b
  stays UNTESTED; no re-score. Q2 bar stands (GO). Moot-close
  invariant holds vacuously (0/0). Q4-AWAY floor stands (VARIED n=14).
  Fresh-band comparisons are band-to-band, not matched; no per-seed
  attribution claimed.
- The r282 seed-isolation wrapper hardcodes the r282 driver, so the
  109603 probe ran the r299 driver standalone in a fresh process
  instead (same isolation mechanism, correct base). The wrapper should
  be parameterized if reused.
- Telemetry: quiet (8 files, 1 metric, no large deviations).
  Baseline `deepening.json` NOT rolled.
- **Memory note (outside this run):** Steve's 2026-11-28 ruling makes
  merging divergent branches the top goal (port-and-review method;
  Claude's `cursor/ove-*` branches first, in OVE-number order). A
  reconciliation coordinator owns that work; this run does not do it.
  CORRECTION Nov 28 ~11:45 CST (memory update during this run): the PR
  record shows more landed than `--merged` counts — PR #118 prove-out
  stack through OVE-154 MERGED, PRs #119–121 (OVE-159/160/161) MERGED;
  open PRs are #122–125 (OVE-175/180/184/196, Nov 9). Squash merges
  hide from `--merged`; classify by PR state + diff containment. Also
  Nov 28 11:47 CST, Steve: "Codex is working now and it tried to
  consolidate and integrate over last few days. Make sure you are up to
  date." Checked ~11:45 CST: fresh fetch shows NO new Codex activity on
  GitHub — `codex/*` newest still 2026-10-31, no new branches or PRs;
  only remote updates since Nov 25 are the ship's own version bump. If
  Codex consolidated, it hasn't pushed — Steve was asked where its work
  lives. Noted here so the run note records the standing context
  change; no action for this run.

## Proofs + gate
- Forked proof tests, all GREEN before judging: analyzer 113/113,
  march 11/11, muster 41/41, holderdeath 35/35 (RED confirmed via
  stash/pop on unfixed tip), favorend 17/17 at panel time — now 21/21
  with the Q5u case J added after the panel (journal/sitting
  resolution; no game code changed for it, test-only addition).
  Re-run as-is: r287 bearerend 25/25, mootclose r269 36, gonebearer
  r272 35, warnheed r277 16, mootclose-stage r278 28/28. Smoke: r299
  driver, seed 109801, DAYCAP=10 — clean.
- `check.js --quick` on the pre-commit worktree: **337 passed, 7 failed
  in 1372s** — the same 337/7 split as r293. All 7 triaged, none caused
  by this run: 3 timeouts (living-garden, one-person-army,
  occupation-panels) pass standalone on this tip (RC=0;
  occupation-panels 25/25); measurement-cache-flags passes standalone
  4/4 — all four are gate-parallelism/load flakes; 3 staleness
  (measurement-proof-update, measurement-workflow, phone-frame-proof)
  are pre-existing — the retained proofs are stale against current
  source (r293 verified the same trio fails identically on master;
  since then gearup-b2 changed fieldFights.js + villager-agency.js on
  master, and the phone-frame failure names index.html/src/data files
  this run never touched). Refreshing the balance/phone proofs is a
  measurement-workflow job, not this run's. Gate verdict: GREEN modulo
  known pre-existing + flakes (same call as r293).
- Proof tests re-green on the rebased tip `61eecf06b`: holderdeath
  35/35, favorend 21/21, analyzer 113/113, march 11/11, muster 41/41
  (re-run log:
  `hidden_files/evidence/2026-11-28/journey-deepening-r299-rebased-proofs.log`).

## Closeout
- Committed on branch `journey-deepening` (2 source files, driver,
  analyzer, 5 proof tests, this note) via safe-commit as `015a81d21`;
  safe-commit index clobber struck (8 new files staged-deleted + 2
  files MM in the worktree index after a correct commit) — repaired
  via ls-tree -r + update-index --index-info, verified status/diff
  clean. Local master had moved since registration (sim-gearup-b2
  TIERSTRIKE + sim-partystart-enable-b landed on top of the base);
  rebased onto local master `4f1783dd4` as `61eecf06b` — clean, no
  conflicts, no rebase quirk (5.4 min, mostly index re-hash). Proof
  tests re-green on the rebased tip (see above). This note was
  corrected (gate + closeout paragraphs) before the merge. The merge,
  rotation advance, tree release, and lock deletion are recorded in the
  run's memory-log entry for 2026-11-28 and the final report, not here.
- Merged locally, pending ship. No push, no bump, no live verification
  (ship loop owns those).
