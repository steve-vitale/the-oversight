# Journey endgame r326 — RUN NOTE (lane B, 2026-12-05)

Leg 4 (endgame), rotation-b 4 -> 5 at closeout after verified
landing. Pass T pilot on fresh band 118401-118408, seeds
118401-118404 only — **PILOT STOP**: expand gate unmet on all
four counts (0 handoff presented, 0 deedGate-ok days, 0 tribute
deliveries, 0 full seats priced), so 118405-118408 were not run.
Substrate a619b5218, no src change this run. Pilot exit 0
(~2 min), analyzer exit 1 (PRIMARY-BINDINGS NO-GO, chain below).

Infra: main clean, disk 45%, reap done (8/16, dirty held trees
LOUD untouched), pull already up to date, worktree registered
journey2-endgame, heartbeat loop setsid. Safe-commit index
clobber struck on the prereg commit (5 files staged-deleted +
untracked); repaired via ls-tree | update-index --add
--index-info, verified status+diff empty. Commit itself correct.

## Verdict: PILOT STOP — lesser reliable, full still closed

**4/4 villages won lesser seats, all feared/light** (r311: 4/4
lesser, mixed paths). 0 full seats, same wall.

| seed | plan | announce | sat | seat | path | alive | peak vet | w4+ kills |
|------|------|----------|-----|------|------|-------|----------|-----------|
| 118401 | wavesnw | d90 | d90 | lesser | feared/light | 8 | 1 | 1 |
| 118402 | wavesnw | d90 | d90 | lesser | feared/light | 4 | 0 | 0 |
| 118403 | waves | d90 | d91 | lesser | feared/light | 8 | 0 | 0 |
| 118404 | waves | d90 | d95 | lesser | feared/light | 8 | 0 | 0 |

- Q1: M3b-peak NO-GO (peak >=2 on 0/4; [1,0,0,0]), M4 NO-GO,
  M23b gate-ok 0/4. HANDOFF-CENSUS 0 presented / 0 converted /
  0 holds across only 9 calls (all on 118403; r311: 59 calls) —
  homebody thread open a fourth straight endgame band, and
  thinner. VETCONV: 76 vet-fights, 1 wave-4+ kill (Ruby put
  down The Herald d87, 118401; r311: 144 / 2). Kill anatomy:
  talkDown 5/20 (all 118403 — talks wave-4 down, banks no
  veteran, same shape as r311 118203), mFlee 7, vFlee 3,
  otherEnd 4, vDie 1 (Carmine Rossi, triple Reunion d67-68).
  Binding gap every seed: w5:0/2 + capstone:none. Standing
  peaked 199 on 4/4 (daysAt199 51/78/99/111). Blocked arrivals
  66 (w4=26) — supply arrives, conversion doesn't.
- Q2 W5-FACING: 0/4 faced any wave-5 type. Pooled **1/29**
  (was 1/25). Wave-5 never unlocks (uw=4 all seeds).
- Q3 STALL FATES: 4/4 stalled, 113.6 stall-days, PERSIST 3 /
  REGRESSION 1; UNBLOCK->full 0/0. Charter census: 245
  peak>=3 days, charter ready 0, blocker no-sealed-charter on
  all 245, active trade-link days 0 — second-link silence,
  endgame window, again.
- Q4 M25d: 4 bought (d48/d34/d25/d34), 0 bought-seed losses —
  bar met. Pooled 3/36. Note beside the bar: 118401 bought d48
  then lost Marta/Ella/Tashi to starvation d66-76; buy-out
  still eats the margin even when the seed wins.
- Telemetry: quiet (4 files, uw/won/peakVet), baseline not
  rolled (pilot n=4 vs 5-seed sums, per prereg).

## Q5 people check (all 4 transcripts read in full, 708 lines)

Window is announce->end, so 118401/118402 are almost pure
table (40/49 lines); 118404 carries the people sample (482).

- **Table script convergence (new filing).** All four seeds
  walk feared/light and the table sequence is verbatim across
  villages: same four abilities, same deer beat, same mercy
  choice, same Oversight coda. Only the audit numbers,
  architect name (Nino/Elif/Valeria/Meera), ledger line, and
  two coda sentences differ. Four different villages, one
  final scene — reachable and well-written, but the last
  choice does not feel like *their* choice. Filed, not fixed
  mid-panel (r147).
- **Epilogue bleed (new filing).** After "You won" the window
  keeps narrating ordinary life with no seam: 118401 pack-full
  / hunger / accepting Emberhold food; 118402 stripping Luis,
  Thabo, and Mason's corpses (+6/+6/+14 trauma, fever from
  bloating remains) after the galaxy applauds. Either the
  game ticks past the win without an ending state, or the
  probe window overruns it — needs a owner check before a fix;
  as read, it undercuts the ending.
- **F3 holds.** 3 "Can we talk?" asks, all varied (Nadia rumor
  check; Imani ordinary-conversation twice, differently
  worded). No verbatim re-ask.
- **F1 still half-missing.** 118404: "While you were away, the
  haven argued over what to call it… They settled names for 1
  beast: 'Big Ugly'" — settle with the argument off-screen.
  Beside it, 118403's Big Big fight narrates "Gloria hits
  algorithm" — the named beast and the engine type disagree
  in the same fight.
- **F2 unmeasured this window** — no betrayal event in any
  transcript; amnesia neither reproduced nor cleared.
- Clean: M18 ghost 0/74 lines, M18b ghost-say 0/159, double
  goodbye 0, grief smiling/want closer 0 (no goodbye scenes in
  window — r322/r324 fixes unexercised here, not failed).
- **Ambient filler persists, concentrated in overtime.**
  118404 (d90-95 deferral): cistern-dry x8, wait-light x15,
  empty-quiver x10, patch-worked-out x4, STARVING x5 beside
  shelves-full x6, three tribute wagons turned away the same
  day the scholar starves. Scout churn: Nadia -> Jingjing ->
  Owen inside two days, with "already Scout" lines between.
  Verbatim ambient pairs recycle ("Smell that?" / "You would
  say that." x3; Nadia "Never been this way before." x2).
  Counterweight: Meera's lesson catch-self ("I already showed
  you this one") x3 reads as real memory; Meera naming the
  wall out loud ("Not one of us living has killed a
  fourth-draft beast… we're stuck just short") is the leg's
  best people beat, same family as Jude on r311.

## Village assessment (plain words)

- **118401 — lesser, feared, sat d90, 8 alive.** The only
  village that blooded anyone: Ruby killed The Herald on d87,
  three days before the table. It paid for the bundle on d48
  and then starved three people anyway. Knew its ledger
  (promises kept, protected outnumber killed) and still
  arrived one veteran and a whole wave short.
- **118402 — lesser, feared, sat d90, 4 alive.** Thin village,
  short weapons (4 of 6 armed), no veteran, more promises
  broken than kept — and the table still priced it a win.
  The corpse-stripping after the win is this seed's stain.
- **118403 — lesser, feared, sat d91, 8 alive.** Best-armed
  (8/8), most knowledgeable (60 Codex entries), talks wave-4
  down five times and never kills one. Theo forages 1,760
  kcal days, Valeria cures him when he's sick, Carla quietly
  takes over the forage crews. A functioning village that
  cannot convert talk into a veteran.
- **118404 — lesser, feared, sat d95, 8 alive.** Five days of
  overtime deferral ("Finish the current encounter" x5) while
  the scholar forages blackberries, starves beside full
  shelves, calms two strangers, and Meera ascends. Rich,
  knowledgeable (50 entries), zero veterans. Missing: a kill,
  water discipline, and any reason the seat waited five days
  that a player would feel as a choice.

## Reachable / fun / winnable

- REACHABLE: lesser seat, reliably — 4/4 announce d90 and
  sit. Full seat: 0/4 priced, gate never ok.
- FUN: audit/war-path/architect beats land and differ per
  village; Meera's wall speech and lesson memory land.
  Verbatim feared script across all four, epilogue bleed,
  and overtime filler (cistern/wait/quiver) undercut it.
- WINNABLE: lesser yes; full no on this panel. Chain stalls
  at the same links — second veteran never forms (peak 1),
  wave-5 never unlocks (1/29 pooled), handoff never presents
  (0/9 calls), charter never seals (0/245 days).

## Metric review

- M20 in days: 113.6 stall-days; daysAt199 51/78/99/111.
- peakVet sum 1 ([1,0,0,0]) vs baseline 3 — pilot descriptive,
  telemetry quiet, no roll.
- M25d bar met; pooled 3/36.
- W5-FACING pooled 1/29. HANDOFF 0/0/0 (9 calls — call volume
  itself is shrinking; next run should census why cases
  stopped firing on 3/4 seeds).
- M18/M18b clean. F3 holds; F1 half-missing; F2 unmeasured.
- New filings: table-script convergence, epilogue bleed.
  No src change; both need owner/design check before a fix,
  not a mid-panel patch.
