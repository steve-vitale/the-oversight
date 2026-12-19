# journey-succession r379 — RUN NOTE (lane B, leg 7 SUCCESSION)

**Adoption closeout 2026-12-19 06:55Z** (`oversight-playtest-loop-2-20261219T0655Z-adoption-r379`):
the original r379 run (lock 03:56Z) died before landing — prereg + fix
committed on `journey2-succession-r379`, full before/after corpus
untracked in its tree, heartbeat 55m stale, no live coordinator in ps.
Stale-lock recovery per protocol; this run verified and landed its work
rather than stranding it. Rotation 7→4 at closeout.

**Convergence first:** this leg does not measure national/win and moves
neither. Ordinary play unchanged by this run; the fix is dialogue
audibility only.

## Verdicts (band 283101–283108, before → after, same seeds)

- Q1 MANTLE-FINE binding PASS both arms: 17 bearer deaths, every one
  flipped same-day, 0 day-skips, 0 unexplained latency. Census: alive
  8–10, fallen 2–12, integration stage 3 on all 8 seeds.
- Q2 witness-variant reach: band did NOT reproduce r368's 0/3 —
  REL-WITNESS 1 serving / 3 draws both arms (Farid, "I saw Catalina go
  down…"). Fix scope opened on the prereg's mechanism arm instead:
  staged proof pre-fix serve 60/300 (2/11 pool share), post-fix 128/300
  single-name, 190/300 multi-name; stranger pool byte-identical (9
  generics). Proof re-run green at adoption (5/5 cases).
- REL-BOND FAIL→PASS: 0 servings on 6 qualifying convos → 2 (Jesse:
  "Eamon was my person at this fire…"; Abdul bond-knew). REL-VETERAN
  4→6 servings, PASS both. Relationship grief is now audible in the
  acute window instead of diluted 1-in-5.
- Q3 guards: MOURN-TEMPLATE PASS (46 servings, 0 repeats),
  MOURN-EXHAUST PASS, NV English-closer 0/4 and NV speak_back English
  0 (r368 fix holds on fresh band). **DRY-CENSUS binding FAIL both
  arms, pre-existing and unchanged by the fix:** 1 other-class dry hit
  (seed 283106 d72 Hind, pick=null) — carried as next blank, not
  introduced here (identical before/after).
- Q4 people check (adoption read): Farid WIT and Jesse d+30 full
  transcripts — grief named and relationship-specific, wants engage
  (water haul, company), closers match the room. PASS sample.

## Fix landed

`d8c905072` [needs-eyes]: witness/bond/veteran mourning variants enter
the opener pool 3x (convoTopics.js); convoPick dedupes by text so no
re-serving; generics still reachable; no-relationship pools unchanged.
No gate/price/threshold change. Balanced panel: none per prereg
(dialogue weighting only, no survival claim).

## Metric review

- REL-WITNESS/BOND/VETERAN: next succession run carries servings/draws
  ≥1/3 fresh-band watch (prereg).
- DRY other-class (Hind d72) is blank #1 next; template audibility
  ("comfortable quiet" — seen again in Farid transcript) blank #2.
- Telemetry: see telemetry log; LOUD lines adjudicated before any roll.
