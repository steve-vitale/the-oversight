# Re-tend trust-short subordinate links — PREREG (arm sim-retend-a)

Run: fleshout-20261205T1415Z (Loop A). Axis: scale-onramp.
Base: worktree sim-retend-a at 61760ad42 (sim-waitfull-a
evidence). Policy-side only, NO src/js change, no win price /
deed gate / seasoning bar touched (trust>=40 + age>=30 frozen).

## Question / blank
Seasoning census (sim-seasoning-a, DIAG-GO, 16 seeds SITVERB=0):
staged/national 14/16; both non-stagers (151109, 151114) are
trust-window misses — a subordinate link's trust peaked >=40
while young, decayed below 40 before age-30 seasoning
completed, never recovered, never re-tended (tendLink calls all
early: 8 calls d32-43 / 4 calls d30-36, then 108/114 days of no
re-tend). Age never binds after ~d95; trust binds every day.
Does a competent player who periodically re-tends trust-short
subordinate links (the player-legal Send grain verb) erase the
trust-short link-days that block seasoning, without starving
the village or hurting staging?

## Canon / code read before prereg (verified in-tree)
- docs/CANON.md; docs/SCALE.md (seasoned = 30+ days AND trust
  40+, links form at trust 30, "tending required"; LEAD = >=3
  seasoned active subordinates; one rung per season). No canon
  doc covers trust decay or a re-tend cadence — stated, not
  invented: decay is code-only (weekly tribute shortfalls
  trust -1/-2, sabotage -4, arrears -6, leader-death shake -8;
  no passive weekly decay, per tendtrust-b header verified
  against hierarchy.js linkTick).
- docs/MEASUREMENT.md §§9-15. evidence sim-seasoning-a in full
  + its prereg.
- tendLink (hierarchy.js:1212): player-legal verb, wired in
  app.js as the "🌾 Send grain (1,500 kcal)" button on every
  non-subordinate link row (trust shown on the same row);
  1,500 kcal pantry -> +8 trust via _trustGain, once per week
  per link (tendedWeek), refuses during their mourning,
  partial pantry -> proportional gain, grain credited to the
  subordinate's pantry. Blocked only for exiled/joined scholar
  (_blockIfNotHaven). This is the exact click a player makes;
  no debug path needed.
- Why early tends happen and then stop: villagers' own
  winPlanBondsTick (win-plan.js:1861) tends trust<50 Haven-
  primary links, but only with >=2 primaries, an unengaged
  win-plan holder at Haven, and pantryDays>=3, and never while
  nationalLive/pending. When plan-holders die/engage/leave or
  the pantry thins, villager tending stops and nobody — policy
  or villager — re-tends. Competent has no link-tending verb
  at all. The blank is the PLAYER's missing maintenance click,
  not a missing engine verb.
- Voice misnames the blocker ("these bonds are young" on old
  cold bonds; seasoning finding 1) — NOT this arm; sense-read
  only.

## Prior art (why this is not a repeat of a killed lever)
- tendtrust-b (2026-11-08): pure-read DIAG recorder of tend/
  trust dynamics on the Binding leg; built no lever. Its gate
  facts are reused above.
- leadcourt-tendbelow-b / -tendfloor-b / -tendseason-b
  (2026-11-04): whole alternate courtship policies (propose +
  tend + answer feast) on the Nov-4 substrate, tending every
  below-bar / unfloored / floored link from formation, judged
  on national incidence then. Different instrument (alternate
  policy vs competent + one env-gated verb), different
  substrate (pre-counter/court/sitverb flips, pre-seasoning
  diagnosis), different target (all young links vs the
  diagnosed trust-window miss: age>=21 trust<40 only).
- cheaptend-a (2026-11-08): sick-villager tending
  (tendVillager/treatVillager), unrelated verb despite the
  name.
None tested competent-player re-tending of trust-short
seasoned-age links against trust-short link-days on the
current substrate.

## Design (frozen)
- RETEND=1 env-gated, default OFF. Off = returns before any
  Game read, zero ctx writes (proof pins byte-identical
  behavior on a staged fixture + zero-read counters).
- Armed, once per dawn at the top of competent.daily after
  the counter/court answers (link-tending region; take-seat
  region untouched — sibling sim-doorchoice-a owns it):
  read own Haven-primary active subordinate links (the rows
  the links panel shows: trust + Send grain button; formed
  day from the same link record). Candidates: trust < 40,
  age >= 21d (the window-miss zone: old enough that early
  villager tending has had its chance, young enough to catch
  the crossing before/at age 30), not conquered (conquered
  seasons on age alone), not mourning (engine would refuse;
  pre-check avoids daily refusal spam), not already tended
  this week. Priority: age>=30 first, then trust descending
  (closest to seasoning first — cheapest bond to save), then
  age descending. Cap 2 re-tends per dawn (engine already
  caps once/week/link). Floors, re-read before each tend:
  pantry >= 4,500 kcal (a tend can never take the pantry
  below 3,000) and living roster >= 3 (never send grain from
  a dying fire). Verb: Game.tendLink(link.id) only.
- Counters in ctx: retendChecks, retendCandidates,
  retendFired (paid>0), retendPaidKcal, retendTrustGain,
  retendSkipped{Pantry,Living,Mourning,Week,Conquered,Cap},
  retendLog[{day,linkId,other,age,trustBefore,trustAfter,paid}].
- Fresh paired band 154101-154116 (16 seeds). Freshness
  verified 2026-12-05 in-tree: `git grep -E
  '15410[1-9]|15411[0-6]' -- 'evidence/*/sim-*-prereg.md'`
  zero hits; same pattern over `evidence/*/*.md` zero hits;
  no forbidden/contaminated seed-list file exists in goal
  hidden_files by name (seed/band/forbidden filename search —
  only per-run logs, none naming this band). Named = used;
  this band is unnamed.
- Legs: control RETEND unset vs armed RETEND=1, identical
  seeds, horizon 150d death-aware (§10 reachability;
  seasoning staging days ran d58-128, trust-short exposure
  runs to horizon). Flags pinned both legs: SITVERB=0
  (census must not truncate at sit/win), COMPETENT_TALK=1,
  PARTYSTART=1, TIERSTRIKE=1, COUNTER_ANSWER=1,
  COURT_ANSWER=1, COURT_SHAPE=host; WAITFULL / CORPSEGEAR /
  FLEESTAY unset (Loop B flip in flight); RAISER_SEAT /
  ANSWERMAIL_DRIVE unset.
- Pilot §9: first 8 seeds paired (154101-154108) both legs.
  Extend to 16 iff ALL: 0 instrument errors both legs;
  armed re-tends fired >=8 pooled on >=3/8 seeds (mechanism
  visible); armed trust-short link-days <= control (direction
  right); armed staged >= control staged - 1; armed
  starvation <= control + 1. Else stop, judge pilot only
  (killed-at-pilot, bars scaled as noted).
- Instrument: clone-extend seasoning driver
  (scripts/retend-driver-20261205.js): same daily census
  (per-link formed/age/trust/seasoned), record-only wraps,
  say bucket; adds leg/RETEND flag, ctx retend counters+log
  export. Analyzer scripts/retend-analyze-20261205.js (pure,
  no game eval) computes every bar below from corpus.
  Proof scripts/test-sim-retend-a.js BEFORE corpus, re-run
  post-corpus and post-rebase.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 150d, substrate env both legs,
  before RETEND=0 after RETEND=1, --intervention-flags
  RETEND. Attach compare .md under evidence/2026-12-05/
  retend-*. Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on armed
  per-seed glob; recorder refusal expected; baseline NOT
  rolled.

## Metric definitions (frozen)
- Trust-short link-day: one census day x one active
  Haven-primary subordinate link with age>=30 and trust<40
  (the exact seasoning blocker state). Pooled over seeds.
- Seasoned-sub-days: census days x seasoned active Haven-
  primary subs (engine _linkSeasoned), pooled.
- Staged = stageNationalBeat calls >=1; national-ever =
  nationalLive on any census day or answerNationalChoice
  success; table-offered = scholar.prog tableWaiting/
  tableAnnounced ever (census pg fields).
- vp deaths = deaths kind villager|person pooled (waitfull
  definition); starvation = cause matching /starv/i pooled.
  Pooled paired counts only — no per-100d rate bars (SITVERB=0
  census exposure is matched, but pooled counts bind anyway).

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
mechanism scaled to fired>=10 pooled on >=3/8 and gate pool
>=50; all other clauses as written). Sizing honesty:
non-stager base rate is 2/16, so staging lift is NOT the
primary — a fresh 16 may hold 0-2 control non-stagers and no
honest bar can promise a staging delta. Primary is the
blocker state itself (trust-short link-days), which every
seed contributes to; staging is a not-worse secondary.
- GATE: control trust-short link-days >=100 pooled (pool
  present; seasoning band's two non-stagers alone carried
  ~300) AND 0 instrument errors both legs AND corpus
  complete for seeds run. Pool absent = NO-GO metric-broken,
  never GO.
- MECHANISM: armed re-tends fired >=20 pooled on >=6/16
  seeds AND mean trust gain per fired re-tend >=6 (engine
  +8 at full pay; partial/refused drag it down honestly).
- PRIMARY: armed trust-short link-days <= 50% of control
  pooled.
- SECONDARY: armed staged >= control staged - 1 AND armed
  national-ever >= control national-ever - 1 AND armed
  seasoned-sub-days >= control seasoned-sub-days.
- GUARDRAILS (pooled paired counts): starvation armed <=
  control + 2; vp deaths armed <= control + 40; villages
  lost armed <= control + 1; median survival (gameDays)
  armed >= control - 5.
GO iff gate + mechanism + primary + secondary + guardrails
all pass. Kill taxonomy (§14a) named in evidence either way.
- Sense-test: read link/tend/formation say lines both legs —
  does re-tending read like a person maintaining a realm or
  robotic spam? Does "these bonds are young" still fire on
  old cold bonds in the armed leg? Quote short lines.
- Metric review + convergence state mandatory in evidence.
- Findings for coordinator in evidence (goal hidden_files
  not edited by this worker).
