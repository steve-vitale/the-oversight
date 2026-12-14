# sim-secondlink-diag-a — PREREG (frozen BEFORE any judged sim)

**Arm:** sim-secondlink-diag-a · **Loop A run:**
fleshout-20261128T1136Z · **Axis:** scale-onramp (the scale wall)
**Type:** DIAG ONLY — instruments + evidence only. No src/js
change, no lever flip, no default change. A concrete lever
named by the diagnostic is filed in the evidence with a
sketched next arm, not built here.
**Frozen:** 2026-11-28 ~12:00 UTC, before any judged sim.
**Branch:** `sim-secondlink-diag-a` (worktree
`~/workspace/worktrees/sim-secondlink-diag-a`).
**Builds on:** `evidence/2026-11-28/sim-scalerank-a.md` (§7.1 —
the one-link finding: exactly one link per village in 150d
on band 113301–113308) and its prereg; and
`evidence/2026-11-10/sim-secondlink-a.md` (the Nov-10
second-link diagnostic on band 99101–99108 — re-run here on
current master, with formation provenance recorded directly
instead of by elimination).
**Next blank:** scalerank §7 arm 1 (this arm); the 1015Z
round's next blank (2).

## §0. The question, in plain words

Scalerank showed the SYMPTOM on the plain road: every
village forms exactly one link in 150 days and then never
another, so no polity ever qualifies and national stays 0/8.
But scalerank and the Nov-10 secondlink diagnostic DISAGREE
about the mechanism, and this arm resolves the disagreement
on current master before any lever is built on either story:

- **Scalerank's reading** (band 113301–113308, no raise
  instrument — inferred from link counts + one transcript
  line): the one link "arrives through a villager raising
  the idea and the bot accepting it", and "after that first
  idea, no second one is ever raised or accepted in 150
  days."
- **Secondlink Nov-10's reading** (band 99101–99108, raise
  instrument): the first link is a LADDER grant
  (`_ladderRewardLink` → `_formLink`, stack-traced on
  99101); second raises ARE staged constantly (91) and every
  one dies unanswered — 89 expired after three days, 2
  pending at end, 0 accepted, 0 refused — because competent
  never takes a conversation turn.

Both cannot be the whole story on current master. This arm
re-runs the raise recorder on a fresh band with two upgrades
over Nov-10: (a) formation provenance is recorded DIRECTLY
(a `_formLink` wrap capturing the caller stack per link
formed — Nov-10's elimination-only provenance is the gap its
own metric review named), and (b) the listening half is
measured in the driver (daily `talkTo` / `convoTurn` counts
while a raise is pending — Nov-10's "never asked" outcome
was a scratch probe, not judged corpus).

## §1. Design from code (frozen, not a sim)

Read before designing: `docs/CANON.md`, `docs/SCALE.md`
(polity shapes: LEAD ≥3 seasoned subs; COVENANT/TRADE ≥3
seasoned peer links; BELONG good-standing oath to a 4-fire
realm; seasoned = 30+ days at trust 40+), `docs/TABLE.md`
(seat bars). **No canon doc covers the link-raise machine**
— this arm measures it; the numbers below are this arm's
measurement convention, frozen here, not a canon claim.
Verified by grep + read, 2026-11-28 ~11:50 UTC:

- `stageLinkRaise` (bond-initiation.js): raiser alive,
  person-trust ≥ 20, `build_standing` goal weight ≥ 1,
  raiser personally knows the village (villageLoreOf),
  village unlinked, no pending raise for that villager,
  14-day re-raise cooldown, no undelivered talk request.
  **No link-count gate** — nothing in the staging path
  stops at one link; the capacity question (§3, mechanism
  5) is empirical, not coded.
- `npcLinkRaiseTick` (bond-initiation.js:1005): daily;
  expires pendings older than 2 days (a raise lives 3
  days: staged day + 2); hash-roll lottery `bondRoll
  ('linktick', day) < 0.5`; at most ONE staging per day
  (scorer weighs RAISE_LINK vs HOLD per eligible raiser,
  one winner picked).
- `acceptLinkRaise` tells the lore then calls
  `proposeLink`; `proposeLink` (hierarchy.js:649) scores
  the courtship: ≥55 forms the link, 35–54 stages a
  counter (played: accept / sweeten / walk), <35 declines
  (−5 opinion, cold-ask cost). Knowledge-gated:
  `knowsVillage` required.
- `_formLink` (hierarchy.js:753) is the single place
  links are born. Callers on current master (grep):
  `proposeLink` (≥55), `answerCounter` (accept/sweeten),
  `answerRaid` (terms/strike), `_ladderRewardLink`
  (metaProgression.js — stage-3 National reward: a link
  with the best-known unlinked village, Haven primary,
  4000 kcal/wk; shelter fallback when no known unlinked
  village exists), plus debug scenarios (not loaded in
  node sims). No other path forms a link.
- `ladderGrantStageReward` (metaProgression.js:559):
  stage 1 trader, stage 2 shelter, stage 3 link — once
  per stage, recorded on `progState().ladderRewards`.
- **Competent verbatim, default env** (verified by grep +
  read, 2026-11-28 ~11:55 UTC): NO `proposeLink` call
  anywhere in `scripts/policies/competent.js`; NO counter
  answer (`answerPendingCounter` is env-gated
  `COUNTER_ANSWER=1`, default OFF); NO accord answer;
  `talkRound` opens ONE conversation a day to a RANDOM
  roster villager and walks straight out (`talkTo` +
  `endConvo 'left'`, zero turns); held conversations
  (`deepTalk`, real turns) run only under
  `COMPETENT_TALK=1`, default OFF. That default is what
  the prereg binds — competent verbatim.
- Linkdrive (landed Nov 28, band 113501–113508) is the
  control case for the ANSWER side: when raises ARE
  answered in conversation, links form (2–6/village) and
  realms form 6/8. It does not change the plain-road
  question — it bounds it: the staging pipeline plus an
  answering policy moves the count, so if this arm finds
  raises staged-and-lost on the plain road, the wall is
  the answering, not the asking.

**What already exists (the ground this diagnostic stands on):**

- `scripts/secondlink-instrument-20261110.js` — the proven
  Nov-10 recorder: daily snapshots (pending raises,
  raise state, link roll, known-village roll, scholar
  lore, per-villager eligibility census + blocking gates,
  link-tick lottery value), method wraps (stageLinkRaise
  [DEAD — `npcLinkRaiseTick` calls the closure, not
  `G.stageLinkRaise`; its zero is not evidence],
  acceptLinkRaise / declineLinkRaise / proposeLink [live],
  npcLinkRaiseTick call count), lazy `tele
  ('bond_proposed')` capture. Reconciliation 104/104 on
  Nov-10; neutrality ON==OFF on days+standing 8/8.
- This arm CLONES it to
  `scripts/secondlink-instrument-diag-a.js` with two
  additions, both record-only (call original, return its
  value unchanged, never alter state, never consume RNG):
  (1) a `_formLink` wrap recording per-link {day,
  targetId, caller stack} — formation provenance by
  direct capture; (2) `talkTo` / `convoTurn` wraps
  counting daily calls, recorded in the snapshot as
  {talks, turns, pendingRaise} — the listening half,
  judged corpus this time.
- Driver `scripts/secondlink-diag-a-driver.js` (clone of
  `scripts/secondlink-driver-20261110.js`): competent
  verbatim, ON/OFF legs on identical seeds, per-seed JSON
  + `--summary` shape; OUTDIR
  `evidence/2026-11-28/perseed-secondlink-diag-a-arm`.
  Say filter extended with "standing" (Nov-10 metric
  review: the ladder reward's announcement line was
  filtered out of the sample).
- Analyzer `scripts/analyze-secondlink-diag-a.js` (clone
  of `scripts/secondlink-analyze-20261110.js`): same
  classification (§2) + formation provenance from the
  `_formLink` calls + pre/post-first-link staging split +
  talk counts; neutrality = ON vs OFF only (no Nov-10
  corpus comparison — different band, different master).

## §2. Classification scheme (BINDING, frozen)

Per candidate village per seed (candidate = lore-known to
the scholar or any villager, or a staging target):

- **raised** — a link formed via an accepted link raise
  (`accepted->formed` fate).
- **staged-and-lost** — ≥1 raise staged, no link ever
  formed for that village (fate of the last staging
  reported).
- **never-staged** — known while unlinked, no raise ever
  staged (dominant blocking gate named from the census:
  `no-build-standing` / `no-lore` / `trust<20` /
  `talk-blocked` / `all-open-cooldown` / `has-pending` /
  `all-known-linked`).
- **unknown** — never known to the scholar or any
  villager. Expected 0 (staging requires lore); any
  village landing here is an attribution failure, not a
  finding.

Per raise staging, fate (from tele + snapshot + call logs):
`expired` / `accepted->formed` / `accepted->counter` /
`accepted->propose-declined` / `accepted->no-propose-call`
/ `refused` / `pending-at-end`.

Per seed, first-link provenance (from the `_formLink`
wrap, cross-checked by elimination): `ladder` /
`raise` / `counter` / `raid` / `propose`.

A **second raise** is any link-kind staging whose target
differs from the village's first-formed link, or any
staging after the first link formed (both definitions
computed; they agree unless a raise for the first-link
village re-stages after a break).

**Candidate mechanisms, each with its instrument (§1):**

1. **The drive never proposes a second link** —
   `proposeCalls` (expect 0; competent has no proposeLink
   call) + `acceptCalls`/`declineCalls` (expect 0).
2. **Proposals are made but refused** — propose outcome
   classes (formed / counter / declined-null) + counter
   stagings (`pendingCounter` snapshots).
3. **The scalerank gate blocks it** — downstream check
   only: max seasoned links + `polityEver` per seed. (A
   formation diagnostic; the gate cannot block a link
   from forming, only a polity from qualifying.)
4. **The village never meets a second candidate
   (perception)** — lore-known villages per seed,
   unlinked-known counts, `no-lore` gate days, scholar
   lore keys at end.
5. **The first link consumes the capacity** — stagings +
   eligible-raiser-days split pre/post first-link day;
   code-read (§1): no link-count gate exists in the
   staging path, so a post-first-link staging collapse
   would be a drive/scorer effect, not a cap — named as
   such if seen.

**Pre-registered expectation:** the Nov-10 shape holds on
current master — second raises ARE staged and expire
unanswered (fates ~all `expired`, 0 accepted, 0
refused), the first link is the LADDER grant on most
seeds, and the scalerank "no second one is ever raised"
reading does not survive the raise instrument (scalerank
had no raise recorder; its claim is a link-count
inference). The falsifier: a seed where the first link
forms via an accepted raise, or second raises accepted —
that would move the wall from "never asked" to "asked and
refused" or "asked and answered".

## §3. Primary metric (BINDING, §14)

Single leg per seed (DIAG — no ctl/arm pair; there is no
lever to compare) + OFF-leg neutrality re-run on
identical seeds. Population: ALL 8 seeds, competent
verbatim, 150d death-aware.

- **Pool floor:** ≥ 6 of 8 seeds alive at day 80 (same as
  scalerank — the scale window must be observable).
- **Classification completeness (binding):** every seed
  classified — first-link provenance named, second-raise
  stagings enumerated with fates, every candidate
  village in one of the four classes — 0 seeds
  UNCLASSIFIED, 0 villages `unknown`.
- **Reconciliation (binding):** staged tele events match
  a snapshot transition (pending raise seen, or decision
  + formation within 3 days) on 100% of stagings (0
  irreconcilable) — same rule as Nov-10 (104/104).
- **Neutrality (binding):** ON leg matches OFF leg
  exactly on per-seed days AND standing totals, 8/8
  (re-proven here because the instrument gained new
  wraps; the wraps call originals and return values
  unchanged).
- **Instrument errors:** 0 on all per-seed files, both
  legs.
- **GO threshold:** pool floor met AND classification
  complete AND reconciliation 100% AND neutrality 8/8
  AND instrument errors 0.
- **MECHANISM ANSWER (binding as a finding, not a bar):**
  the evidence resolves the scalerank-vs-secondlink
  contradiction per seed with quoted cases — which
  reading holds, on how many seeds, with the
  formation-provenance table and the fate table as the
  proof. A DIAG-GO without this answer is not a
  DIAG-GO: the answer is the deliverable, and the
  coordinator judges it from the evidence file.
- **Determinism (binding):** one seed re-run after the
  pilot is byte-identical to its pilot file. Per-seed
  JSONs carry no wall-clock fields; no
  process-position-dependent sequence is used.
- **Staging sniff test (pilot gate):** the analyzer must
  show the scale machinery is live on this band (rank
  reaches regional on ≥ 1 seed AND ≥ 1 seed records ≥ 1
  active link with age/trust fields) before the verdict
  is read. If no link ever forms anywhere, the verdict
  is DIAG-NO-GO THIN-POOL with "no links formed" as the
  finding.

**Verdict:** DIAG-GO when all bars pass AND the mechanism
answer is written. DIAG-NO-GO kind THIN-POOL when the
pool floor misses; DIAG-NO-GO kind ATTRIBUTION when
classification or reconciliation misses; DIAG-NO-GO kind
INSTRUMENT when errors > 0 or neutrality misses. A miss
is NO-GO, never re-scored against a friendlier metric
mid-run. The mechanism finding (which reading holds, on
how many seeds) is the FINDING, reported under the
verdict — it does not flip GO to NO-GO either way,
because the diagnostic's job is to measure it, not to
pass it.

## §4. Secondary metrics (supporting, not binding)

- Listening half: talks/day, turns/day, talks-while-
  raise-pending, turns-while-raise-pending (expect ~0
  turns — the Nov-10 "never asked" outcome, re-measured
  in judged corpus). Language-gate note: raises staged
  by villagers sharing no language with the scholar
  cannot surface `link:accept` — count such raisers
  where the snapshot can tell (commLevel is not in the
  census; report as a probe note, not a judged count).
- Raise pipeline census: eligible-raiser-days, lottery
  pass/fail on eligible days, gate-day counts band-wide,
  pre/post-first-link staging split.
- Wall numbers: national / table / wins, wave-4 and
  wave-5 unlocks, median survival, seasoned-link max,
  polity-ever count.
- Village assessment (playtest-loop body): assessment in
  plain words per seed — who lived, who died, what they
  knew, what was missing.
- Sense-testing: 2–3 full transcripts (raise lines +
  formation lines + system scale lines), read in full —
  SENSE-TESTING LAW: judge meaning, not counts. In
  particular: do the raise lines read like people asking,
  and does the first link's arrival read as earned, granted,
  or accidental?
- Reachable / fun / winnable verdict for the scale leg.
- Next arm: if the diag names a concrete lever, name it
  precisely with the next arm's design sketched — do not
  build it in this arm.

## §5. Horizon, seeds, policies

- **Horizon:** 150d, death-aware (same as scalerank and
  Nov-10 secondlink, so the bands compare; the scale
  window is 80–140d and the table floor is day 90).
  Dead villages stop simulating (+10d tail max).
- **Seeds (fresh 8-seed pilot band): 113701, 113702,
  113703, 113704, 113705, 113706, 113707, 113708.**
- **Band freshness (verified 2026-11-28 before this
  freeze):** word-boundary ripgrep (`rg -w --glob
  '*.md'`) over all `evidence/**/*.md` names NONE of
  113701–113708, and no evidence filename contains them.
  All-evidence hits for 113702 (25 files) are incidental
  numbers, not seed usage — verified by context: a kcal
  total `preserveVillagerKcal: 113702` in an Oct-26
  cookdiv corpus file (seed 9753) and a numeric field in
  a Nov-18 partysize JSON (seed 105203); no file uses
  113702 as a sim seed. Neighbouring used bands avoided:
  113101–113108 (scalecensus), 113201–113208
  (capstoneready), 113301–113308 (scalerank +
  capstoneready sibling), 113501–113508 (linkdrive),
  113601–113608 (sitpolicy).
- **Policies:** competent verbatim, default env (no
  COMPETENT_TALK, no COUNTER_ANSWER, no substrate
  flags). The honest plain road — no seat legs, no
  damage levers — so the mechanism is measured where
  scalerank measured it.
- **Instrument:** `scripts/secondlink-instrument-diag-a.js`
  (clone of `scripts/secondlink-instrument-20261110.js` +
  `_formLink` stack wrap + talkTo/convoTurn counters),
  `scripts/secondlink-diag-a-driver.js` (RUN=
  secondlink-diag-a, OUTDIR
  `evidence/2026-11-28/perseed-secondlink-diag-a-arm`),
  `scripts/analyze-secondlink-diag-a.js`,
  `scripts/test-secondlink-diag-a.js` (proof GREEN
  before the pilot).
- **§15 panel:** NOT APPLICABLE — single-leg diagnostic,
  no before/after pair to compare. The balanced panel
  compares two legs; there is no second leg here (the
  OFF leg is a neutrality re-run, not a lever). Said
  here rather than fabricating a compare. The frozen
  bars (§3) are the judge.
- **PILOT ONLY.** Confirm 12–16 seeds ONLY if the pilot
  earns one; a DIAG arm earns a confirm only if the pool
  is thin but the ledger is decisive — the coordinator
  decides from the pilot verdict.

## §6. Encounter-gear fixture (Steve 2026-11-13)

The verdict turns on what villages actually build by day
80+, so the fixture is the competent run itself: a geared
scholar fighting with a party, never a fresh un-geared
solo scholar. The proof test
(`scripts/test-secondlink-diag-a.js`, GREEN before the
pilot) runs live on a loaded village — a staged mid-run
village (day ~100, regional, wave-4 faced) records a
snapshot series whose raise census matches a hand
recomputation (eligible raisers equal the gate rules
applied by hand, the link roll matches `hierarchyState
()`), the analyzer names the classification on fixtures
(raised / staged-and-lost / never-staged / unknown, plus
ladder-vs-raise provenance), the `_formLink` wrap
captures a caller stack without changing the formed link,
the talk counters count `talkTo`/`convoTurn` calls while
a raise is pending, and a determinism spot check (same
seed twice → byte-identical per-seed JSON) passes. The
pilot's per-seed corpora carry the encounter averages
beside the verdict in the evidence file.

## §7. Pre-pilot substrate checklist (§14b)

1. **Contact:** the scale machinery is live on competent
   bands — scalerank band: regional 8/8 (first regional
   days 38–72), lesser seat 8/8, table waiting 8/8. Links
   form on competent play (scalerank: exactly one per
   village, days 16–50).
2. **Pool sizing:** the addressable pool is every
   lore-known unlinked village; the bars are per-shape
   counts of 3, so the pool (candidates per village,
   typically several) is within an order of magnitude of
   the bar by construction. The raise pipeline is proven
   live (Nov-10: 104 stagings on 8 seeds).
3. **Verb existence:** `proposeLink`,
   `acceptLinkRaise`, `declineLinkRaise`,
   `answerCounter`, `answerNationalChoice` all exist in
   code; the competent policy calls NONE of them — a
   known, frozen fact (§1), handled by the classification
   scheme, not by pretending a verb is missing.
4. **Horizon fit:** 150d contains the scale window
   (80–140d), the day-90 table floor, and the first-link
   window (days 16–50 on scalerank) with ~100 days of
   second-raise observation after it.

## §8. Canon

`docs/CANON.md` (manifest), `docs/SCALE.md` (polity
shapes, 30-day season, trust-40 bar, `pendingAccord` /
`answerAccord`), `docs/TABLE.md` (seat bars), read
before the run. **No canon doc covers the link-raise
machine** — this arm measures it; the numbers in §1 are
this arm's measurement convention, frozen here, not a
canon claim.

## §9. Metric review (to be written after the pilot — frozen bars judge as written)

- On DIAG-GO the contradiction is resolved per seed with
  quoted cases, the formation-provenance table and the
  fate table are complete, and the next arm is named from
  that proof (a lever on the binding mechanism, or the
  answercourt variant if beats stage unanswered — decided
  by the numbers, not by preference). On DIAG-NO-GO the
  question stays open with the failing bar + mechanism
  diagnosis named.
- Write-flap: probe `git update-ref refs/heads/probe HEAD`
  before every material write; if it fails, stop writing
  and wait for the clear.
