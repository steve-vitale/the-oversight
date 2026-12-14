# Journey crisis r339 — PREREGISTRATION (Lane B, leg 6) — frozen before play

**Run:** oversight-playtest-loop-2, crisis leg r339. **Base:** master
`26322c847`. **Rotation-b:** read 6 (crisis); coordinator owns rotation
write. **Infra (coordinator pre-flight):** no prior lock, main clean,
disk 45%, reap done (7 dirty held trees LOUD, untouched), register
`journey2-crisis` took 2 attempts (first timed out 300s, rolled back
clean; second exit 0), heartbeat + hbloop running.
**Canon read:** repo AGENTS.md, docs/CANON.md manifest,
docs/CONVERSATIONS.md (relevant parts), docs/MEASUREMENT.md §§9–15,
evidence/2026-12-05/journey-crisis-r330.md + its prereg.
**Convergence framing (Steve Dec 8/9):** ordinary-play picture reported
plainly; shaped results never presented as convergence. No
voice/cosmetic-only arm as headline if a coherence defect is available.

## Leg question (binding)

Crisis leg on a FRESH band, competent policy, carried bars as regression
guards, r330's filed blanks as named candidates:

1. **S2 (r330 filed, primary):** mutually exclusive murder-case actions
   (expose → stay silent → vote guilty) all accepted sequentially in one
   sitting with no consequence and no ending (14631 d20). Does S2 recur —
   mutually exclusive case/stance actions accepted sequentially in one
   sitting without consequence/ending? Count candidates in pilot
   transcripts + adjudicate every candidate in full (sense-testing law).
2. **S1 crisis-voice metric (r330 metric-review item 5, adopted):**
   raid/gorge/siege/crisis mentions per defender/sheltered transcript;
   report count + denominator. This is measurement, not a voice build.
   S1 voice is fixed only if nothing else fires, disclosed why.
3. **Carried bars** from r330 as regression guards (below).
4. Village census + people check in full (sense-testing law): ≥15–20
   sittings across seeds, defender/sheltered + case sittings prioritized.

Interesting iff: S2 recurs (fix + proof red→green + same-seed confirm),
OR any carried bar misses (name mechanism, fix if fixable), OR people
check finds a worse coherence blank. Pilot clean on all → document, no
panel (§9 pilot-first), no substrate change without a firing instance.

## Pre-registered metrics (binding, §14)

- **S2-EXCLUSIVE:** 0 sittings where ≥2 mutually exclusive case/stance
  actions (expose / stay silent / vote guilty / vote innocent / accuse /
  clear, as offered in a murder-case sitting) are all accepted
  sequentially with no consequence, refusal, or ending. Candidates
  counted by analyzer scan (below) AND adjudicated in full transcripts;
  a candidate the transcript shows was refused/consequenced/ended is
  not a TRUE hit. ≥1 TRUE → fix decision.
- **CRISIS-VOICE (measurement, no pass bar):** mentions of
  raid/gorge/siege/crisis (case-insensitive, word-boundary stems) per
  defender/sheltered transcript; report total mentions, transcripts
  with ≥1 mention, and denominator. r330 baseline: crisis named once
  in 22 defender/sheltered sittings (people-check count).
- **FIGHT-STALL / SPLIT**: 0 stall-days (≥10 failed calls/day, fight
  and travel split as r330).
- **DOWNEDTWICE**: 0 duplicate groups; excluded multi-head succession
  lines counted and reported (r330 instrument, retained).
- **C3b-TRANSCRIPT**: 0 false settlements (TRUE adjudicated per r298
  rule) AND 0 fabricated closers (closer naming a thread with no
  same-topic beat in the sitting), adjudicated in full.
- **DRY** 0, **WRAP** 0 unmarked, **M12** 0, **fabricHits** 0.
- **GRIEF-RESUME**: generic resume lines counted + adjudicated;
  ≥1 empty/fabricated → fix decision.

## Policy (frozen)

- Pilot seeds **14641–14644** (Omaha / Wichita / Tulsa / Memphis),
  DAYCAP=150, death-aware, competent policy. Driver
  `scripts/journey-crisis-r339-20261211.js` cloned from
  `scripts/journey-crisis-r330-delayed-20261205.js` with r339 naming
  only + ORIGINS extended for the new band; analyzer
  `scripts/analyze-crisis-r339-20261211.js` cloned from the r330
  analyzer with naming + two disclosed instrument additions:
  (a) CRISIS-VOICE count over defender/sheltered transcript files;
  (b) S2 candidate scan (transcripts containing ≥2 distinct
  case-action markers) for manual adjudication. No other behavior
  change; bars unchanged.
- Freshness re-verified by worker: exact-token grep
  `\b1464[1-4]\b` over all `evidence/*/journey-*-prereg.md` +
  `evidence/*/sim-*-prereg.md` — no hits (grep exit 1, 2026-12-11).
- Corpus: hidden_files `evidence/2026-12-11/crisis-r339-pilot/`
  (r330 layout: per-seed JSON, transcript .txt, stderr logs,
  analyzer.log). People check: hidden_files
  `evidence/2026-12-11/journey-crisis-r339-peoplecheck.md`.
- If a fix lands: proof `scripts/test-journey-crisis-r339-*.js`
  red on pre-fix code → green after, relevant regressions,
  same-seed confirm re-run, bars re-judged on confirm corpus,
  per-seed pilot-vs-confirm comparison. `[needs-eyes]` if
  player-facing copy/feel changes.
- Gating freeze stands; no win price / deed gate / toughness tuning.
  Perception law stands (no roster-fed shortcuts). Encounter-gear
  rule for any staged fixture. No telemetry swap.

## Metric review (carried from r330)

1. DOWNEDTWICE exclusion: verified non-masking in r330; retained,
   excluded lines still counted/reported this run.
2. C3b fabricated-closer bucket: manual adjudication remains
   sufficient (0 closers in r330); no analyzer change.
3. FIGHT-STALL probes-per-call reporting: still owed (r318 item 3);
   instrument debt, not a bar change. Status this run: report if
   stall fires; otherwise remains filed.
4. Analyzer skip-empty guard: still owed. Status: unchanged unless
   an empty record appears this run, in which case name it.
5. Crisis-voice count metric: ADOPTED this run (above) per r330
   proposal — measurement only, no voice build unless S1 is the
   only firing blank and disclosed.
