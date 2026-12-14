# Journey social life r363 — PRE-REGISTRATION (Lane B, 2026-12-12)

Run ID `playtest-loop-2-20261212T2059Z` (leg 5, rotation-b read 5;
coordinator writes 6 at closeout, holds lock). Base `643cf12e6`
(tradepeer-b evidence; tree adopted, see Infra). Prior social r353 (same day): GO every
binding bar pilot+confirm 219101–108; resume winddown-quote blank
found (34/181 resumes) and FIXED in convoSnippetIsRealBeat
[needs-eyes], proof 17/17, panels judged pre-fix. r353 metric
review debts carried here: (1) RESUME-WINDDOWN binding 0 — judge
the fix in the wild; (2) outing attempts collapsed 87/61 (r345) →
28/27 (r353) while conversion held ~25% — name why favors ask
less; (3) F5W confirm thin (1) — keep ≥1, watch trend;
(4) invite-template skeletons (3 skeletons serve every invite) —
watch only, no bar without a pool-widening lever.
Since r353: endgame r361 ordinary band national 6/8, global 6/8,
full priced/sat 0/8, lesser won 7/8 — convergence context only;
this panel ordinary, never shaped. People nits standing:
double-goodbye (Steve-call), confession identity supply thin
(Steve-call), NV reset/nod (endgame r361).

## Leg questions
Q1. RESUME-WINDDOWN: does the r353 fix hold in the wild — 0 resume
openers quoting a winddown/finished-farewell snippet, both panels?
Q2. Do r353 carried bars hold on fresh ordinary villages?
Q3. Outing attempts: still ~28/panel or recovering toward r345?
Attribute from the record (favor asks vs attempts vs kept).
Q4. Watches: invite-template, double-goodbye, confessions, F5W.

## Instrument (decided before panel)
Clone r353 driver+analyzer → r363 dated scripts. Changes only:
fresh seeds, filenames/mode r363, analyzer Arm G RESUME-WINDDOWN
classifier (resume line → quoted snippet → anchored winddown /
finished-farewell shapes mirroring the r353 fix regexes).
Arm G validated on r353 corpus BEFORE panel (ANALYZE_RUN=r353):
VALIDATED pre-panel: exactly 34/181 winddown quotes (18.8%),
matching the r353 people-check count; samples eyeballed true.
No src/js change planned; a binding miss attributed to a named
site may open a fix arm with red→green proof (r353 precedent).

## Seeds
Pilot 244101–244104, confirm 244105–244108. Freshness: word-
boundary grep `24410[1-8]` over evidence/**/*prereg*.md = 0 hits;
docs/ + scripts/*.md = 0 hits (checked 2026-12-12). Neighbour
bands 240101 (endgame r361), 242101 (landing/trade), 243101
(establishment r362) avoided.

## Panel
Pilot 4 seeds DAYCAP 140 (death-aware: dead village stops +10d
tail), analyze, then confirm 4 fresh seeds, same frozen bars.
Determinism: one confirm seed re-run to separate OUTDIR, diff
modulo ms. People check: full transcripts — longest sitting,
settled-opener, resume examples, bonds/confessions,
double-goodbye. Village census plain words per seed.

## Metrics (binding, frozen before pilot)
Carried from r353, identical bars, plus Arm G:
- RESUME-WINDDOWN 0 both panels (NEW, r353 metric review)
- RECAP-TAUT 0; M4-SPLIT conversational ≤12; DOOR-DILUTION
  dilution sittings 0 (serves reported); M12-NATIVE max≤1,
  sittings2plus 0, exits≥1; TRAIL distinct≥6, max recurrence ≤4;
  F6 dry 0; OUTING attempts ≥4; BLOCKED-FORAGE other 0; F5W ≥1;
  RESUME-MISMATCH confirm 0 (pilot >0 triggers fix arm).
Watch: outing attempts total + conversion ≥25%, favor-ask counts,
travel-did-not-arrive share, invite-template repeats,
double-goodbye, confessions, bonds, resume stubs, convergence
context (national/table/alive, ordinary — tableDone is not a
full-seat claim).

Interesting = any bar miss attributed to a named site with a fix
arm, or a watch moving sharply with mechanism named, or social
fabric visibly thinning/thickening under current defaults.

## Canon
docs/CANON.md read (manifest); docs/CONVERSATIONS.md read;
docs/MEASUREMENT.md §§9–12,14–15 per house standard. Steve-call
items not fixed: confession priority/rate, finished-farewell/
double-goodbye design, invite pool widening (content work).

## Infra (adoption)
Worktree registration for journey2-social-life timed out twice
(240s, then 900s) on the 16G+ evidence checkout under load; both
partial trees self-removed, branch left at master, no registry
entry. Adopted same-loop journey2-endgame tree instead (r361
merged+clean, left for reaper; heartbeat stale 18:52Z, no live
process; heartbeated 21:24Z, ff to master 643cf12e6). Commits
land on branch journey2-endgame; slug/branch mismatch is this
adoption, documented here and in the run note.
