# journey-succession r322 — PRE-REGISTER (lane B, leg 7 SUCCESSION, playtest leg)

**Run id:** `journey2-succession-20261205T1800Z` (lock run_id). Scheduled
Sat 2026-12-05 12:00 CST; coordinator started 17:55Z.
**Rotation read 7 → leg 7 SUCCESSION.** Rotation 7→4 at closeout with
read-back. Slug `journey2-succession`. Number r322 (r321 lane A deepening
landed during pre-flight; base rebased to master `c9547a839`).
**Pre-flight:** no lock existed (created 17:55Z), disk 48%, main tree
`git status --short` completed empty at 14c04230b, pull already-up-to-date.
Reap skipped (registry lock held by sibling). First registration timed
out at my own 600s wrapper mid-checkout (partial 12G evidence tree,
branch created, no registry entry); partial tree removed (own work only),
official `worktree-register.sh` retry succeeded exit 0 (~6 min), heartbeat
verified. Deviation noted, not hidden.
**Gating freeze stands** — no threshold/bar/price/gate change.
Perception law stands. Combat-play gate: no toughness/gear/ability
tuning. TEST WITH ENCOUNTER GEAR applies to staged fixtures.
**Canon read:** docs/CANON.md manifest; no dedicated succession canon doc
exists (grep: DESIGN.md succession-crisis lines only) — r306 run note +
prereg are the leg record. CONVERSATIONS.md carries no succession lines.

## Standing context

- **r306 succession (2026-12-04, band 118101–118108):** mantle integrity
  clean (18 handoffs, same-day, 0 defects); smiling closers after grief
  30/31 grief-live sittings → fixed in `convoMoodGoodbye` (quiet parting
  while grief live) [needs-eyes]. Filed next blanks: (1) farewell stack /
  double-goodbye 92/130; (2) want-close `"Good talk. I feel like I know
  you a little better now."` under live grief (16 grief-live servings,
  descriptive, outside r306 fix scope); (3) NV-sitting English mood
  goodbye, non-grief case; (4) mourning-template cross-village repetition.
- **Since r306:** r308 one-goodbye (want-close suppresses generic exit;
  mood goodbye only when no farewell spoke), r316 same-want coherence
  arbitration (double-goodbye fixed there), r321 NV double-gesture goodbye
  fixed. Blank (1) is therefore a GUARD this run, not the target.
- **Code read this run:** curious want `closeLine` (convo-wants.js)
  returns the warm want-close on `engaged` with no grief check — the same
  shape as the r306 defect, one beat earlier. `endConvo` exit pool keys
  grieving/scared; mood goodbye keys live grief (r306); want-close keys
  neither.

## Seeds

FRESH band **118301–118308**, probe 118309 reserved, not run.
Freshness: `git ls-files | grep 11830[1-9]` = 0 hits; `git grep -lw
11830[1-8]` over evidence/2026-12-04+05 md + docs md = 0 hits
(118201–118204 rejected — used by endgame r311). Band rejected if any
seed surfaces named before the panel.
Driver: r306 driver cloned rename-only (r306→r322, dates), analyzer
cloned likewise, census cloned + adapted (want-close binding, smiling
pools + double-goodbye guards). EARLY_KILL_DAY=40, POST_DAYS=70 (r306
regime), forced mantle chain as r306. Pilot 118301–118304 first; full 8
if pilot clean (driver exit 0, census rows present, anomalies 0).
Death-aware horizons: driver regime as preregistered; dead/scattered
village stops (+10d tail max), never ticked to fill the leg.

## Pre-registered questions

- **Q1 PLAYTEST (binding):** mantle integrity — every bearer death
  (organic + forced chain) gets a same-day successor, no skipped days,
  no double-mantle; successor playable (convos driven d+3/+7/+14/+30/
  +45/+53/+64). **Interesting iff any handoff defect, OR want-close-
  after-grief reproduced ≥2 sittings (Q2), OR new blocker class in the
  successor's life. Else QUIET.**
- **Q2 blank (2) census:** count the curious want-close warm line in
  sittings where grief is live (fresh person death ≤3d by absolute
  sitting day, WIT staging, or mourning served = village grief live —
  r306 classification, filename dplus never classifies). **Reproduced
  iff ≥2 grief-live sittings serve it.** Fix scope if reproduced: gate
  the want-close on live grief (quiet parting instead, same grief read
  as r306), proof test red→green, [needs-eyes]. One blank only.
- **Q3 guards (fail the run):** (a) grief-live smiling-pool sittings = 0
  (r306 gate holds on a fresh band); (b) mourning-by-name servings >0
  with no template repeats within a sitting; naming debate never
  displaces mourning (LATELY-DISPLACER 0); (c) double-goodbye count
  reported against r306's 92/130 (r308/r316 should have collapsed it —
  a return to stack levels fails the guard); (d) newcomer bonding by
  deadline, CAP-NC insufficient-data if supply again starves it.
- **Q4 people check:** read full transcripts (d+3/+7/+14 + WIT sittings);
  judge sense — successor feels purpose-made (items, choices, build),
  grief named, wants engage/deflect/resolve, closers match the room.
  Watches: want-close warmth after mourning, NV English closers,
  nested-quote glitches, mourning-shape repetition across villages.
- **Q5 census:** alive/fallen at end, deaths by cause, bonds formed,
  integration stage, week2 dead-bearer mentions.

## Fix scope

Exactly one blank (Q2 if reproduced; else document why not and file the
next). Proof test before/after (`scripts/test-journey-succession-r322-
*-20261205.js`, each case own process if staged). No lever, no tuning,
no gate change. Relevant existing suites + check.js --quick on the
worktree tip as time allows; pre-existing master failures adjudicated
by running the same test on master, not assumed.

## Metric review (carried + new)

- Want-close bar ≥2 sittings mirrors r306's smiling-closer bar: one
  could be a band-edge fluke; two on a fresh band is a mechanism, given
  the code read. r306 saw 16 grief-live servings descriptively, so the
  bar is conservative if the mechanism is unchanged.
- CAP-NC supplied 0 eligible draws at r306; newcomer arrival rate (2/8
  villages) is the binding constraint. This run judges arrival supply
  descriptively alongside bonding; widening the band is next run's call.
- REL-WITNESS split + WITNESS-CENSUS wording (r295 proposals) still
  owed; witness servings descriptive here, not re-scored.
- Telemetry: succession.json baseline; known SUM-vs-MEAN LOUD artifact
  (r291/r294/r295/r306) — investigate before any roll, do not roll on
  that artifact.
