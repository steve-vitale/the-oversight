# Journey crisis r355 — PREREGISTRATION (Lane B, leg 6) — frozen before play

**Run:** `playtest-loop-2-20261212T1055Z`, base `ea1eb8566`.
Rotation-b read 6 (crisis); stale-lock recovery (prior lock
08:55Z, heartbeat 09:53Z done-merged, no live process). Worktree
`journey2-crisis-r355` (plain `journey2-crisis` registration timed
out twice under registry contention and left a partial orphan dir;
direct-python registration under flock per AGENTS lesson).
**Canon read:** docs/CANON.md, r348 prereg + run note (direct
predecessor), r353 social note. Conversation/betrayal code read at
the two filed sites.

## Leg question (binding)

r348's filed next job, verbatim: **fix the "crisis" label leak +
S2 letlie/vote exclusivity, then re-measure on a fresh band.**
(1) LABEL-LEAK: `convoTopicLabel` base map has no `crisis` entry,
so the raw thread id is spoken as a topic noun ("Still on crisis",
"Good — crisis, settled", "talking about crisis"). Fix shape:
label `that raid` in the base map, plus stored-label mapping in
`convoThreadAbout` so old ledgers/saves carrying label `crisis`
also render honestly. (2) S2: `letlie` is offered while
`cs.trial.awaitingPlayerVote`, so a sitting can park the case
dormant and then vote guilty with no consequence between
(r348 confirm2, 14722 d10). Fix shape: suppress `letlie` while a
trial vote pends (the vote is the pending decision; parking
mid-vote is the incoherence). Handler-level guard if the menu
fix alone leaves a reachable path.

Interesting iff: pilot reproduces either blank, confirm clears
both with crisis-voice share held, OR any build bar misses, OR
people check finds a worse coherence blank. Pilot already clean
on both → still land proof-pinned fixes (mechanism is
deterministic in code), document wild absence honestly.

## Pre-registered metrics (binding, §14)

Build bars (verdict):
- **LABEL-LEAK:** 0 leak lines in confirm transcripts. Leak =
  `Still on crisis` / `about crisis` / `Good — crisis` /
  `crisis, settled` / `on crisis.` topic-noun shapes (analyzer
  regex, all transcripts, not only defender/sheltered).
- **S2-EXCLUSIVE:** 0 confirm sittings with ≥2 distinct
  expose/letlie/vote_guilty/vote_acquit picks, same case,
  adjudicated in full; case-sitting denominator reported. Zero
  case sittings = wild-insufficient, proof judges mechanism.
- **CRISIS-VOICE:** share ≥0.50, denominator ≥12 defender+
  sheltered confirm transcripts; regex WITHOUT bare `crisis`
  (r348 metric review 1 — the leak must not game the bar).
- **NO-FABRICATION:** 0 adjudicated fabrication candidates;
  stamp window widened to any prior stamp (r348 review 2).
- **Proof:** red pre-fix → green post-fix, observable lines/menu
  (label renders `that raid` incl. stored-label path; letlie
  absent while vote pends, present when no vote pends — control).

Substrate guardrails (watch, r348 review 6 split — reported,
adjudicated, verdict only if worse than pilot on same metric):
FIGHT-STALL/SPLIT, DOWNEDTWICE, C3b, DRY, WRAP, M12, fabricHits.

A build-bar miss is NO-GO, never re-scored. Metric review required.

## Policy (frozen)

- Pilot **228101–228104** pre-fix, confirm **228105–228108**
  post-fix fresh, DAYCAP=150, death-aware, competent policy,
  ordinary unshaped villages. Freshness: 228101/228105 absent
  from Dec 11–12 preregs and from live sibling SEEDS (225101 and
  226101 bands are in-flight siblings — avoided); range mentions
  in recent preregs checked, none covering 228xxx.
- Driver/analyzer cloned from r348; disclosed instrument changes:
  naming/ORIGINS/EVID, voice regex drops bare `crisis`, no-fab
  window any-prior-stamp, LABEL-LEAK counter, analyzer
  skip-empty guard (r348 review 5). Bars otherwise carried.
- Corpus: hidden_files `evidence/2026-12-12/crisis-r355-pilot/`
  and `crisis-r355-confirm/`; people check ≥15 sittings in full,
  defender/sheltered + case sittings first.
- Determinism spot-check one confirm seed. Telemetry vs
  `telemetry-baselines/crisis.json` (defendedFights); LOUD lines
  explained, baseline not rolled without verdict.
- `[needs-eyes]` on dialogue/menu feel. No gating/win-price/
  toughness change. Perception law stands. No bump/push.
