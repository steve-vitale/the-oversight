# journey-succession r356 — PRE-REGISTER (lane B, leg 7 SUCCESSION)

**Run id:** `playtest-loop-2-20261212T1300Z`. Scheduled Sat
2026-12-12 07:00 CST. **Rotation read 7 → leg 7 SUCCESSION.**
Rotation 7→4 at closeout with read-back. Slug
`journey2-succession-r356`. Base master `0c82b48b1`.
**Pre-flight:** no lock existed (created 12:56Z), disk 57%, main
tree clean, pull already-up-to-date. Reap skipped (registry lock
held by sibling, 5 consecutive skips — holder was live sibling
registration, not stale). First registration attempt killed by my
own 280s timeout mid-checkout (empty dir, no registry entry);
branch deleted (tip == master, no commits), re-registered clean
in ~19 min under load ~15. Hb loop running every 480s.
**Gating freeze stands** — no threshold/bar/price/gate change.
Perception law stands. Combat-play gate: no tuning.
**Canon read:** docs/CANON.md manifest; no dedicated succession
canon doc (r306–r349 finding stands); docs/CONVERSATIONS.md is
the dialogue canon. docs/MEASUREMENT.md §9–12, §14–15.

## Standing context

- **r349 succession (band 118901–118908, earlier today):** mantle
  PASS (23 bearer deaths, all same-day flips); MOURN-TEMPLATE
  repeat reproduced (pool exhaustion), fixed [needs-eyes]
  `af131e2df` (pool 5→9 + stalest-first fallback), confirm band
  0 repeats. **DRY-CENSUS binding FAIL on 5 `other:` hits**
  (pick=null): convo-dialogue want/closer lines dry-blocking —
  Javier d38 / Brayden d52 (`dlg:help` nowant line "Honestly?
  I'm alright right now. Just good to talk.", sites
  convo-dialogue.js:721/1347/1392), Tariq d72 / Emma d45+d47
  (comfort-pool lines, site :581). Confirm band still 4.
  Metric review filed it as next blank #1: "DRY other-class
  want/closer blocks."
- **Code read this run (pre-pilot):** both sites pick via
  `convoPickCycle` (per-villager cycle; convoPick prefers
  run-ledger-unspoken lines but only as a preference — if every
  fresh pool line is in the 48-entry run ledger, it returns a
  blocked line) and emit via `sayLine` with no wouldBlock retry
  and no alternate. The nowant pool has 2 lines; the comfort
  pool 7. A line another villager said recently therefore dries
  to "...Sorry, lost my train of thought." as the answer to
  "How can I help?" / as the comfort response — a non-sequitur
  at the exact beat where the NPC should respond to the player.
  The F4c guard (r224) already does wouldBlock→fallback at the
  dlg:help favor path, but its fallback is the same 2-line
  nowant pool, itself unguarded.
- Crisis r355 successor note (stranger-line on known villager,
  Piper d57) carried as descriptive census only — not this
  run's blank.

## Seeds

FRESH band **231101–231108**, probe 231109 reserved, not run.
Freshness: no `23110[1-8]` in Dec 11–12 preregs (grep clean,
including sibling lanes' live preregs per r355 metric review).
Driver/analyzer/census cloned from r349 (PREFIX default r356,
rename-only). EARLY_KILL_DAY=40, POST_DAYS=70 (r306–r349
regime). Pilot 231101–231104 first; full 8 if pilot clean
(driver exit 0, census rows present, anomalies 0).
Death-aware horizons as r349.

## Pre-registered questions

- **Q1 PLAYTEST (binding):** mantle integrity — every bearer
  death gets a same-day successor, no skipped days, no
  double-mantle; successor playable through the sitting
  schedule. **Interesting iff any handoff defect, OR Q2
  reproduced, OR new blocker class in the successor's life.
  Else QUIET.**
- **Q2 blank (r349 metric-review #1) census:** DRY-CENSUS
  `other:`-class dry hits (pick=null want/closer blocks) on the
  carried analyzer bar. **Reproduced iff ≥1 other-class hit on
  the full band.** Fix scope if reproduced: close the hole at
  the convicted site(s) so a pooled want/closer response never
  dries while an unblocked pool line exists, and never dries
  even when the whole pool is ledger-blocked (honest alternate
  or grammar exemption, whichever the mechanism evidence
  supports — decided from the actual hits, not in advance);
  proof test red→green, [needs-eyes]. One blank only. If 0
  hits: PASS on this band, no fix, blank stays a watch (one
  clean band does not prove the hole closed — r349 fired 5).
- **Q3 guards (fail the run):** (a) MOURN-TEMPLATE 0 repeats
  (r349 fix holds on a fresh band); (b) engine-grief header
  sittings serve 0 warm want-close and 0 smiling-pool closers;
  (c) NV English-closer sittings 0; (d) double-goodbye reported
  vs r349's 2/107 — a return to stack levels fails;
  (e) MANTLE-FINE binding PASS; binding-class DRY hits 0.
- **Q4 people check:** read full transcripts (d+3/+7/+14 + WIT
  + every NV sitting + every sitting containing a dry hit);
  successor purpose-made, grief named, wants
  engage/deflect/resolve, closers match the room and the
  language. Stranger-line-on-known-villager counted
  descriptively (crisis r355 successor).
- **Q5 census:** alive/fallen at end, bearer deaths,
  integration stage, week2 dead-bearer deaths. Ordinary-play
  convergence stated plainly first in the run note
  (shaped/forced-kill regime named as such; this leg does not
  measure national/win).

## Fix scope

Exactly one blank (Q2 if reproduced; else document and file
next). Proof test before/after; confirm panel = same band
re-run post-fix (PREFIX=r356after), per-seed records compared.
No lever, no tuning, no gate change. Relevant existing suites
(r349 mourn-exhaustion proof, r280 steer proof, conversation
coherence) + check.js subset as time allows; pre-existing
failures adjudicated against master.

## Metric review (carried)

- DRY-CENSUS bar carried unchanged — zero dry lines; `other:`
  is a named class now, not a surprise.
- MOURN-TEMPLATE: r349 confirm PASS; this band is the fresh
  watch.
- speak_back NV still supply-bound; REL-WITNESS still
  insufficient-data. Not this run's blank.
- Telemetry: succession.json baseline; known SUM-vs-MEAN LOUD
  artifact — investigate before any roll, do not roll on it.
