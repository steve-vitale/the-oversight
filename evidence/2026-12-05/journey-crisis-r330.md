# Journey crisis r330 — run note (Lane B, leg 6)

**Adoption disclosure:** the 22:55Z occurrence played the pilot, got the
people check, wrote the fix + proof, and died mid-confirm (last edit
23:46Z; heartbeat loop only after that, registry-lock failures in its
log). The 00:55Z occurrence verified no live worker (subagent list: no
active playtest-loop-2 child; heartbeat 27 min stale; lock 2h old),
took stale-lock recovery, and finished the run in the same tree:
proof red→green re-verified, confirm corpus completed, this note.
Rotation-b 6 → 7.

**Base:** master `ad7c66bcd` (prereg `67b56138a`). Pilot seeds
14631–14634, DAYCAP=150, competent policy, corpus
hidden_files `evidence/2026-12-05/crisis-r330-pilot/` (+ `-confirm/`).

## Verdict

Carried bars all GO; the two r318 filed defects did NOT recur; one
people-check blank (S3) fixed and wild-confirmed. No panel (§9
pilot-first: nothing in the prereg's interesting-iff fired except the
people-check blank, which is fixed + confirmed on identical seeds).

## Pre-registered bars (pilot, analyzer.log; confirm identical)

- FIGHT-STALL / SPLIT: 0 stall-days — GO. The altClose probe-burn
  lever stays filed (no firing instance; prereg forbade building it
  on a stall-clean pilot unless grief also clean + time — S3 took
  the blank slot instead, disclosed).
- DOWNEDTWICE: 0 duplicate groups, 0 goes-down lines — GO (the new
  multi-head exclusion masked nothing; no excluded lines fired).
- C3b-TRANSCRIPT: settledLines 2 (1 negation "Nobody's settled it",
  1 vote "Counted."), closer 0, true 0 — GO. **GRIEF-CLOSER did not
  recur**: no fabricated "grief, settled" closer in 30 transcripts.
- DRY 0, WRAP 0 unmarked (30/30 marked), M12 0 repeats,
  fabricHits 0 — GO.
- GRIEF-RESUME: no generic resume line in analyzer or people check
  (22 transcripts read in full; "pick this up later" filler noted
  as minor m3, not a resume of a named thread).

## Village census (plain words)

Four villages, all game-over at day 88–91 (the wave clock, not
extinction): three end with 8 alive and a pantry (33,809 / 2,950 /
4,275 kcal), the fourth (14634 Charleston) scatters to 1 alive,
pantry 0. Raids 5–8 per village, gorge nights 40–104, sortie fights
42 panel-wide; first win-plan day 7–9 everywhere. Medic duty held
by a named living holder in the three surviving villages (Amina,
Vasyl, Oliver; ability cures firing, e.g. 15 on 14631). Deaths are
combat-shaped (monster/contest/wild corpses named in census), not
starvation-shaped except the scattered village. Crisis content is
reachable and constant; nobody is winning from here — these villages
end at the clock with people alive, which is the known wall, not a
crisis-leg defect.

## People check (22 transcripts, seeds 14631–14633, in full)

FAIL-with-nits as crisis sittings, pass as people (full report:
hidden_files `journey-crisis-r330-peoplecheck.md`). Memory, grief
with names, concrete wants, refusals with cost, endings that owe —
all real. The crisis itself is named once in 22 defender/sheltered
sittings (S1, filed as next blank: crisis voice into
defender/sheltered openings). S2 filed: mutually exclusive murder-
case actions (expose → stay silent → vote guilty) all accepted in
one sitting with no ending (14631 d20). Moderates filed: functional
false closure by dismissal (M1), trap-line secret re-revealed
verbatim (M2), recap anchor never updates (M3), canned answer to a
different question incl. the table ignored (M4), confession with no
consequence amid botany (M5).

## Blank filled — S3 door-block person (src change)

The Haven-door adjacency block was spoken inside a live sitting, face
to face with the favor's recipient, in third person about that same
person: "You need to be right next to them, same side of the Haven
door, to help." (14631 d59 Maureen; also 14632 d28 Priya "your
partner's side… next to them", 14633 d53 Peter "Move next to them").
The recipient IS the speaker. Fix in `src/js/convo-wants.js`: the
display-cycle helpers (live sitting only) now serve a first-person
pool ("Move next to me, on the same side of the Haven door, to
help."); the hash helpers behind journal/menuKey keep the
third-person pools byte-identical. Rotation guarantee unchanged.

- Proof `scripts/test-journey-crisis-r330-doorblock-person-20261205.js`:
  red 4/7 on pre-fix `convo-wants.js` (them/their/partner lines
  served), green 7/7 after. Re-verified by the adopting run.
- Regression `test-journey-deepening-r130-favor-rotation`: 18/18
  (two assertions updated to the first-person display pool; journal
  contract assertions unchanged).
- Same-seed confirm (14631–14634 re-run): all 5 NPC-spoken door
  lines now first-person at identical sites; journal/probe
  third-person lines unchanged; per-seed records byte-identical to
  pilot (days/alive/pantry/raids all equal); analyzer bars identical
  GO. Telemetry: quiet (defendedFights, 4 files, no LOUD lines;
  baseline not rolled).

## Reachable / fun / winnable

Reachable: yes — raids, gorge, sorties, defender/sheltered sittings
all fire constantly. Fun: the people carry it; the crisis sittings
themselves under-sell the crisis (S1). Winnable: not from this leg's
evidence — villages survive to the clock, 3/4 with 8 alive, and lose
to time; that is the standing national/full-seat wall, unchanged.

## Metric review

1. DOWNEDTWICE exclusion: verified non-masking this run (0 lines).
2. C3b fabricated-closer bucket: 0 closers again; manual adjudication
   remains sufficient, no analyzer change proposed.
3. FIGHT-STALL probes-per-call reporting: still owed (r318 item 3);
   stall-clean pilots keep deferring it — file as instrument debt,
   not a bar change.
4. Analyzer skip-empty guard: still owed.
5. New: people-check S1 suggests a crisis-voice count (raid/gorge/
   siege mentions per defender/sheltered transcript) as a future
   prereg metric — propose for next crisis run, not retro-fitted here.
