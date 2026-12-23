# journey-succession r379 — PRE-REGISTER (lane B, leg 7 SUCCESSION)

**Run id:** `oversight-playtest-loop-2-20261219T035633Z`. Scheduled Fri
2026-12-18 22:00 CST. **Rotation read 7 → leg 7 SUCCESSION.**
Rotation 7→4 at closeout with read-back. Slug
`journey2-succession-r379`. Base master `7305f68d6` (moved from
`f3b9cfbda` during registration; sibling fullprice landing).
**Pre-flight:** no lock existed (created 03:56Z), disk 53%, main tree
clean (completed status), pull already-up-to-date. Reap SKIPPED —
registry lock held by sibling `sim-meddepart-b` registration checkout
(holder identified by pstree; 6th consecutive skip, ALERT noted, cleanup
stood down per protocol). First registration killed by a VM restart
(up 1 min at 04:11Z) mid-checkout: partial 17G tree, branch tip ==
master, no registry entry — deleted both, re-registered detached;
checkout of the 33G tree completed 04:26Z, heartbeat loop every 420s.
**Gating freeze stands** — no threshold/bar/price/gate change.
Perception law stands. Combat-play gate: no tuning.
**Canon read:** docs/CANON.md manifest; no dedicated succession canon
doc (standing finding); docs/CONVERSATIONS.md dialogue canon.
docs/MEASUREMENT.md §9–12, §14–15.

## Standing context

- **r368 succession (band 253101–253108, Dec 12):** mantle PASS both
  bands; NV speak_back English leak reproduced + fixed [needs-eyes],
  confirm clean. Metric-review next blanks in order: (1) witness-variant
  reach — REL-WITNESS positive arm FAIL 0/3 qualifying draws, witness
  sittings named the staged dead 3/3, witness-variant servings 0;
  (2) template audibility ("comfortable quiet" 41/116);
  (3) NV speak_back fresh-band watch.
- **Code read this run (pre-pilot):** the witness variant lives ONLY in
  the mourning opener pool (`t2gen_lately`, convoTopics.js): single-name
  pool = 9 generic templates + 2 witness lines (+2 bond, +2 veteran when
  those gates also hold); multi-name pool = 4 generic + 2 witness.
  Follow-up mourning pools (`t2fol_lately`) carry NO relationship
  variant. Pick is uniform over the fresh pool (`convoPick`,
  conversation.js). So a lone witness speaker serves the witness line
  with p ≈ 2/11 single-name (less if also bonded/veteran), 2/6
  multi-name — and the acute mourning window is 3 days, so most witness
  speakers get one draw. r368's 0/3 is exactly what dilution predicts
  (0.82³ ≈ 55%): the relationship-specific grief built in r232/r254 is
  structurally inaudible for the witness arm, whose supply is the
  thinnest. Bond/veteran arms PASS because their supply is larger, not
  because their share is bigger.

## Seeds

FRESH band **283101–283108**, probe 283109 reserved, not run.
Freshness: no `283101` in scripts/ docs/ evidence/2026-12-1*/*.md
(grep clean; 281101 rejected — claimed by sim-fullprice-a).
Driver/analyzer/census cloned from r368 (PREFIX default r379,
EVID_DATE default 2026-12-19). EARLY_KILL_DAY=40, POST_DAYS=70
(standing regime). Pilot 283101–283104 first; full 8 if pilot clean
(driver exit 0, census rows present, anomalies 0).
Death-aware horizons as r368.

## Pre-registered questions

- **Q1 PLAYTEST (binding):** mantle integrity — every bearer death
  gets a same-day successor, no skipped days, no double-mantle;
  successor playable through the sitting schedule. **Interesting iff
  any handoff defect, OR Q2 reproduced, OR new blocker class in the
  successor's life. Else QUIET.**
- **Q2 blank (r368 metric-review #1) witness-variant reach:** census
  verdict on the carried REL-WITNESS bar: qualifying single-fresh
  witness draws (analyzer witDraws) and witness-variant servings.
  **Reproduced iff draws ≥3 and servings = 0** (the r368 shape on a
  fresh band); **insufficient-data iff draws <3**. Separately, the
  mechanism is convicted by the code read above: if a staged proof
  (witness speaker, single-name fresh mourning) measures witness-line
  share of the opener pool ≤ 2/11 and serve rate over repeated fresh
  draws < 1/3, dilution is a design defect and fix scope opens
  regardless of band supply — the census bar judges the band, it does
  not acquit the mechanism. Fix scope if opened: relationship-variant
  lines (witness/bond/veteran) carry majority weight in the mourning
  opener pool when their gate holds, generics still reachable,
  non-relationship speakers byte-identical pool; multi-name witness
  arm weighted the same way. No new lines, no gate change, perception
  unchanged (gates already read live state only). Proof test
  red→green, [needs-eyes]. One blank only.
- **Q3 guards (fail the run):** (a) MOURN-TEMPLATE 0 repeats;
  (b) engine-grief sittings 0 warm want-close / 0 smiling closers;
  (c) NV English-closer sittings 0 + NV speak_back English 0
  (r368 fix fresh-band watch, blank #3); (d) double-goodbye on the
  census definition reported vs r368 3/116 — a return to stack levels
  fails; (e) MANTLE-FINE binding PASS; DRY-CENSUS other-class 0
  (r356 fix fresh-band watch). REL-BOND / REL-VETERAN descriptive.
- **Q4 people check:** read full transcripts (d+3/+7/+14 + WIT +
  every NV sitting + every sitting containing a dry hit);
  successor purpose-made, grief named, wants engage/deflect/
  resolve, closers match the room and the language.
  Stranger-line-on-known counted descriptively.
- **Q5 census:** alive/fallen at end, bearer deaths, integration
  stage. Ordinary-play convergence stated plainly first in the run
  note (shaped/forced-kill regime named as such; this leg does not
  measure national/win).

## Fix scope

Exactly one blank (Q2). Proof test before/after; confirm panel =
same band re-run post-fix (PREFIX=r379after), per-seed records
compared. No lever, no tuning, no gate change. Relevant existing
suites (r368 NV speakback proof, r356 dry-other proof, r349
mourn-exhaustion proof, conversation coherence) as time allows;
pre-existing failures adjudicated against master. Balanced panel:
none — opener-pool weighting only, no survival/balance claim;
panel would measure nothing this fix touches.

## Metric review (carried)

- REL-WITNESS: naming verified r368 (3/3); variant reach is this
  run's binding question. If fix lands, next succession run carries
  servings/draws ≥ 1/3 as the fresh-band watch bar.
- Template audibility ("comfortable quiet") stays blank #2, not
  touched this run.
- Telemetry: succession.json baseline; investigate any LOUD line
  before any roll, do not roll on a seed-count artifact
  (r368 SUM-vs-MEAN adjudication stands).
