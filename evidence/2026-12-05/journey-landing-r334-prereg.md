# Journey landing r334 — prereg (Lane A, leg 0)

Run: playtest-20261206T0243Z-landing-r334. Scheduled Sat 2026-12-05
20:45 CST. Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon
d28). Base master `d99ce2c4f` (journey-succession r333 run note).
Rotation read `0`; closeout writes `0→1`. Worktree
`journey-landing`, branch `journey-landing`. Lock: no prior lock;
created 02:43Z. Pre-flight: main tree clean (0 files), disk 52%,
reap exit 0 (11/16 active; LOUD uncommitted warnings are sibling
trees, not touched). Registration ~10 min under sibling load;
heartbeat loop running (8-min cadence, setsid).

Canon read: docs/CANON.md, docs/CONVERSATIONS.md (head),
docs/DIRECTIVES.md (head), repo AGENTS.md. No new canon invented.

## Why this run / what changed since r329 (last landing band)
Landing-relevant landings since r329 (1492–1501, Q1 GO, confession
outcome 7/7 clean 0, finished-farewell bar FAIL 5 design-conflict,
NV fluent 0 untested, away remedy exercised 1/10 first non-zero):
- r333 succession fix: no English party naming/role menu in a
  no-shared-language sitting (partyConvoChoices + turn wrapper gate
  on nonverbal) — first landing band under it; NV party-menu leak
  is a new watch below.
- sim-doorvoice-a (door voice present/truthful) — descriptive.
- r330 establishment / r331 deepening / r332 scale: no landing src
  change expected; carried bars re-read on this band anyway.
- r329 metric review, binding on this prereg: "Bot-policy/
  affordance prereg now four bands overdue — next landing prereg
  should carry it as the question, not a watch." This run carries
  it as Q2. Finished-farewell: r329 said do not re-watch it drift
  another band — it is a Steve-call (mood parting after winddown
  farewell: house style vs one-goodbye); descriptive count only
  here, bar NOT re-adopted.

## Questions
1. Q1 GO re-check on a fresh band with current master: does landing
   still play end to end (alive, System contact, contests
   fire/close, no new defect class)?
2. CONFESSION OUTCOME as the question (r329 metric review): the
   pinned picker never took a `secret:` reply, so all 7 r329 opener
   confessions were walked away from at turn 0 (clean 0) even
   though the replies page first (r319 menu fix). Mechanism is
   located in the driver, not the game menu: pickChoice has no
   secret: branch (DEEPEN/ans/agree/react all miss, fallthrough
   leave). Fix under test is driver-only: R334 SECRET_PROBE
   (default ON, SECRET_PROBE=0 restores r329 picker; mourn/invite/
   link probe precedent) answers with a rotating
   promise/comfort/offer/silence reply, never deflect.
   **Binding bar: opener confessions outcome-derailed 0** (every
   opener confession where secret: replies are offered gets a
   secret: pick before any leave/naming overwrite), menu-derailed
   0 carried. If supply is 0, verdict is NO-OPPORTUNITY, not GO.
   People check judges whether the answered confessions now read
   as scenes (NPC wants something, reply engages it, ending
   resolves/plant/owe), not just that a pick fired.
3. NV under r333 + r323: fluent staged-beat English bar 0 carried
   (r329: 0, untested — no tellbeast/namebeast drawn); NEW English
   party naming/role menu in a commNone sitting bar 0 (r333 fix,
   first landing band); NV double-gesture descriptive (r329: 4/4,
   triple 0); auto-translate without a translate pick descriptive
   (r329: 2/4).
4. CLOSERS: unambiguous double-goodbye bar 0 carried (r329: 0,
   third band); smiling/warm closer on live/owed grief bar 0
   carried (r329: 0 clear + 2 borderline); finished-farewell +
   further closer and two-beat verbal descriptive only (Steve-call
   pending, r329: 5 clear / 11/13).
5. Carried watches: staged-beat seizure of stage-0 want sittings
   descriptive + betrayal-case seizure bar 0; thin pantry
   descriptive (r329 hungry 4/10, R66 HUNGRY slideSeeds 1);
   commit-offer residual ≤15% binding (r329: 8.3%, drifting up);
   away-guard both denominators + remedy exercised (r329: 10/31
   picks, remedy 1/10 first non-zero; Theo ×4 loop counter-shape);
   party invite supply + accepts (r329: 6 spoken, 3 accepts);
   ambush-line insertion count (r329: 22/130, incl. mourning +
   confessions); "Just talk" + stale "Day one" (r329: 5, 1 stale);
   unestablished split by depth (r329: 22/130, 2 deep — rise was
   confessions; expect fall if Q2 lands); closing over-claim
   (r329: 51/130); winddown-commit buried answers bar 0 (r329:
   0/8); scholar deaths split resolved vs unresolved-at-horizon;
   grant/prize voice reaching transcripts descriptive.

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the ledger
  (open entry + a participant death joined to it). Bar 0. r329: 0.
- M-PR2 (re-scoped r289): every contest-death autopsy with context
  LEDGER has non-null contestOutcome, scoped to participant deaths
  OR ended contests. Bar 0 nulls. r329: 0.
- Stay-green watches (carried): System contact <= d10; 0 starvation
  deaths; villages alive at d28 unless killed by contest/monster
  (death-aware, +10d tail max); resolved scholar deaths <= 2;
  mantle latency <= 2; 0 pocket fights; zero-DMG refused-turns 0;
  commit-offer residual <= 15%; HEED-V 0; plenty-voice present;
  confession menu-derail 0; confession outcome-derail 0 (NEW
  binding, Q2); unambiguous double-goodbye 0; NV fluent
  staged-beat speech 0; NV English party menu 0 (NEW, r333);
  smiling closer on live grief 0; betrayal-case seizure 0;
  winddown-commit buried answers 0.

## Seeds / policies
- Pilot: seeds 1522–1524 (3 seeds), DAYS=28, competent verbatim.
  If pilot does not play (no System contact, FATALs, early village
  death), stop and document.
- Full panel (only if pilot plays): seeds 1522–1531, competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off,
  SECRET_PROBE default ON.
- Seed freshness: 1502–1511 rejected (1502–1504 used by
  establishment r102–r108, Nov 5–6). Band 1522–1531 checked
  2026-12-05: git grep of evidence/*/*prereg*.md for seed mentions
  of 1522–1531 / band patterns — no hits (152x hits elsewhere are
  HP/line numbers, not seed bands).
- No src/js change planned except a contingent narrow fix under
  Q2/Q3/Q4 above. SECRET_PROBE is driver-only tooling. Any src fix
  follows a panel finding, proof test red→green staged like the
  encounter (average gear/party).

## People check
Read full transcripts for at least two seeds (sense-testing law):
confession sittings first (Q2 — answered scenes judged for
meaning), NV sittings + party menus (Q3), closers verbal + NV
(Q4), stage-0 want sittings, party invites/accepts, away-guard
refusals and remedy, ambush-line insertions, "Just talk",
origin-talk, grant/prize voice lines.

## Verdicts
Reachable / fun / winnable for landing, plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r334-20261205.js (r329 driver
verbatim except header, default seeds 1522–1531, OUTDIR
landing-r334-after, R334 SECRET_PROBE block in pickChoice;
verified by diff — exactly those hunks; WALK_ACCEPT retained,
off). Analyzers: evidence/2026-12-05/journey-landing-r334-
analyzers.sh (r329 script, r329→r334).
