# journey-succession r368 — PRE-REGISTER (lane B, leg 7 SUCCESSION)

**Run id:** `oversight-playtest-loop-2-20261212T235840Z`. Scheduled Sat
2026-12-12 18:00 CST. **Rotation read 7 → leg 7 SUCCESSION.**
Rotation 7→4 at closeout with read-back. Slug
`journey2-succession-r368`. Base master `03dcc2111`.
**Pre-flight:** no lock existed (created 23:58Z), disk 56%, main tree
clean (status completed empty after two timeout-empty inconclusive
reads under sibling load — not called clean until a completed run),
pull already-up-to-date, reap clean (active 10/16). First registration
attempt killed by my own 280s timeout mid-checkout (no registry entry,
branch tip == master, deleted); re-registered clean in background.
Heartbeat loop every 480s.
**Gating freeze stands** — no threshold/bar/price/gate change.
Perception law stands. Combat-play gate: no tuning.
**Canon read:** docs/CANON.md manifest; no dedicated succession canon
doc (standing finding); docs/CONVERSATIONS.md dialogue canon —
"Language. No shared language → the conversation is nonverbal
(gesture choices with varying outcomes). Partial → normal
conversation." docs/MEASUREMENT.md §9–12, §14–15.

## Standing context

- **r356 succession (band 231101–231108, earlier today):** mantle PASS
  both bands; DRY other-class reproduced (5) then fixed [needs-eyes]
  `54e13ad2e`, confirm 0. Metric-review next blanks in order:
  (1) NV speak_back English leak (Tomiris 231108 d44: speak_back in
  fluent English + English closer despite comm=none);
  (2) witness-beat naming verify; (3) template audibility.
  Double-goodbye definition drift (analyzer 2/107 vs human tail-read
  25/106) to reconcile before judging trend.
- **Transcript read this run (pre-pilot):** Tomiris d+3 sitting
  (comm=none, griefLive): NV gestures serve Russian + gesture
  narration correctly, then `[speak_back]` serves the elder branch
  quoted in fluent English — `"...What?"` … `"You meant."` — and the
  following `[goon]` serves `"Alright. Catch you later."` Neither
  line was in the r341 census pools.
- **Code read this run (pre-pilot):** `speakBack` (conversation.js)
  builds NPC reactions as quoted English at every exposure band
  (level/mid/low young/elder/prickly/default) with no commLevel,
  interpreter, or translator check. The player's attempt phrase is
  correctly in the NPC's tongue; the NPC's *correction* is quoted
  English even when the pair shares no language and no mediation
  exists — against CONVERSATIONS.md canon above. Partial comm or a
  live translator (stage 2) or an interpreter in the sitting would
  make quoted English legitimate; comm=none unmediated does not.
- **Instrument amendment (validated pre-pilot on r356 corpus):**
  census clone adds `"...What?"` to SPEAKBACK_EN and
  `"Alright. Catch you later."` to the NV leftexit pool. Re-run over
  r356 band: nvSpeakEnglishSittings 1 (2 lines), nvEnglishCloser 1,
  double-goodbye (census definition: ≥2 farewell lines among last 4
  NPC lines) 0 — reconciling r356's human 25/106 as a different,
  wider heuristic (circled-back epilogues), not a regression. The
  census definition is the binding one from this run.

## Seeds

FRESH band **253101–253108**, probe 253109 reserved, not run.
Freshness: no `253101` in evidence/ scripts/ docs/ (grep clean);
sibling live bands 249–252 claimed. Driver/analyzer/census cloned
from r356 (PREFIX default r368). EARLY_KILL_DAY=40, POST_DAYS=70
(standing regime). Pilot 253101–253104 first; full 8 if pilot clean
(driver exit 0, census rows present, anomalies 0).
Death-aware horizons as r356.

## Pre-registered questions

- **Q1 PLAYTEST (binding):** mantle integrity — every bearer death
  gets a same-day successor, no skipped days, no double-mantle;
  successor playable through the sitting schedule. **Interesting iff
  any handoff defect, OR Q2 reproduced, OR new blocker class in the
  successor's life. Else QUIET.**
- **Q2 blank (r356 metric-review #1) census:** NV speak_back
  English-coaching sittings on the amended census. **Census verdict
  on the carried r341 bar verbatim: reproduced iff ≥2 sittings;
  insufficient-data iff NV speak_back picks <3.** Separately, the
  mechanism is already convicted by code read + Tomiris transcript:
  if a staged proof (comm=none, unmediated, speakBack at low/mid/
  level exposure) serves quoted-English NPC reaction on current
  code, that is a canon defect and fix scope opens regardless of
  band supply — the census bar judges the band, it does not acquit
  the mechanism. Fix scope if opened: unmediated comm=none
  speakBack reactions render the correction in the NPC's tongue /
  gesture narration (no quoted fluent English), while partial/full
  comm, interpreter-present, and translator-stage-2 sittings keep
  today's lines byte-identical; the NV goon/closer leak fixed at
  its convicted site if it reproduces in proof or band. Proof test
  red→green, [needs-eyes]. One blank only.
- **Q3 guards (fail the run):** (a) MOURN-TEMPLATE 0 repeats;
  (b) engine-grief sittings 0 warm want-close / 0 smiling closers;
  (c) NV English-closer sittings 0 on amended census (post-fix
  confirm if fix lands); (d) double-goodbye on the census
  definition reported vs r356-corpus 0 — a return to stack levels
  fails; (e) MANTLE-FINE binding PASS; DRY-CENSUS other-class 0
  (r356 fix fresh-band watch). Witness-beat naming descriptive
  (r356 blank #2 verify, not binding).
- **Q4 people check:** read full transcripts (d+3/+7/+14 + WIT +
  every NV sitting + every sitting containing a dry hit);
  successor purpose-made, grief named, wants engage/deflect/
  resolve, closers match the room and the language.
  Stranger-line-on-known counted descriptively (crisis r365 fix
  fresh watch).
- **Q5 census:** alive/fallen at end, bearer deaths, integration
  stage, week2 dead-bearer deaths. Ordinary-play convergence
  stated plainly first in the run note (shaped/forced-kill regime
  named as such; this leg does not measure national/win).

## Fix scope

Exactly one blank (Q2). Proof test before/after; confirm panel =
same band re-run post-fix (PREFIX=r368after), per-seed records
compared. No lever, no tuning, no gate change. Relevant existing
suites (r356 dry-other proof, r349 mourn-exhaustion proof,
conversation coherence) + check.js subset as time allows;
pre-existing failures adjudicated against master.

## Metric review (carried)

- DRY-CENSUS bar carried unchanged — zero dry lines.
- MOURN-TEMPLATE: r356 confirm PASS; this band is the fresh watch.
- Double-goodbye: census definition binding from this run
  (reconciled above); human tail-read heuristic retired as a bar.
- Telemetry: succession.json baseline; investigate any LOUD line
  before any roll, do not roll on a seed-count artifact.
