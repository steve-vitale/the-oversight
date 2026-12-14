# journey-endgame r344 — PRE-REGISTER (lane B, leg 4 ENDGAME, playtest leg — no lever)

**Run id:** `playtest-loop-2-20261211T2255Z` (scheduled Fri
2026-12-11 17:00 CST). **Rotation read 4 → leg 4 ENDGAME**;
coordinator writes 4→5 at closeout.
**Base:** master `6e1eb19c1` at registration (bondvoice2-b NO-GO
opt-in over talkflip-b GO default-ON, scale r343, deepening r342,
succession r341, crisis r339). Pre-flight: no pre-existing Lane B
lock; lock created 2026-12-11T22:55:40Z; main tree clean; disk
51%; pull already up to date; reap skipped (registry lock held,
5 consecutive, LOUD — live holders verified: sim-bondflip-b
registering, journey-landing heartbeat); first register timed
out at 900s mid-checkout (25G partial, unregistered, removed +
branch deleted, no work lost), second register with longer cap.
Canon: docs/CANON.md manifest, docs/TABLE.md read. Worktree
`journey2-endgame` only; main tree untouched.
Run number r344: next after scale r343.

## Why this question, this leg

Scale r343 (ordinary, sit-allowed, base before talkflip landed):
national 0/8, full priced 0/8, lesser wins 8/8 sat d90–111,
SAT-LESSER 8/8, sub-cap skips 143/156 — national pre-empted by
the journey policy's d120 third-link guard, then by the d90 sit.
Hours later talkflip-b landed COMPETENT_TALK + RAISER_SEAT as
sim-policy DEFAULT-ON (pooled 16 paired, shaped/risk-aware
substrate: national 14/16 vs 0/16, full seat 4/16 vs 0). That
substrate is NOT the journey policy. This endgame panel is the
first ordinary journey-policy panel on the new default: does a
scholar who now sits down and answers raises move ordinary
villages to national / full seat before the lesser sit closes
the run, or does the journey policy's own sub-cap guard still
pre-empt formation upstream of the conversation?

Named plainly: talkflip changed the SIM BOT, not game src. A GO
here means the competent-player measurement now reaches the
endgame content ordinary play was missing; it is not by itself
proof a human player's villagers changed. A NO-GO names where
the journey policy still caps the village below what the game
allows.

## Seeds / instruments

FRESH **189101–189108**, probe 189109 reserved, not run.
Freshness before assignment: word-boundary grep for 189101–189109
over evidence/**/*.md + scripts/*.js zero hits; hidden_files
evidence 2026-12-11 zero hits (substring hits in old corpora JSON
are unrelated numbers, not seeds).
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware (endgame reachability horizon per
MEASUREMENT §10; sit/death truncates, +10d tail max in driver),
**no env levers set** — SITVERB, COMPETENT_TALK, RAISER_SEAT all
deleted in driver so shipped/policy defaults ON cannot be
overridden by shell env. BONDVOICE2 opt-in NOT set.
Driver/analyzer/proof cloned from r343 (tag/seeds/date + env
deletes only; node --check clean). EVIDIR =
hidden_files/evidence/2026-12-11. Pilot 189101–189103 first;
pilot gates: exit 0, census rows, residual 0, teleOnly 0,
booksClose. Full 8 run even if pilot quiet (taxonomy needs 8;
§9 deviation as r304–r343). Proof before panel: expect 195/195
(r343 count; explain any delta).

## Pre-registered questions (frozen bars)

- **Q1 PRIMARY — ordinary endgame convergence:** national-ever
  /8, full seat priced /8, sat /8 (lesser vs full named), won
  /8, lesser priced /8 + days, survival, w4 fights/kills, w5
  faced/kills. **GO (converging) iff ≥2/8 national OR ≥1/8 full
  priced. 1/8 national, 0 full = QUIET. 0/8 national AND 0/8
  full = NO-GO** — lesser wins alone do not move the headline.
  (Same bar as r343, deliberately: the substrate delta is the
  talk default, the judge does not move.)
- **Q2 mechanism taxonomy:** per-seed blocker class; second/
  third link day+road; raise-ledger split (subCap/notReady/
  linked/other) + last raise day; spoken-raise answered count
  (did talk-on actually fire in journey policy?); trios,
  departures, partyFights; tribute states; charter/trade bonds.
  If Q1 NO-GO with subCap skips still dominant, the guard — not
  conversation — is the named wall for the build arm.
- **Q3 guards (fail the run):** spoken-raise GO (≥1 properly
  answered, 0 not-offered-spoken), vetbar 0 disagreements,
  trap-line HOLD, betrayal-sibling HOLD, nod-loop HOLD, lesser
  priced ≥4/8.
- **Q4 people check:** read ALL transcripts (raise talks + day
  sittings); judge sense. Watches: double-goodbye (circled-back
  shape counted exactly), fabricated settled claims, orphaned
  second beats, NV nod-as-assertion + first-contact reset, NV
  outcome-language, raisevoice memory lines truthful where they
  appear, bondvoice default (old pool) sanity.
- **Q5 census:** plain words — who lived/died, w4/w5, veterans,
  tribute, guns, what was missing at the table.

## Fix scope

One blank: clear dialogue/engine defect → fix in src/js with
staged proof red→green + regressions, [needs-eyes] if feel.
Known Steve-call families (circled-back double-goodbye,
finished-farewell) documented, not unilaterally fixed. No lever,
no tuning, no gate/price change, no policy-default change
(that is a build-arm call with paired panel, §15).

## Metric review (carried)

Telemetry: endgame.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs. Regime changed (talk default ON) — investigate LOUD
lines, do not roll baseline on regime change.
