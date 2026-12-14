# Journey endgame r311 — RUN NOTE (lane B, 2026-12-05)

Leg 4 (endgame), rotation-b 4 -> 5 at closeout after verified
landing. Pass T pilot on fresh band 118201-118208, seeds
118201-118204 only — **PILOT STOP**: expand gate unmet on all
four counts (0 handoff presented, 0 deedGate-ok days, 0 tribute
deliveries, 0 full seats priced), so 118205-118208 were not run.
Substrate 04301e1b2 + the planned F3 fix (27faf8049, dialogue
copy only, zero RNG draws). Pilot exit 0 (~9 min), analyzer
exit 1 (PRIMARY-BINDINGS NO-GO, the chain verdict below).

Infra: main status clean on a completed ~20.5-min run under
sibling git contention; disk 48%; reap SKIP (registry lock);
registration queued ~19 min; heartbeat script failed twice on
registry lock held >120s (08:37Z, 08:49Z) — heartbeat_at stayed
08:31:58Z, lock file held throughout, no stale-lock recovery
needed or taken.

## Verdict: PILOT STOP — lesser reachable, full still closed

**4/4 villages won lesser seats** (r296: 3/4, one village-lost).
0 full seats, same wall.

| seed | plan | announce | sat | seat | path | alive | peak vet | w4+ kills |
|------|------|----------|-----|------|------|-------|----------|-----------|
| 118201 | wavesnw | d90 | d98 | lesser | witness/light | 7 | 1 | 1 |
| 118202 | wavesnw | d90 | d90 | lesser | defiant/light | 1 | 1 | 1 |
| 118203 | waves | d90 | d122 | lesser | feared/light | 6 | 0 | 0 |
| 118204 | waves | d90 | d107 | lesser | feared/light | 4 | 0 | 0 |

- Q1: M3b-peak NO-GO (peak >=2 on 0/4; [1,1,0,0]), M4 NO-GO,
  M23b gate-ok 0/4. HANDOFF-CENSUS 0 presented / 0 converted /
  0 holds across 59 calls, all 'skip' — the homebody thread
  stays open on a third straight endgame band. VETCONV: 144
  vet-fights, 2 wave-4+ kills (r296: 91 / 1). Kill anatomy:
  talkDown 16/35 multi-turn fights (118203 alone 13/16 — it
  talks wave-4 down and never banks a veteran), vKill 2,
  vDie 4, vFlee 5, otherEnd 8. Binding gap every seed:
  w5:0/2 + capstone:none. Standing peaked 199 on 3/4
  (118202: 125, regional — the one seed that never got scale).
- Q2 W5-FACING: 0/4 faced any wave-5 type. Pooled
  **1/25** (was 1/21). The w5 bar remains the binding
  constraint; design observation, not a defect.
- Q3 STALL FATES: 3/4 stalled, 121.9 stall-days, PERSIST 1 /
  REGRESSION 2 / NONE 1; UNBLOCK->full 0/0 (pooled 4/10
  unchanged). Charter census rides along: 282 peak>=3 days,
  charter ready 0, blocker no-sealed-charter on all 282,
  active trade-link days 0 — the second-link silence, seen
  from the endgame window.
- Q4 M25d: 4 bought, 0 bought-seed losses — bar met.
  Pooled 3/32.
- Telemetry: quiet (4 files, uw/won/peakVet), baseline not
  rolled (pilot n=4 vs 5-seed sums, per prereg).

## Q5 people check (all 4 transcripts read in full, 6,343 lines)

- **F3 FIXED in sample.** 34 "Can we talk?" asks across the
  panel; only 2 exact same-person repeats (Nora L93=L2348 on
  118203; Meera ~1,400 lines apart on 118204), vs Ursula 6x /
  Ella 4x verbatim on r296. State-aware variants land (Nora's
  stores anxiety escalates through the new pantry pool).
  Residual: generic just-talk lines recycle across people, and
  Nora asks 8 times — volume, not wording. Proof 24/24
  red->green; onegoodbye + grief-goodbye proofs re-green.
- **F1 NAMEBEAST still half-missing.** One clean same-sitting
  pair (118203 "Don't-Look" argued L8, settled L9 — the fix
  working when both halves fire), but 4 of 6 namings panel-wide
  are half-missing or opaque: settled with no argument
  (118204 x2), argued with no settle (118203 "Loud Stare",
  118201 "Loud-Bane" after the wrong kill), settled days later
  with the beast unnamed (118201 "Ugly-Bane").
- **F2 BETRAYAL AMNESIA reproduced.** 118203: Miguel betrays
  (well foreshadowed, good in-fight voice), teaches acorns the
  same evening, inherits the mantle ~560 lines later; the
  betrayal is never mentioned again. 118201/118204: menace
  foreshadowing (rock-weighing, Turncoat pickups) dangles
  unresolved.
- Clean: M18 ghost 0/50 lines, M18b ghost-say 0/186,
  double goodbye 0, grief-smiling closer 0, deflect-promise
  "never again" 0, fabricated shared history 0.
- **Ambient filler is now the dominant people problem.**
  "The cistern is dry" x25/x73/x54, "You wait. The light
  changes" x93, patch-worked-out x124, Scout re-promised
  x11-14 per seed, commune scenes replayed verbatim 3x with
  the player's answer word-for-word (118203), and the
  standing contradiction on every seed: STARVING beside
  "shelves full", tribute turned away, then emergency grain
  accepted / a villager starves (118204 Tom, d97, pantry
  10,098 at end). Mid-fight concurrency (118201: Mai/Wiktor
  depart mid-Eulogy-fight while taking combat turns),
  a fireside telling truncated mid-word, census-vs-transcript
  identity gaps (invisible mantle-holders Alma/Owen/Lauren;
  Nikos present-but-uncounted) filed as F-items, not fixed
  mid-run (r147).

## Village assessment (plain words)

- **118201 — lesser, witness, sat d98, 7 alive.** Mai's
  village in practice: midwife, healer, crew-organizer, openly
  contesting who runs Haven in three differently-worded asks
  and two verbatim challenges that never resolve. Wiktor
  killed Big-Eyes and handed Scout to Valeria as a promise
  kept; Silvina's party killed Old Ugly; Jude said the wall
  out loud ("Not one of us living has killed a fourth-draft
  beast... we're stuck just short"). They knew a lot (54 Codex
  entries) and ate; water was the chronic complaint despite
  full shelves. Missing: second veteran, capstone, wave-5.
- **118202 — lesser, defiant, sat d90, 1 alive.** The window
  is almost pure table; seventeen fallen behind it, regional
  standing, Nikos spent as the relay price with a nod that
  does the emotional work in one gesture. A win with almost
  nobody left to win it.
- **118203 — lesser, feared, sat d122, 6 alive.** Big,
  knowledgeable (61-65 Codex entries, plants taught
  person-to-person) and self-eating in overtime: the original
  core starved/thirsted in-window while tribute was turned
  away; Nadia led invisibly until her death detonated five
  treaty shocks; Miguel the betrayer inherited the mantle
  unremarked. They talked wave-4 down 13 times and never
  banked a veteran. Missing: healer, water discipline, a kill.
- **118204 — lesser, feared, sat d107, 4 alive.** Small,
  food-rich, still losing people: Tom starved amid turned-away
  tribute, Maya killed the day of the seat with no mourning
  beat before the win. Meera re-taught hickory nuts x12;
  knowledge froze at 49 entries. Missing: a veteran, a second
  teacher, follow-through on Kaiwen's menace.

## Reachable / fun / winnable

- REACHABLE: the lesser seat, reliably — 4/4 announce d90 and
  sit. The full seat: 0/4 priced, gate never ok.
- FUN: invitations now sound like people; Jude's gate speech,
  Nikos's nod, Diego at the grave land. Ambient repetition
  (cistern, wait, Scout churn, commune replays) and
  full-shelves starvation undercut it daily.
- WINNABLE: lesser yes; full no on this panel. The chain
  stalls at the same links — second veteran never forms
  (peak 1), wave-5 never unlocks (1/25 pooled), handoff never
  presents (0/59 calls), charter never seals (0/282 days).

## Metric review

- M20 in days: 121.9 stall-days; daysAt199 113/0/168/85.
- peakVet sum 2 (per-seed [1,1,0,0]) vs baseline 3 — pilot
  descriptive, telemetry quiet, no roll.
- M25d bar met; pooled 3/32.
- W5-FACING pooled 1/25. HANDOFF 0/0/0 (59 skips).
- M18/M18b clean. F3 recurrence: 2 exact repeats / 34 asks
  (was verbatim-by-default) — fix holds in sample; generic
  pool cross-person recycling is the next variety item.
- F1/F2 remain open F-items; ambient-filler + contradictory
  state narration is the loudest new filing.
