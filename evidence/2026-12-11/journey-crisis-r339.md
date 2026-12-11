# Journey crisis r339 — run note (Lane B, leg 6)

**Base:** master `26322c847` (prereg `97479a399`, instruments
`080ae8bec`, build `ab1e2c8ab`). Pilot seeds 14641–14644, DAYCAP=150,
competent policy, corpus hidden_files
`evidence/2026-12-11/crisis-r339-pilot/` (+ `-confirm/`), people check
hidden_files `evidence/2026-12-11/journey-crisis-r339-peoplecheck.md`.

## Verdict — ordinary play first

No convergence movement from this leg, said plainly: four ordinary,
unshaped villages all ended game-over at the wave clock (days 89–106)
with 6–11 alive; none reached national, none won. That is the known
wall, unchanged by this run. What this run did: S2 did not recur,
crisis-voice measured at zero, and one S2-family coherence defect
(press after the flip) was fixed and wild-confirmed. No panel (§9
pilot-first; the one firing blank is fixed + confirmed on identical
seeds).

## Pre-registered bars (pilot; confirm identical unless noted)

- **S2-EXCLUSIVE: 0 candidates — did not recur.** Only 3 case
  sittings fired (14642 d9/d10, 14644 d13); expose/letlie never
  picked, one lone vote_guilty. Menu code still co-offers
  expose/letlie/vote with no mutual exclusion — unfired, not fixed;
  filed for a band where bribery actually surfaces.
- **CRISIS-VOICE: 0 mentions / 29 defender+sheltered transcripts**
  (0 with ≥1 mention). r330 baseline was crisis named once in 22.
  S1 confirmed and worse; measurement only this run, voice build
  remains the filed next blank.
- FIGHT-STALL / SPLIT: 0 stall-days — GO.
- DOWNEDTWICE: 0 duplicate groups, 0 goes-down lines, 0 excluded
  multi-head lines — GO (exclusion masked nothing).
- C3b-TRANSCRIPT: settledLines 9 (negation 3, vote 1, closer 1,
  true 4), all adjudicated in the people check: 0 false settlements,
  0 fabricated closers — GO.
- DRY 0, WRAP 0 unmarked (29/29), M12 0 repeats, fabricHits 0 — GO.
- GRIEF-RESUME: no generic resume line; "pick this up later"
  wind-downs carry named threads nearby. No fix triggered.

## Village census (plain words)

- 14641 Omaha: game-over d106, 11 alive, pantry 27,450 kcal, 9
  raids, 98 gorge nights, 17 defended fights. Medic Patrick alive,
  31 ability cures. The strongest village of the four; still loses
  to the clock.
- 14642 Wichita: game-over d91, 7 alive, pantry 0, 7 raids, 18
  gorge nights, 15 defended. Medic Marcus alive. Hungry at the end.
- 14643 Tulsa: game-over d89, 8 alive, pantry 10,703, 7 raids, 24
  gorge nights, 16 defended. Medic Kwame (after Wren). Link
  proposal to Thornfield carried d54 — regional motion, not
  national.
- 14644 Memphis: game-over d92, 6 alive, pantry 5,295, 5 raids, 39
  gorge nights, 13 defended. Deaths monster-shaped (arena/wild/
  monster corpses), one dehydration.
- Panel: raids 5–9/village, gorge 179 nights, sortie fights 33,
  first win-plan day 5–11. Crisis content is constant and reachable;
  nobody is winning from here.

## People check (29 transcripts, all read in full)

Pass as people, fail as crisis sittings. Memory, grief with names,
concrete wants, endings that owe — real. Crisis named 0 times (S1).
Moderates filed: recap anchor never updates; invite refused then
accepted in one sitting; third-person thread labels face to face;
party naming narrates an absent suggester's grin; secret dropped
for botany then thanked for silence; water-favor math (9L need,
4L carried). Detail in the people-check file.

## Blank filled — press after the flip (src change)

14642 d9 Hana: press (crack) → press (no crack) → leniency approach
→ "They talked. Everything changes now" → press again → "Their
story holds — either it's true, or it's been rehearsed a lot." She
confessed; the game claimed her story held. Root cause:
`betrayalChoices` offered press for any accused interlocutor,
never checking `cs.flipped === vid` (approach/letlie already gate
on `!cs.flipped`). Fix in `src/js/betrayal.js`: press leaves the
flipped villager's menu (other accused keep it; refused approach
leaves flipped null so pressure-after-refusal stays legal), plus
an honest stale-pick handler line. `[needs-eyes]` on the commit.

- Proof `scripts/test-journey-crisis-r339-press-after-flip-20261211.js`:
  red 3 failures pre-fix (press offered post-flip; stale pick served
  "their story holds"), green ALL PASS after; lines sense-read.
- Regressions: r85 investigate-cold, break-social-r11,
  crisis-menu-cap all exit 0. `test-betrayal.js` exits 2 with a
  harness `Text is not defined` error — identical pre- and post-fix
  (verified by stashing the fix); pre-existing, not this change.
- Same-seed confirm (14641–14644 re-run): per-seed JSON records
  byte-identical to pilot (days/alive/pantry/raids/gorge/defended
  all equal — what must not change did not); only two transcripts
  differ, both 14642: d9 press-after-flip pick gone (driver took
  investigate instead, dig pool line 1), d10 investigate advances
  to pool line 2 in consequence. Bars identical GO; crisis-voice
  still 0/29; S2 still 0 candidates.
- Telemetry: quiet (defendedFights, 4 confirm files, no LOUD
  lines; baseline not rolled).

## Reachable / fun / winnable

Reachable: yes — raids, gorge, sorties, case sittings all fire.
Fun: the people carry it; the crisis sittings still never name the
crisis (0/29). Winnable: not from this leg's evidence — villages
survive to the clock and lose to time; national/full-seat wall
unchanged, no organic village moved toward it this run.

## Metric review

1. DOWNEDTWICE exclusion: non-masking again (0 lines, 0 excluded).
2. C3b fabricated-closer bucket: manual adjudication worked (9
   lines, 4 true + 1 closer all honest); no analyzer change.
3. FIGHT-STALL probes-per-call: still owed; stall-clean again.
4. Analyzer skip-empty guard: still owed; no empty record fired.
5. Crisis-voice metric: adopted and now has a number — 0/29. The
   metric is doing its job; it says S1 is the standing blank.
   Next crisis run should either build crisis voice into
   defender/sheltered openings or say why not. S2 needs a band
   where expose/letlie actually get offered+picked before its
   exclusivity can be judged in the wild; consider a case-sitting
   denominator alongside the candidate count.
