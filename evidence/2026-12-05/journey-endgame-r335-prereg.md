# Journey endgame r335 — PRE-REGISTRATION (lane B, 2026-12-05)

Leg 4 (endgame). Rotation-b read 4 at run start; advances 4->5
(social life) at closeout ONLY after a verified landing.
Run id `oversight-playtest-loop-2-20261206T0255Z`; no lock present
at start, lock claimed 02:55:57Z. Run number r335 (r334 landing,
lane A, in flight at start; r333 succession / r332 scale landed).

Pre-flight: main `git status --short` CLEAN on a completed run;
disk 53% (fail line 85%); reap done (11/16 active, 9 dirty held
trees LOUD, none touched); `git pull --ff-only` already up to
date at 0e5ab3314. Worktree `journey2-endgame` registered at
0e5ab3314, heartbeat loop setsid 600s. SUBSTRATE: 0e5ab3314.
Note: orphan `journey2-4` tree (unregistered, everything staged
deleted) seen in worktree list — not ours, not touched.
Canon read: docs/CANON.md manifest, r326 run note + prereg.
Since r326, src deltas on this leg's surface: doorvoice (sitter
speaks at the door), trustvoice, succession NV party-menu fix,
pointertruth. This run asks whether the endgame window engages
on a fresh band under that substrate, and closes r326's two
filings with an owner check (below).

## Fresh band (local_seed_band_freshness)

Band **118601-118608** (8 seeds). Searched before assignment:
`git grep -w '11860[1-8]'` over evidence/**/*.md + scripts
(js/py/sh/md) — zero hits; `git ls-files | grep 11860[1-8]` —
zero hits. (Raw rg over evidence JSON corpora hits incidental
numbers inside data files; the md+scripts method is the r326
standard.) Neighbours 118401-118408 (r326), 118501-118508
(r333) distinct. FRESH.

## Questions (frozen)

- Q1 CHAIN + HANDOFF-CENSUS (primary, descriptive): Pass T
  verbatim from r326 (FULLSEAT=1 VETCOMMIT=1 CAPABLE_GREEDY=1
  ARMORYDRIVE=1 CAPABLE_VETGUARD=1 RELAYGREY=1 CAPSTONE=1
  BUYOUT=1 BUYOUT_EARLY=1 TRIBUTE_FIRST=1). Launches, wave-4+
  kills, living veterans, deedGate-ok days, tribute deliveries,
  full seat priced/taken, handoff presented/converted, per
  seed. Judged descriptively vs r326 (0/0/0 engagement, 4/4
  lesser, 9 handoff calls).
- Q2 W5-FACING: distinct wave-5 types faced per table seed;
  pooled 1/29 before this run.
- Q3 STALL FATES in days (UNBLOCK/REGRESSION/PERSIST).
- Q4 M25d (binding, bar <=1 bought-seed loss; pooled 3/36).
- Q5 PEOPLE CHECK, transcripts read in full: F1 namebeast,
  F2 betrayal amnesia, F3 invitation variety, double goodbye,
  grief smiling/want closer, M18/M18b ghost-say, ambient
  filler, full-shelves starvation.
- Q6 EPILOGUE BLEED owner check (r326 filing, binding):
  count SAY lines after the "You won" Oversight coda per
  transcript, classify each (corpse-loot / food / hunger /
  other). Owner hypothesis pre-registered from code read:
  runDays breaks on Game.over and app.js offers no nearby
  actions when over, so bleed = sim policy continuing its
  routine in the same call after the table resolves, through
  engine verbs lacking an over-guard (lootCorpse confirmed
  unguarded in corpses.js). Interesting finding = bleed
  reproduces (>=1 post-coda action line on >=1 seed) with a
  named unguarded verb; fix then is the smallest honest one
  (engine over-guard on the named verb(s), proof before/after,
  never mid-panel: fix lands after pilot scoring, before/after
  on a separate check). If bleed does not reproduce, filing
  stays open with the code-read owner verdict recorded.
- Q7 TABLE-SCRIPT CONVERGENCE (r326 filing, descriptive):
  diff the table sections across pilot seeds; count verbatim-
  shared lines vs seed-specific lines. No fix this run
  (design call); measure only.

## Panel plan (pilot-first)

Probe/analyzer cloned from r326 (`scripts/clone-endgame-r335.py`;
zero logic change beyond renames + PLAN entries). PILOT Pass T
118601-118604 (2 wavesnw + 2 waves). EXPAND to 118605-118608
iff >=1 handoff presented OR >=1 deedGate-ok day OR >=1 tribute
delivery OR >=1 full seat priced; else PILOT STOP, document,
move on. Death-aware horizon as probe implements.

Telemetry: baseline hidden_files/telemetry-baselines/endgame.json
(uw 22 / won 4 / peakVet 3, 5-seed pass-A sums). Pilot n=4 is
descriptive; LOUD lines adjudicated, baseline not rolled on a
pilot. Metric review at closeout: M20 days, peakVet, M25d,
W5 pooled, handoff census, M18b, F1/F2/F3, epilogue count.
