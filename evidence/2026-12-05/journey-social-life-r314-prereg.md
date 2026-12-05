# Journey social life r314 — PRE-REGISTRATION (Lane B, 2026-12-05)

Run ID `playtest-loop-2-20261205T0955Z` (leg 5, r314 — r313 was taken by
Lane A scale during this run's worktree registration). Rotation-b read 5
at run start (social life); this run plays 5 and writes 6 at closeout.
Base at registration: master `f89afa68b` (journey-scale r313 note).
Prior Lane B social run: r297 (NO-GO on F5W only; TRAIL/M12/F6/M4/
OUTING all GO). This run builds the fix r297 named as next.

## Leg question

Does social life hold up across a full run — and does the r297-named
reframe dilution get FIXED: variants of one door-block requirement
share one escalation rung (per-`reasonKey` counting), while different
requirements still do not inherit each other's rung (the r283 lie stays
fixed)?

## Diagnosis (r297 people check, verified in code this run)

`src/js/convo-dialogue.js` favor-requirements reframe block: the rung
counter is `c._favorReqReframesByLine[rawReq]` (r297 Arm B). The
Haven-door block has 4 variant phrasings per pool (`favorblock`,
`favorpartner` in `src/js/convo-wants.js`, rotated by
`convoFavor*BlockLineCycle`). Per-raw-line counting fragments the rung:
presses 1–4 serve the 4 variants raw, presses 5–8 serve "As I said —"
×4 (one per variant), 9–12 "Like I said —" ×4 — the NPC's impatience
resets per wording while the words claim continuity. r297 corpus:
Elijah 45869 d66/d68–69, Olivia, Liam, Ingrid, Amina — never past
"Like I said" after 7+ presses.

Instrument validation (this run, before the panel): the new
DOOR-DILUTION tally (analyzer clone) run against the r297 corpus reads
**9 dilution sittings, 44 door reframe serves** — the signature is real
and countable. Dilution sitting = same reframe rung prefix served ≥2×
on variants of the same door pool in one sitting.

## Arm A: PER-REASONKEY REFRAME COUNTER (GAME, binding)

- `src/js/convo-dialogue.js`: counter key becomes
  `status.reasonKey || rawReq` (map renamed
  `_favorReqReframesByKey`; sitting reset in `src/js/conversation.js`
  updated to match). `_favorReqSaid` stays per raw line — the 4
  variants still serve raw first (r130 variety rotation preserved);
  from the first repeat on, variants of one pool climb ONE ladder:
  As → Like → Still → three-times → circles (the existing escKey
  spend-out already keys on reasonKey, unchanged).
- Lines without a reasonKey (food, wound care, forage-press result,
  the r283/r297 single-line blocks) keep the raw-line key — a
  different requirement's first repeat still serves "As I said",
  never "three times now" about a line heard once.
- Proof: `scripts/test-journey-social-life-r314-reframe-reasonkey-20261205.js`
  — staged food_share favor, partner out of reach (favorblock pool):
  9 requirements presses. Fixed: 4 distinct raw variants, then As,
  Like, Still, exactly one three-times (press 8), circles (press 9).
  RED on base: press 8 serves "As I said" (4th variant), press 9
  "Like I said", zero three-times. Control: move adjacent with no
  pack food — the new single-line block pressed 2× serves raw then
  "As I said", no second three-times (r283/r297 hold).

## Seed-band freshness (local_seed_band_freshness)

Chosen band **45877–45880**. Backup **45881–45884**.
- Word-boundary check (`git grep -w` over `evidence/*/*-prereg.md`):
  0 hits for each of 45877–45884.
- 45865–45868 reserved (r283 backup), 45869–45872 used (r297),
  45873–45876 reserved (r297 backup) — all skipped.

## Continuity panel (pilot = the panel; expand only if a bar is marginal)

- Fresh seeds 45877–45880, DAYCAP 140, driver/analyzer cloned from
  r297 (`scripts/journey-social-life-r314-20261205.js`,
  `scripts/analyze-journey-social-r314-20261205.js` + DOOR-DILUTION
  tally). Same M1–M12, B5, B6, F5/F6, outing tallies as r297.
- Panel runs on the FIXED code (proof GREEN before launch).
- Determinism: one seed re-run to a separate OUTDIR, JSONs diffed
  identical modulo the `ms` runtime field (r297 metric review).

## Metrics (binding)

- **DOOR-DILUTION:** 0 dilution sittings panel-wide (new; r297 corpus
  reads 9).
- **M12-NATIVE:** threeTimes maxPerSitting ≤ 1, sittings2plus = 0,
  exits ≥ 1 (unchanged — per-reasonKey must not re-open r283).
- **OUTING:** attempts ≥ 4. **TRAIL:** distinct ≥ 6, max recurrence
  ≤ 4. **F6:** dry 0. **F5W:** total ≥ 1 (bar stays; funnel reported).
- **M4-SPLIT:** conversational near-dup flags ≤ 12.
- WATCH: outing conversion ≥ 25%, moots, bonds, confessions,
  double-goodbye (r308 fix), grief-goodbye (r306 fix).

## Metric review (for the NEXT run)

- If DOOR-DILUTION reads 0 but doorReframeServes is 0, the panel
  never exercised the pool — insufficient-data, not GO; the proof is
  the evidence and the next panel re-checks.
- If M12 breaks, name the sitting from M12-SPLIT: same-pool climb
  (by design, max 1) vs cross-requirement inheritance (defect).
- F5W seed-lifetime design remains owed if funnel still reads 0
  settled; outing forage blocker remains the conversion question.

## Canon read

`docs/CANON.md` + `docs/CONVERSATIONS.md` (dialogue canon; replies
belong to the spoken exchange). No canon doc covers reframe ladders
specifically — the r21/r35/r195/r262/r297 comment chain in
convo-dialogue.js is the design record, preserved.

## Infra (pre-panel)

- Pre-flight: main tree clean, disk 47%, no lock existed. Lock
  `playtest-loop-2-20261205T0955Z` created 09:55Z. Reap SKIP
  (registry lock held elsewhere, fleet-wide contention).
- Registration queued ~20 min behind sim-seasoning-a under load
  16; tree `journey2-social` registered at `f89afa68b`, heartbeat
  landed, hbloop running (9-min cycle).
- Gate/closeout standard: proofs + standing conversation proofs,
  safe-commit in worktree, ff-merge, release, rotation 5→6, lock
  deleted same-call verified. Telemetry vs r297 ad-hoc baseline,
  not rolled without adjudication.
