# Journey social life r373 — PRE-REGISTRATION (Lane B, 2026-12-18)

Run ID `journey2-20261218T1955Z-r373-social` (leg 5, rotation-b read 5;
coordinator writes 6 at closeout, holds lock). Base `a0d82e432`
(master at registration; branch `journey2-social-r373`).
Prior social r363 (2026-12-12): NO-GO on F6 only — 1 dry line
(244106 Aroha, D-talk-request, "...Sorry, lost my train of
thought." after the player's orphaned shower-singing answer;
sayLine run-ledger/self-block fallback, primary personal-answer
beat ledger-blocked, exact ledger/primary not reproduced).
RESUME-WINDDOWN GO 0/157. Outing pooled 81 attempts, 20 kept,
24.7% conversion. Invite-template monotony unchanged (watch).
Double-goodbye 0 pilot / 2 confirm (Steve-call). Confessions
confront 20/10, identity 4/1. Bonds proposed 65 pilot / 108
confirm, villager-initiated.
Since r363, conversation-adjacent landings: crisis r365
stranger-line gate, succession r368 NV speak_back fix, endgame
r369 table-opener-owns-reply fix, seekflip defaults ON
(VETASK/SEEKCONTACT/SIGNWEIGHT/SEEKDECAY). Ordinary convergence
context: endgame r369 national 7/8, full priced/sat 1/8, lesser
won 6/8 — shaped/ordinary named there; this panel ordinary,
never shaped, tableDone is not a full-seat claim.

## Leg questions
Q1. F6: does the dry line recur on fresh ordinary villages
under current defaults — 0 in both panels? Any recurrence is
attributed from the full transcript to a named site/ledger
before any fix arm; no blind patch (r363 debt).
Q2. Do r363 carried bars hold under seekflip defaults +
stranger-line/NV/table-opener fixes?
Q3. Outing conversion pooled across both panels vs the ≥25%
watch (r363 metric review: pooled, not per-panel); attempts
and blocker split named.
Q4. Watches: invite-template, double-goodbye, confessions,
F5W, resume stubs, bonds, convergence context.

## Instrument (decided before panel)
Clone r363 driver+analyzer → r373 dated scripts. Changes only:
fresh seeds, OUTDIR evidence/2026-12-18, filenames/mode r373,
analyzer default DIR/RUN. Analyzer validated pre-panel on the
r363 corpus (ANALYZE_DIR=evidence/2026-12-12 ANALYZE_RUN=r363):
F6 dry=1, RESUME-WINDDOWN 0/157, RESUME-MISMATCH 0,
F5W total=4, outing 81/20 (24.7%), national/tableDone 6/8 —
matching the r363 evidence. Log:
journey-social-life-r373-analyzer-validation-r363.log.
No src/js change planned; a binding miss attributed to a named
site may open a fix arm with red→green proof (r353 precedent).
F6 instrument note: analyzer counts the exact dry line; the
full deflection pool is also scanned in the people check
(r353/r363 corpora: exact line was the only deflection serving,
0 and 1 respectively).

## Seeds
Pilot 270101–270104, confirm 270105–270108. Freshness checked
2026-12-18 before panel: word-boundary grep `27010[1-8]` over
tracked evidence/**/*prereg*.md + docs/ + scripts/ = 0 hits;
live sibling preregs under worktrees/*/evidence/2026-12-18 =
0 hits. Neighbour bands avoided: 267101–116 (sim-launchsupply-a
live claim), 268101+ (sim-capdampscreen-a live claim),
269101–116 (named in sim-opinionwarm-b prereg), 272101
(Lane A establishment r372 live claim; this run renumbered
r373 before any panel for that collision).

## Panel
Pilot 4 seeds DAYCAP 140 (death-aware: dead/scattered village
stops, +10d tail max), analyze, then confirm 4 fresh seeds,
same frozen bars. Policy: journey (socialite base + real
menu-driven conversations, outing-seek dawn arm). Determinism:
one confirm seed re-run to a separate OUTDIR, diff modulo ms.
People check: full transcripts — longest sitting per panel,
settled-opener, resume examples, bonds/confessions,
double-goodbye, any dry/deflection serving in context.
Village census plain words per seed.

## Metrics (binding, frozen before pilot)
Carried from r363, identical bars:
- F6 dry 0 both panels (Q1; r363 sole NO-GO)
- RESUME-WINDDOWN 0 both panels (keep binding one more panel
  per r363 metric review, then consider retiring to watch)
- RECAP-TAUT 0; M4-SPLIT conversational ≤12 panel-wide;
  DOOR-DILUTION dilution sittings 0 (serves reported);
  M12-NATIVE max≤1, sittings2plus 0, exits≥1;
  TRAIL distinct≥6, max recurrence ≤4; OUTING attempts ≥4;
  BLOCKED-FORAGE other 0; F5W ≥1;
  RESUME-MISMATCH confirm 0 (pilot >0 triggers fix arm).
Watch: outing attempts total + pooled conversion ≥25%,
favor-ask counts, invite-template repeats, double-goodbye,
confessions, bonds, resume stubs, deflection-pool servings,
convergence context (national/tableDone/alive, ordinary).

Interesting = any bar miss attributed to a named site with a
fix arm, or a watch moving sharply with mechanism named, or
social fabric visibly thinning/thickening under current
defaults.

## Canon
docs/CANON.md read (manifest); docs/CONVERSATIONS.md read;
docs/DIRECTIVES.md, docs/godpath/STEVE-ANSWERS.md,
docs/COHERENCE-SPINE.md, docs/ROADMAP.md (social grep),
docs/VILLAGER-BRAIN.md, docs/PEOPLE-JOURNAL.md, docs/KIN.md,
docs/PARTY.md, docs/SCALE.md, docs/TABLE.md read/grepped;
docs/MEASUREMENT.md §§9–12,14–15 per house standard.
Steve-call items not fixed: confession priority/rate,
finished-farewell/double-goodbye design, invite pool widening
(content work).

## Infra
Pre-flight: main tree clean, disk 53%, reaper SKIP (registry
lock held by live sibling registrations — completed stand-down,
no cleanup). git pull --ff-only already up to date.
Registration: first attempt (journey2-social-r372, 280s)
timed out in registry queue, no partial tree; renumbered r373
(Lane A live claim r372); second attempt (1500s) timed out
during checkout behind sim-healhands-b + journey-establishment
checkouts, partial dir self-removed, branch kept at master;
third attempt registered journey2-social-r373 at base
a0d82e432, heartbeat fresh, 10-min heartbeat loop running.
