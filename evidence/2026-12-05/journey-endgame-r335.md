# Journey endgame r335 — RUN NOTE (lane B, 2026-12-05)

Leg 4 (endgame), rotation-b 4 -> 5 at closeout after verified
landing. Pass T pilot on fresh band 118601-118608, seeds
118601-118604 only — **PILOT STOP**: expand gate unmet on all
four counts (0 handoff presented, 0 deedGate-ok days, 0 tribute
deliveries, 0 full seats priced), so 118605-118608 were not run.
Substrate 0e5ab3314. Pilot exit 0 (~4.5 min under load),
analyzer exit 1 (PRIMARY-BINDINGS NO-GO, chain below),
telemetry quiet (4 files, uw/won/peakVet, baseline not rolled
on a pilot).

Infra: main clean, disk 53%, reap done (11/16, 9 dirty held
trees LOUD untouched; orphan journey2-4 unregistered tree seen,
not touched), pull already up to date, worktree registered
journey2-endgame, heartbeat loop setsid. Safe-commit index
clobber struck on the prereg commit (4 files staged-deleted +
untracked); repaired via ls-tree | update-index --add
--index-info, verified status+diff empty. Commit itself correct.

## Verdict: PILOT STOP — two lesser wins, two villages lost

**2/4 lesser seats, both feared/light, sat d90; 2/4 villages
scattered before the table ever announced** (r326: 4/4 lesser).
0 full seats, same wall — but 118602 got closest in a while:
2 living veterans, wave-5 unlocked, global standing 462.

| seed | plan | announce | sat | seat | path | alive | peak vet | uw |
|------|------|----------|-----|------|------|-------|----------|----|
| 118601 | wavesnw | — | — | lost d84 | — | 5 | 0 | 4 |
| 118602 | wavesnw | d90 | d90 | lesser | feared/light | 8 | 2 | 5 |
| 118603 | waves | — | — | lost d32 | — | 5 | 0 | 3 |
| 118604 | waves | d90 | d90 | lesser | feared/light | 9 | 1 | 4 |

- Q1: M3b-peak GO this band (peak>=2 on 1/4; [0,2,0,1]),
  M4 GO (uw5 on 118602), M23b gate-ok 0/4. HANDOFF-CENSUS
  0 presented / 0 converted / 0 holds across 65 calls
  (28/9/28/0; r326: 9 calls) — call volume back up, conversion
  still zero; homebody thread open a fifth straight endgame
  band. VETCONV: 49 vet-fights, 3 wave-4+ kills (Colin d61 +
  Omar d50 on 118602; scholar d76 on 118604). Kill anatomy:
  vKill 3 (all feasted), vFlee 5, mFlee 2, otherEnd 1.
  Binding gap both sat seeds: w5:0/2 + capstone:none.
  Blocked arrivals 74 (w5=5, all on 118602 d65-87 — wave-5
  supply arrives after unlock, facing never converts).
  Charter census: 167 peak>=3 days, ready 0, blocker
  no-sealed-charter on all 167, active trade-link days 0.
- Q2 W5-FACING: 0/2 sat seeds faced any wave-5 type.
  Pooled **1/31** (was 1/29). 118602 unlocked wave-5 (second
  veteran d61) and still faced none — blocked-only.
- Q3 STALL FATES: 2/4 stalled, 60.4 stall-days, UNBLOCK 1
  (118602, 8.4d) / PERSIST 1 (118604, 52.0d); UNBLOCK->full
  0/1. Lost seeds never stalled — they starved/scattered.
- Q4 M25d: 3 bought (d62/d28/d31), 0 bought-seed losses —
  bar met. Pooled 3/39. Beside the bar: 118601 bought d62
  (spent 8,117, pantry after 2,300), Brayden starved d81,
  village scattered d84. The buy-out still eats the margin;
  this time the seed did not survive it.
- Q6 EPILOGUE BLEED: **reproduced and fixed.** Census
  (scripts/census-endgame-r335-epilogue.js, validated on r326
  transcripts first: 118401 5 post-coda lines, 118402 14):
  r335 both wins bleed keepsake surge-arming past the coda —
  118602 4 lines, 118604 2 lines, all "💛 You hold … The
  feast was the weapon." Owner confirmed by code read:
  runDays breaks on Game.over, app.js offers no nearby
  actions when over — a phone player cannot act past the
  ending; the bleed is the sim policy continuing its routine
  in the same call through unguarded engine verbs. Fix:
  entry over-guard (silent null, house pattern) on the three
  named verbs — channelSentiment (progression.js), lootCorpse
  (corpses.js), answerAidOffer (safetynets.js). Proof
  scripts/test-journey-endgame-r335-epilogue-20261205.js:
  RED 2/6 pre-fix (all three verbs spoke/mutated with
  over=true), GREEN 6/6 post-fix incl. live controls.
  [needs-eyes] not flagged: no player-facing change, the
  ending already blocked these on the phone.
- Q7 TABLE CONVERGENCE: table sections 26 lines each seed,
  32 distinct lines, **20 shared verbatim across both seeds**
  (abilities, deer beat, mercy choice, Oversight coda).
  Seed-specific: audit numbers, war-path names/days, ledger
  line, architect, door voice, two coda sentences, keepsakes.
  Doorvoice is in since r326 (Eric/Wanjiru speak their reason
  at the door, temperament-flavored, truthful) — the sitter
  now has a voice; the feared script around them is still
  one script. Design call, measured not fixed.

## Q5 people check

Winning transcripts read in full (41/39 lines); lost seeds'
windows are the whole run (10,282 / 4,027 lines — never
announced, so the announce-slice is everything; instrument
note, not a defect), read head+tail with census scans.

- **Door voice lands.** Eric: "Call it bold if you like; I
  don't do halfway — I walk the feared door because a shield
  nobody believes in protects no one." Wanjiru, warm by
  nature, same shield line, different person around it.
- **War path is theirs.** Colin/Omar's kills named with days;
  118604's scholar kill + "blood your fighters (1 of 2
  veterans)" — the wall spoken aloud at the table.
- **Lost villages die like people.** 118603: Tangaroa starves,
  "Nobody's talking much. The fire feels smaller tonight,"
  Zoe's promise "isn't broken — it's just unkeepable now,"
  Nikos sits with someone crying, Brian's fireside lesson the
  same week. 118601: Giulia on Brayden's knife — "taken, not
  inherited. There's a difference, and I feel every bit of
  it"; Leo's alien-player dream warning. Grief and memory
  read true; no smiling/want closers in sample.
- Clean: M18 ghost 0/58 lines, M18b ghost-say 0/107, double
  goodbye 0. F1/F2/F3 unmeasured this window (no namebeast
  settle, betrayal, or talk-ask in the sat windows).
- Ambient filler: not sampled in sat windows (pure table);
  lost-seed tails show no verbatim-pair recycling in the
  sections read. Full-shelves starvation: absent — both lost
  seeds starved with empty pantries, honestly.

## Village assessment (plain words)

- **118601 — scattered d84, 5 alive at the end.** Reached
  regional standing (peak 150), bought the bundle d62, then
  starved: Brayden d81, third hungry day d84, people walked.
  Zero veterans, three wave-4 fights all fled. A village that
  paid for standing it couldn't eat.
- **118602 — lesser, feared, sat d90, 8 alive.** The strong
  one: Omar and Colin blooded by d61, wave-5 unlocked, global
  standing, pantry 11,686 at the table. Wave-5 beasts were
  turned away five times (d65-87) and never faced; no
  capstone deed. Closest to the full seat in this leg's
  recent bands, still two wave-5 faces and a deed short.
- **118603 — scattered d32, 5 alive.** Never got going:
  Tangaroa starved d32, pantry empty, third hungry day the
  same day. Peak ladder 2, no bundle, no veteran, wave-3
  ceiling. Warm people, no food system underneath them.
- **118604 — lesser, feared, sat d90, 9 alive.** Haven-bound
  (0% dusk-away), pantry 21,491, scholar personally killed a
  wave-4 beast d76, one veteran, standing pinned at 199 for
  156 trace-days. Rich, fed, knowledgeable — and the second
  veteran never formed.

## Reachable / fun / winnable

- REACHABLE: lesser seat when the village survives to d90
  (2/2 survivors sat); survival itself is the filter this
  band (2/4 scattered). Full seat: 0/2 priced, gate never ok.
- FUN: door voice + war-path naming make the table feel
  earned and personal at the edges; the feared core script
  (20/26 lines verbatim) and post-coda bleed undercut it —
  bleed now fixed at the verb level.
- WINNABLE: lesser yes; full no on this panel. Chain: second
  veteran CAN form (118602) and wave-5 CAN unlock — the wall
  moved to facing (blocked-only, 1/31 pooled) + capstone
  (charter 0/167 days, handoff 0/65 calls).

## Metric review

- M20: 60.4 stall-days; daysAt199 0/25/0/156.
- peakVet sum 3 ([0,2,0,1]); telemetry quiet, no roll.
- M25d bar met; pooled 3/39.
- W5-FACING pooled 1/31. HANDOFF 0/0/0 (65 calls).
- M18/M18b clean. F1/F2/F3 unmeasured in sat windows.
- Epilogue bleed: closed at verb level (proof 6/6); census
  instrument kept for regression. Table convergence measured
  (20/32 verbatim), design call outstanding.
- Analyzer NO-GOs are the standing chain (M2-census armA
  fights, M6 deferred-naming vacuous, M23 capstone vacuous),
  not new breakage.

## Check adjudication

check.js --quick: 336 passed, 8 failed (622s under load).
Mine: measurement-proof-update + measurement-workflow
neutrality (src change invalidated observer proof) — fixed by
fresh balanced panel (16 seeds x 4 policies, 150d, 64 cases,
evidence/2026-12-05/endgame-r335-panel.json.gz) +
balance-proof-update; both tests green after (9/9, 9/9).
Pre-existing on substrate 0e5ab3314, verified by re-running
with my src reverted: phone-frame-proof (stale receipt),
repay-broken-live-need (2), deathcleanup-instrument (2),
capable-bot table-seat timing (2). Load timeouts:
living-garden + one-person-army deed attainment (120s cap).
ONTOLOGY.md regen from check (doorvoice provides) reverted
as stray, not mine.
