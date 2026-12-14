# journey-succession r306 — PRE-REGISTER (lane B, leg 7 SUCCESSION, playtest leg)

**Run id:** `journey2-succession-20261205T0055Z` (lock run_id). Scheduled
Fri 2026-12-04 19:00 CST; coordinator started 00:55Z Dec 5.
**Rotation read 7 → leg 7 SUCCESSION.** Rotation 7→4 at closeout with
read-back. Slug `journey2-succession`.
**Pre-flight:** no lock existed (created 00:57Z), disk 50%, active trees
11/16. Main-tree `git status --short` INCONCLUSIVE at prereg time:
siblings mid-landing (sim-gearaccess-b + sim-tributebar-a ff-merges,
lane A journey-landing r305 playing, stallprobe panel), load 8–18 on
1.5 CPU, VM restarted ~00:51Z. Waited >10 min per protocol; status
still running at 17 min. Registration proceeded (worktree branches
from HEAD, touches no main-tree files); landing still requires a
verified-clean main tree + rebase. Deviation noted, not hidden.
**Gating freeze stands** — no threshold/bar/price/gate change.
Perception law stands. Combat-play gate: no toughness/gear/ability
tuning. TEST WITH ENCOUNTER GEAR applies to staged fixtures.

## Standing context

- **r295 succession (2026-11-28, band 34590–34613):** mourning-above-
  naming fix landed; mantle passes same-day at every death (82 deaths),
  grief by name 184 servings no repeats, newcomers 7/7 bonded.
  REL-WITNESS FAIL stands (witness variant vs betrayal-case capture).
  Filed next blanks: (1) witness variant prereg+panel; (2) smiling
  closers after grief ("Good talk", "Come back anytime") — retire
  whenever grief is live; (3) mourning-template repetition; (4) NPCs
  re-raising own wants on subject change; (5) "What did you see out
  there?" answered with sight, not plant lesson; (6) WITNESS-CENSUS
  wording fix.
- **Base delta since r295 (src/js, descriptive):** TIERSTRIKE default-on,
  plan ignition, companions-from-round-one default, r300/r304
  grief/secret conversation fixes, sweetenvoice, counterrejudge
  vacuous, REALARMOR off (NO-GO), gearaccess/tributebar landing during
  this run's pre-flight. Succession leg has not been played since
  Nov 28 — first read on the current substrate.

## Seeds

FRESH band **118101–118108**, probe 118109 reserved, not run.
Freshness: grep -w over evidence/2026-12-04 md + docs md + scripts
names = 0 hits (2026-12-05, this run); deeper git-grep in worktree
before panel, band rejected if any seed named.
Driver: r291 driver cloned rename-only (r291→r306), analyzer cloned
likewise. EARLY_KILL_DAY=40, POST_DAYS=70 (r291 regime), forced
mantle chain as r291. Pilot 118101–118104 first; full 8 if pilot
clean (driver exit 0, census rows present, residual 0).

## Pre-registered questions

- **Q1 PLAYTEST (binding):** mantle integrity — every bearer death
  (organic + forced chain) gets a same-day successor, no skipped
  days, no double-mantle; successor playable (convos driven d+3/+8/
  +14/+30/+45/+53/+59/+64). **Interesting iff any handoff defect, OR
  smiling-closer-after-grief reproduced ≥2 sittings, OR new blocker
  class in the successor's life. Else QUIET.**
- **Q2 blank (2) census:** count closers from the warm/plain mood-
  goodbye pools ("Come back anytime", "This was good", "See you
  around", "Same time tomorrow") + close-tier shorthand ("Good
  talk") in sittings where grief is live (fresh person death ≤3d or
  speaker npcMood grieving). Mechanism hypothesis (code read, this
  run): `convoMoodGoodbye` (convo-mood.js) has no grief check —
  warm band after a grief talk serves the smiling pool; exit pool
  already keys grieving/scared. Fix scope if reproduced: gate the
  mood-goodbye pools on live grief (quiet parting instead), proof
  test red→green, [needs-eyes]. One blank only.
- **Q3 guards (fail the run):** mourning-by-name servings >0 with no
  template repeats within a sitting; naming debate never displaces
  mourning (r295 fix holds: LATELY-DISPLACER 0); newcomer bonding
  by deadline; double-goodbye count reported (known nit, r303/r304).
- **Q4 people check:** read full transcripts (d+3/+8/+14 + WIT
  sittings); judge sense — successor feels purpose-made (items,
  choices, build), grief named, wants engage/deflect/resolve.
  Watches: smiling closers, orphaned second beats, NV nod loop,
  holder-death moot-close.
- **Q5 census:** alive/fallen at end, deaths by cause, bonds formed,
  integration stage, week2 dead-bearer mentions.

## Fix scope

Exactly one blank (Q2 if reproduced; else document why not and file
the next). Proof test before/after. No lever, no tuning, no gate
change. check.js --quick on the worktree tip; pre-existing master
failures adjudicated by running the same test on master, not assumed.

## Metric review (carried + new)

- REL-WITNESS split + WITNESS-CENSUS wording + pilot-branch rule
  (r295 proposals) still owed; not re-scored here — this run's
  binding question is Q1/Q2. If WIT sittings fire, report witness
  servings descriptively.
- Smiling-closer bar ≥2 sittings: one could be a band-edge fluke;
  two on a fresh band is a mechanism, given the code read.
- Telemetry: succession.json baseline; known SUM-vs-MEAN LOUD
  artifact (r291/r294/r295) — investigate before any roll, do not
  roll on that artifact.
