# Journey leg DEEPENING — r312 run note (2026-12-05, Lane A)

## Run
Run `playtest-loop-20261205T0843Z`, leg 2 deepening, rotation 2→3 at
closeout. Base `67fd32515` (master moved to `b19df4982` during the
panel; branch rebased before merge). Prereg frozen before pilot:
hidden_files/evidence/2026-12-05/journey-deepening-r312-prereg.md.
FRESH band 109951–109958 (zero hits in preregs/journey notes, both
trees). Driver/analyzer r307 clones verbatim except tag/seeds/date
(diff-verified: 5 driver lines, 7 analyzer lines; probe seed
109959). No env levers set; driver sets no GEARACCESS/HOLDERLAUNCH/
REALARMOR line — defaults as shipped, i.e. first deepening panel
under COURT_ANSWER default-ON (HOST lead) + COUNTER_ANSWER ON.
Pilot 109951–953 clean (3/3 survived), panel 109954–958 exit 0,
analyzer exit 0 (1971 lines), telemetry quiet. INFRA: reaper skipped
(registry lock held by sibling sim-courtvoice-a registration, 6
consecutive skips per coordinator); this registration queued on the
registry flock behind it (~21 min total, detached setsid, never
killed); heartbeat loop setsid 600s, heartbeat fresh in registry.
Safe-commit index clobber struck on the instruments commit
(staged-deleted + untracked twins); repaired via ls-tree -r pipe,
completed status + diff clean.

## Verdicts (frozen bars)
- **Q1 WAVE-5 FACED: NO-GO on facing (0/8; GO bar ≥2/8).** Unlocked
  only 1/8 — 109956 unlock d98, never faced, survived d100 pop 7
  (r307: unlocked 2/8, faced 1/8 QUIET). Wave-4: 32 fights / 3 kills
  (r307 32/8 — same fight volume, kills halved+), banked2=1,
  scholar/player deaths 28 (r307 16), survival 8/8 (r307 7/8),
  w5 kills 0. The door barely opened this band and nobody walked
  through; villages lived, scholars paid.
- **Q1b HOLDER-DEATH MOOT-CLOSE: UNTESTED again** (fifth band).
  mootedCloses=0, strandedDays=0, overwrites=0 — but
  favorEndSittings=4 (r307: 0), so the sitting instrument now fires
  in the wild; the moot-close shape itself still never occurred.
- **Q2 STRANDED: GO (vacuous).** 0 stranded runs/dawns.
- **Q3 GROWTH-LINE: GO.** badLines=0, growthCalls=12, lineDays=12.
- **Q4 descriptive:** trios/quads 0 (17th straight run);
  departures 113, partyFights 551 (r307 156/699); bows equipped 22;
  trick learned rate 0.54 (r307 0.86), countered-12 still 0/8,
  w4 kills known 0/3; muster slain 2 titans, march slain 1;
  coalition reached10=5, stuck79=8 (r307 5/4 — reach held, stuck
  widened); exiles 0 panel-wide, no batching; warn-heed: warn_you
  heeded in 3 sittings, 1 unestablished, no engaged-unnamed shape;
  **double-goodbye 0/116 transcripts (r307 73/113, 65%)** —
  one-goodbye arbitration works; the 28 noClose transcripts each
  carry exactly one closing line instead, so no sitting ends mute.
  New-regime descriptives: final scale regional 8/8, national 0/8
  (court-answer default-ON did not lift this leg to national by
  d100); court answers given are NOT emitted by this analyzer or
  the per-seed JSON (only "nightcourt" the monster matches) — not
  invented here; second links: standingTrace maxlinks=3 on 4/8
  seeds, 0 on the other 4 — where links form they deepen past one,
  half the band forms none. Ladder opens/mints/holds 8/8, all five
  tracks minted 8/8. Trust strangerGains=0 (carried verdict).

## Village assessment (plain words)
All eight villages survived to day 100/101 with 65 people (pops
6–10), every one regional, none national. Three villages end
entirely grieving (109952 pop 8, 109956 pop 7, 109958 pop 6 — every
living person grieving); the healthy ones (109953, 109957) end
steady/grateful with deep plant knowledge (44–70 known). The one
wave-5 unlock, 109956, banked two wave-4 killers and opened the
door on day 98 — two days before the horizon — and never faced
what was behind it. Pairs still do all the fighting (551 party
fights, zero trios), scholars die and are replaced at nearly
double r307's rate (28), and knowledge spreads thinner this band
(learned 0.54) without ever reaching the 12-deep counter rung.

## People check — PASS with nits (3 full transcripts, day 80)
Francisco (109953, roofer, seek_taken): the taken-niece want is
specific and human ("Row on row of them, humming like a held
note"), the promise is engaged honestly, and the goodbye carries
the want forward ("If it answers — you'll tell me?") — best
sitting of the band. Boris (109952, blacksmith): earn-my-place arc
coheres across five exchanges and the smiling closer matches —
but the want never leaves stage 0/unestablished despite engaged
listening, so the bookkeeping undersells a good conversation.
Maisie (109951, glazier): "you've got opinions, right?" offers
only betrayal accept/decline, and accepting lands at a quiet trap
line — the r307 opener/scene mismatch persists; her first-week
exchange after that is genuinely good ("Shock's underrated").
Every sitting read ends with exactly one goodbye/closing line.

## Blank documented
(1) Wave-5 facing regressed to zero on the first court-answer-ON
band: unlock 1/8 at d98, faced 0/8, w4 kills 3 on 32 fights,
scholar deaths 28 — descriptive only, fresh band, no attribution;
the wall is back at the unlock, not past it. (2) Talk-opener/
betrayal-menu mismatch (Maisie, and Francisco's decline) — opener
promises opinions, menu offers a betrayal errand. (3) Boris-class
want bookkeeping: engaged listening, want stays unestablished.
No game change this run — none is a single-proof-test fix, and
(1) is a balance read that must not be tuned off one fresh band.

## Reachable / fun / winnable
Reachable: wave-5 door opened once, at the horizon's edge;
national not reached on this leg under court-answer ON. Fun:
villages live, grieve, promise, teach plants; anticlimax is the
unvisited door plus all-grieving end states. Winnable: still
stops at the threshold — 0 wave-5 faced/kills, trios never form,
counters never reach 12.

## Metric review
Q1 faced bar keeps distinguishing door-open from walked-through:
r307 QUIET (1 faced) → r312 NO-GO (0 faced, unlock d98) is a real
signal, not bar noise. Keep ≥2/8 faced; w5 kills stay secondary.
Q1b UNTESTED five bands — favorEndSittings finally fired (4), so
the instrument is live; a staged probe is still owed rather than
waiting for the wild shape. Double-goodbye watch can retire:
0/116 after arbitration, replaced by a noClose-with-closing-line
read that is healthy. Telemetry quiet (8 files, 4 metrics vs r192
baseline); baseline NOT rolled — first band of the court-answer
regime, prereg condition (quiet but regime-new; roll after a
second quiet band).

## Gate / closeout
No src/js change (driver + analyzer + this note). Syntax-checked;
pilot + panel + analyzer + telemetry are the evidence. Full gate
not run — no game code touched. Merged locally, pending ship; no
push/bump.
