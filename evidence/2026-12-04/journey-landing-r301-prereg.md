# Journey landing r301 — prereg (Lane A, leg 0)

Run: playtest-20261204T2006Z. Leg 0 landing, horizon DAYS=28 (days 1–14
judged, horizon d28). Base master `f539fec55` (r300 tip). Rotation read
`0`; closeout writes `0→1`. Worktree `journey-landing`, branch
`journey-landing`.

Registration note: first registration attempt was killed by my own
300s timeout wrapper mid-checkout (partial tree, branch == master, no
registry entry). Partial tree removed, metadata pruned, branch deleted,
re-registered without a timeout wrapper. No work lost; main tree clean
throughout.

## Why this run / what changed since r297 (last landing band)
Landing-relevant src/js landings since r297 (1422–1431, Q1 GO):
PARTYSTART on by default (`aec3732de`, companions fight from round 1),
holder-death moot-close + favor-end sitting (r299 `61eecf06b`), grief
opener owns reply / invite held (r300 `a1d8e9d06`). TIERSTRIKE is
env-gated OFF by default, so it should not move this leg. This is the
first landing band under PARTYSTART-on + the grief fix.

## Questions
1. Q1 GO re-check on a fresh band with current master: does the landing
   leg still play end to end (alive, System contact, contests fire and
   close, no new defect class)?
2. PARTYSTART early read (descriptive, fresh band, NOT paired): party
   offers/picks/accepts (r297: offered 8, picks 8, accepted 4 — first
   band with accepts, pre-PARTYSTART-default), fights, villager deaths,
   monster kills vs r297 (12 fights, 14 deaths, 387 kills). No GO bar;
   a collapse in survival or a fight-count explosion is the finding.
3. GRIEF-OPENER read: grief sittings in transcripts open on grief and
   offer comfort/empathize choices, with no pending invite spoken as a
   second opener (r300 defect shape). Bar: 0 derailed grief openers in
   the people-check read.
4. Carried watches: away-guard share of spoken favors (r297: 9/31,
   29%); thin-pantry pattern (r297: 4/10 under 1,200 kcal/person at
   d28); strict favor-orphan rate (r297: 2/36, functional 0/36);
   sickness-naming (cause-only "sickness"); "Just... talk" opener
   frequency (r297: 10 sittings); want-mismatch sittings (r297: 4).

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the ledger (open
  entry + a participant death joined to it). Bar 0. r297: 0.
- M-PR2 (re-scoped r289): every contest-death autopsy with context
  LEDGER has non-null contestOutcome, scoped to participant deaths OR
  ended contests. Bar 0 nulls. r297: 0.
- Stay-green watches (carried r62/r158/r284/r289/r291/r297): System
  contact <= d10; 0 starvation deaths; villages alive at d28 unless
  killed by contest/monster (death-aware, +10d tail max); scholar
  deaths <= 2; mantle latency <= 2; 0 pocket fights; zero-DMG
  refused-turns 0; commit-offer <= 15%; HEED-V 0; plenty-voice present.

## Seeds / policies
- Pilot: seeds 1432–1434 (3 seeds), DAYS=28, competent verbatim. If the
  pilot does not play (no System contact, FATALs, villages dead early),
  stop and document — do not burn the full band.
- Full panel (only if pilot plays): seeds 1432–1441, competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off (probe
  answered r297; not re-run).
- Seed band freshness: 1432–1441. Searched all preregs under evidence/
  (`grep -rln "1432" evidence/ --include="*prereg*"`: one hit,
  sim-spearlead-a-prereg.md line 44, a villager-brain.js line number)
  and all *.md under evidence/ for "1432–1441" / "1432-1441" /
  "seeds 1432" (no hits). Landing bands used: 1362–1371, 1372–1381,
  1382–1391, 1392–1401, 1402–1411, 1412–1421, 1422–1431 (r297).
  1432–1441 is the next fresh band.
- No src/js change planned. Any fix follows a panel finding, with a
  proof test (red → green) staged like the encounter.

## People check
Read full transcripts for at least two seeds: do villagers act like
people in the first fortnight (sense-testing law)? Specifically: grief
openers (Q3), away-guard refusals and whether the remedy is exercised,
"Just... talk" openers, want-mismatch sittings, ambush-victim grief
(r297 watch: ambush dead get procedure, monster dead get mourning).

## Verdicts
Reachable / fun / winnable for the landing leg, in plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r301-20261204.js (r297 driver verbatim
except header, default seeds 1432–1441, OUTDIR landing-r301-after;
WALK_ACCEPT block retained, off). Analyzers:
evidence/2026-12-04/journey-landing-r301-analyzers.sh (r297 script
verbatim except header). M-PR1 checker:
hidden_files/evidence/2026-11-28/mpr1-check-r291.py reused verbatim.
