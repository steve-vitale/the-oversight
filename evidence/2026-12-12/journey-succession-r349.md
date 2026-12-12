# journey-succession r349 — run note (lane B, leg 7 SUCCESSION)

**Ordinary-play convergence first: the organic number did not move.**
This leg is a forced-kill / shaped regime (scripted expedition kill
at day 41 on seeds that reach it, competent-policy successor life);
it does not measure national standing or wins, and nothing here is
proof the game is converging in ordinary play. One game change
landed: mourning-shape exhaustion fix [needs-eyes] (below).

Prereg: journey-succession-r349-prereg.md (band 118901–118908,
EARLY_KILL_DAY=40, POST_DAYS=70, frozen bars binding). Base
`641268753`; prereg commit `046b4ea87`; fix commit `af131e2df`.
Pilot 118901–118904 clean (exit 0, census rows present), full band
8/8 exit 0, anomalies 0/8. Registration took ~15 min queued under
sibling load; heartbeats repeatedly skipped on held registry lock
(hb loop running; lane lock held throughout).

## Verdicts (pre-registered)

- **Q1 mantle integrity: PASS.** MANTLE-FINE binding PASS: 23 bearer
  deaths, every one flipped same-day to a living successor, no
  skipped days (day-skips 0 on all 8 seeds), 1 held-briefly same-day
  cascade bearer. Successors playable through the sitting schedule:
  107 sittings.
- **Q2 MOURN-TEMPLATE village-window repeat: REPRODUCED (2 repeats),
  root-caused, fixed.** Servings 57, same-speaker repeats 0,
  village-window repeats 2: `opener:expect-fire` for Elena
  (Tariq d+7 → Katarina d+7, 118904) and `opener:owed-favor` for
  Abigail (Ava d+3 → Theo d+7, 118906). Instrumented replay of both
  seeds convicted the mechanism: **pool exhaustion** — by the
  repeat sitting every generic shape was already recorded for that
  dead (Elena 7th mourning ask, Abigail 6th; the 5-shape generic
  pool plus sickness line all served), so the r280 steer retry
  found no unserved candidate and the original pick repeated
  verbatim in another mouth. The documented last-resort gap is
  firing in ordinary driven play, not a corner case. (First
  hypothesis — blocked t2change ack killing retry alternates —
  was disproved by probe: convoSplitBeats keeps ack+line as one
  chunk/key.)
  **Fix [needs-eyes]** (`af131e2df`, src/js/convoTopics.js):
  (1) generic mourning pool 5→9, four new lines in the same
  grief-through-routine voice (save-seat, opinion, name-at-fire,
  washed-cup); (2) exhaustion fallback in topic2Ask repeats the
  STALEST recorded shape (oldest-first) instead of the pick's
  arbitrary repeat; (3) mournShapeRecord keeps served order as
  recency (move-to-end). Proof
  `scripts/test-journey-succession-r349-mourn-exhaustion.js`
  red→green (exhaust 12/12, control 11/11); r280 steer proof
  updated for pool size, all green; r306/r322/r333/r231 carried
  proofs green. Confirm panel: same band re-run, PREFIX=r349after
  (results below).
- **Q3 guards:** (a) engine-grief header read: 40 grief-live
  sittings, warm want-close 0, smiling-pool 0 — 0/0 holds.
  (b) NV English-closer sittings 0/4 — r333 verdict holds.
  (c) double-goodbye 2/107 (r341: 1/114), grief-live 0 — no return
  to stack levels. (d) mourning-by-name served (57 servings),
  LATELY-DISPLACER 0/1, MOURN-EXHAUST PASS, REL-BOND PASS 4/4,
  REL-VETERAN PASS 4/4, HABIT-COLLISION PASS, REL-WITNESS
  INSUFFICIENT-DATA (1 single-fresh draw, floor 3). DRY-CENSUS
  binding FAIL on 5 `other:` hits (pick=null, convo-dialogue
  want/closer lines dry-blocked: Javier d38, Brayden d52, Tariq
  d72, Emma d45+d47; 2 null-return silences) — new surface class
  vs r341, not this run's one blank; filed below.
- **Q4 people check:** full transcripts read (d+3/+7 samples, all
  4 NV sittings, WIT Javier 118901). Grief named and specific:
  Logan d+3 (118901) — "Minh owed me a favor. I keep thinking
  about collecting. Stupid." closing "They squeeze your arm once,
  and let you go." NV Fernanda (118907 d+45) reads human: gesture
  picks, one proud English word ("Water?"), ends "where language
  couldn't reach." Blemishes: the two Q2 repeats (fixed); Atlas
  d+3 (118902) grief-live sitting closes "A comfortable quiet
  settles. They smile a little" — census engine-smiling reads 0
  (pool classification), descriptive only.
- **Q5 census (plain words):** alive 3–12 per village at end,
  fallen 1–17, bearer deaths 1–5 (23 total; chain deaths beyond
  the first on 7/8 seeds), integration stage 3 everywhere, week-2
  dead-bearer mentions 4–7. 118903 nearly lost (3 alive, pantry 0,
  17 fallen) and succession still never broke.

## Confirm panel (same band, post-fix)

PREFIX=r349after, seeds 118901–118908, analyzer with the 4 new
shapes added to the scan. **MOURN-TEMPLATE binding PASS**: 61
servings, 0 village-window repeats, 0 same-speaker repeats (before:
57 servings, 2 repeats, FAIL). New shapes served in the wild
(washed-cup, save-seat, name-at-fire all appear). MANTLE-FINE PASS
(26 bearer deaths — count moved from 23 as the wider pool shifted
RNG draws downstream; every flip same-day, day-skips 0).
MOURN-EXHAUST PASS, REL-BOND PASS 4/4, REL-VETERAN PASS 2/2,
REL-WITNESS INSUFFICIENT-DATA (1 draw). DRY-CENSUS other-class 4
hits (was 5) — still binding FAIL, filed as next blank, unchanged
in kind. Census guards: engine-grief 0/0 over 42, NV English
closer 0/4, double-goodbye 2, speak_back picks 0/4 NV sittings.

**Adoption note (2026-12-12 07:00Z lane B run):** the r349
coordinator died with the ~05:52Z VM restart mid-confirm-panel
(seed 118908 stdout 0 bytes, analyzer/census crashed on it; lock
left held, heartbeat stale 64 min, no live process). This run
claimed the stale lock, re-ran seed 118908 post-fix on the same
code (`af131e2df`), re-ran analyzer+census for the full after
band, verified the exhaustion proof green (control 11/11, ALL
PASS), and completed closeout. No verdict was re-scored; the
confirm numbers above are from the completed band.

## Reachable / fun / winnable

Succession is reachable organically (organic first deaths before
the scripted kill on 118904 d27 sickness; chain deaths on 7/8
seeds), the mantle pass is legible and same-day, and the
successor's life is textured. Fun: grief beats close at the right
temperature; the exhaustion repeat was the audible seam and now
has both more words and a stalest-first fallback. Winnable: not
this leg's question; no succession-side blocker found.

## Telemetry

2 LOUD, both the known SUM-vs-MEAN artifact, baseline NOT rolled:
`deaths.bearer` baseline 7.6 -> current 23 (sum over 8 files;
per-seed mean 2.875), `census.fallen` 14.3 -> 49 (mean 6.125).
Full output in `journey-succession-r349-telemetry.txt`.

## Metric review

- MOURN-TEMPLATE bar did its job twice (r341 fail → watch → r349
  reproduced with mechanism). Pool-size is now part of the
  discipline: 9 generics exhaust at the 10th ask about one dead;
  oldest-first bounds the repeat to the stalest shape. Keep the
  same analyzer bar; new shapes are in the scan from this run.
- DRY-CENSUS `other:` class (5 hits, pick=null) is a new surface:
  want/closer lines in convo-dialogue dry-blocking with no pick
  recorded. Next succession blank candidate, or social-life leg's
  — it is not mourning-specific.
- speak_back NV still supply-bound (0 picks/4 NV sittings again);
  needs exposure-building driver. REL-WITNESS still
  insufficient-data. Next blanks in order: (1) DRY other-class
  want/closer blocks; (2) speak_back NV with exposure driver;
  (3) interpreter carrying party beats (descriptive, r341).
