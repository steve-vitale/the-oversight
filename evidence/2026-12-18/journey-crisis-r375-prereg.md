# Journey crisis r375 — PREREGISTRATION (Lane B, leg 6) — frozen before play

**Run:** `journey2-crisis-20261218T1800CST`, base `24099304a`
(worktree journey2-crisis registered from a stale Dec-12 branch,
fast-forwarded to master before any work; registry heartbeat
initially jammed by sibling lock contention, retry loop running).
**Canon read:** docs/CANON.md, docs/CONVERSATIONS.md (context-aware
openings priority), docs/MEASUREMENT.md §§9–15, r365 prereg+evidence.
Code read: conversation.js convoResumeOpener (fires in startConvo
ahead of convoOpening; talk-request/seed/table already gate it) and
convoOpening crisis-voice block (after talk request + table, before
seed; acute favor need urgency>=4 suppresses crisis).

## Leg question (binding)

r365 successor, frozen in its metric review: **crisis-voice resume
priority**. r365 confirm: 8 fresh-unvoiced defender/sheltered
sittings displaced, mostly by stale unfinished-thread resumes
(8–14d old) firing ahead of a fresh (1–2d) unvoiced defended/
mustered raid stamp. Fix shape proposed there: a fresh unvoiced
defended/mustered stamp (<=2d) outranks resume threads older than
the stamp; grief/table/talk-request/acute-need keep priority.

Judgment rule (frozen): grief / table / talk request / acute bodily
need outranking the raid is CORRECT people behavior — never force
raid over those. Fixable blank, if pilot confirms: stale resume
threads (older than the stamp) displacing a fresh unvoiced
defended/mustered stamp. Fix narrowly in convoResumeOpener
(restrict/suppress resume pool vs stamp age; no RNG change on the
common path), proof red->green with controls (newer thread still
resumes; talk request/table still lead; no-stamp resume unchanged).
If pilot displacement is all legitimate urgent topics, document
NO-FIX with adjudication and run confirm as replication.

Interesting iff: pilot shows the resume-displacement class, confirm
clears the bars below, OR any bar misses, OR people check finds a
worse coherence blank.

## Pre-registered metrics (binding, §14 — r365 metric-review shapes)

- **CRISIS-VOICE-REVISED:** confirm share >=0.80, denominator =
  defender/sheltered sittings with a fresh (<=2d) unvoiced
  defended/mustered stamp (the opener's actual decision);
  denominator reported, thin denominator (<8) flagged not re-scored.
  Mention regex raid/gorge/siege family, NO bare `crisis`.
  (Analyzer validated on r365 confirm corpus: 9/15 = 0.60, resume
  displacers at 4d/14d visible — instrument sees the class.)
- **STRANGER-LINE:** 0 adjudicated known-villager stranger openings.
- **LABEL-LEAK:** 0 leak lines in confirm transcripts.
- **NO-FABRICATION:** 0 adjudicated fabrication candidates.
- **S2-CORRECTED:** 0 candidates where letlie AND expose/vote picks
  occur for the same case in one sitting (parking vs deciding;
  expose->vote sequence is the case working, not a candidate).
  Case-sitting denominator reported.
- **Proof:** red pre-fix -> green post-fix for any src fix,
  observable opener lines, controls above.

Guardrails (watch, adjudicated): FIGHT-STALL, DOWNEDTWICE, M12,
DRY, C3b. A bar miss is NO-GO, never re-scored. Metric review
required in evidence note.

## Policy (frozen)

- Pilot **276101–276104** pre-fix, confirm **276105–276108**
  post-fix fresh, DAYCAP=150 (DAYS=150), death-aware, competent
  policy, ordinary unshaped villages. Freshness: candidate band
  272101–108 was taken (establishment r372); 273/274/275 bands
  claimed by deepening/scale/askflip preregs; whole-token grep
  `27610[1-8]` over evidence/ + scripts/ .md/.js = no hits.
  r375 number free in evidence/2026-12-18 + scripts.
- Driver/analyzer cloned from r365
  (`scripts/{journey,analyze}-crisis-r375-20261218.js`); disclosed
  instrument changes only: naming/ORIGINS (276101–108)/corpus
  paths, driver openThreads snapshot (read-only, pre-sitting),
  analyzer revised-denominator + displacement classification +
  S2-corrected block.
- Corpus: hidden_files `evidence/2026-12-18/crisis-r375-pilot/`
  and `crisis-r375-confirm/`; people check >=15 sittings in full,
  defender/sheltered + case sittings first. Village census plain
  words; reachable/fun/winnable; convergence honesty (ordinary
  national/table context only, no full-seat claim from this leg).
- Determinism spot-check one confirm seed. Telemetry vs
  `telemetry-baselines/crisis.json` (defendedFights); LOUD =
  investigate, baseline not rolled on NO-GO.
- Balanced panel: conversation opener priority only — no survival/
  balance claim, so no panel (justify again in evidence note).
- `[needs-eyes]` on dialogue/topic feel commits. No gating/
  win-price/toughness change. Perception law stands (own stamps
  only). No bump/push; merge ff-only to master locally, ship loop
  owns bump/push/live.
