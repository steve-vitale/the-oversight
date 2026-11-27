# Ascension is the build; the final powers are worth it (2026-11-17)

Steve 2026-11-17: "It's based on the build synergy, not any waves. Once they
get enough built in the same path with enough synergy they can ascend. All
gods need to work this way. Only after ascension should they get that final
game breaking ability and those abilities have to actually be worth it."

Candidate `ec8aa6a30` (commit.txt), measured from a `git archive` copy:
42514ea5d (gate: class + payoff + 4 path abilities + 2 discovered path
synergies; no wave/day floor; deeds off), 600989885 (bot drafts synergy
partners, no deed work), 5d37165cd (bot practises held synergy legs),
ec8aa6a30 (five final powers strengthened).

Command (raw `scorecard-bg64.json.gz`, log `scorecard-bg64.log`):
`SIM_LANDING=varied SEEDS=190423-190486 POLICIES=reference DAYS=150 JOBS=20 node scripts/scorecard.js`

Comparison: `evidence/2026-11-16/whole-game/` (same seeds, reference bot,
the deed + wave-4/day-80 gate, before the deed and veteran bot work).

| reference, 64 runs | 2026-11-16 (deeds + floor) | **2026-11-17 (build gate)** |
|---|---|---|
| won | 55 (86%) | **60 (94%)** |
| villages lost | 0 | 0 |
| runs that reached godhood (player) | 15 | **24** |
| distinct gods | 5 | **7** |
| wave 5 reached | 58 | 61 |
| mean ended run (days) | 89 | 77 |
| full seats | 28 | 33 |
| doors at >= 5% of wins | 5 | 5 |

Gods (player): Shepherd 7, Apex Predator 6, Voice of the Relay 5, Living
Garden 2, Unkillable 2, All-Seeing 1, One-Person Army 1. Never: the Between,
Market God, Undying Ward.

## What blocks the rest
The bot's own gate snapshot at run end (ambition `ambGate.syn`): 2/2 or more
in 20 runs, 1/2 in 29, 0/2 in 15. Every run without a god is short on
synergies (37 synergies only, 3 synergies and kit). Class and payoff are met
everywhere. Bot practice and partner drafting (AMBITION_SYN, REF_PRACTICE)
are in; the remaining gap is which synergies a path's 6 slots can hold.

## Findings
1. Wins rose 86% -> 94%, further above the 35-60% band Steve set for a strong
   player (STEVE-ANSWERS 2026-11-17). The game needs to get harder; that is
   the next lever change, measured on its own.
2. Runs ended earlier (89 -> 77 days, below the 80-120 target): godhood comes
   inside the run and the stronger powers end fights sooner.
3. `synergiesNeeded` 2 is a default, not a ruling ("enough synergy").

## Other proof in this round
- Phone receipts `evidence/2026-11-17/phone-frame-replay-{736,844}-r1.json`.
  A first 736 attempt in a fresh browser profile timed out waiting for the
  imported save's Load button before any stage (no receipt); the immediate
  rerun after a reload passed all 16 stages.
- Balance panel `evidence/2026-11-17/balance-neutral-panel-r1.json.gz`.

## Follow-up (4088dbf37): Refuses Death, deeds, villager gods
- Refuses Death (Phoenix + Second Wind) now counts for whoever ascended to
  the Unkillable (game.js synergyLegLevel); proven in
  test-ascension-final-power.js for the player and a villager, with controls.
- The character view's objective shows the path synergies still to find, not
  the deed (test-deed-hint.js).
- Villager gods, balance panel r1 (capable, risk-aware, socialite, winseek;
  64 runs): most villagers who were gods at once in a run: 0 in 50 runs, 1 in
  9, 2 in 2, 3 in 2, 4 in 1; mean 0.45 villagers ever a god per run. Steve:
  2-3 in one village, the player included, "isn't crazy".
- Proofs refreshed again: phone receipts r2, balance panel r2. Quick check
  403/0.
