# Wait-for-full seat rule (WAITFULL) — PREREG (arm sim-waitfull-a)

Run: fleshout-20261205T1215Z (Loop A). Axis: scale-onramp.
Base: HEAD 6f8196c66 (sitverb flip d68b96af5 in ancestry;
master moves under the arm, rebase before finish).
Policy-side only: scripts/policies/competent.js gains an
env-gated wait rule inside the take-seat verb, WAITFULL=1
armed, default OFF. No src/js change, no win price / deed
gate / bar touched. Door choice stays first-option.
Canon read: docs/CANON.md, docs/TABLE.md (seat pricing
full/lesser, overtime waiting cost), docs/MEASUREMENT.md
§§9-15, evidence/2026-12-05/sim-sitverb-a.md +
sim-sitflip-a.md + sim-deedgate-a.md. TABLE.md covers the
target; no canon invention.

## Question
SITVERB default ON: competent sits first preview-ready
dawn, sat/wins 15/16, but 14/15 lesser, Feared 15/15,
full 1/16 — sit-first forecloses the deed gate
(deedOkDays 0 on 14 seeds). Deedgate: full splits 9/14
capstone-delivery absence (now fixed by the verb) + 5/14
narrow deed bar (w5-distinct short-1 x3 in that band; in
the sitverb band the modal d90 shortfall is w5-distinct
short-2, ladder peak already 3). Does a bounded,
priced wait — sit lesser only when the full seat is not
plausibly closable, the bound expires, or the village
deteriorates — convert lesser seats to full seats
without collapsing sat/wins or bleeding the village?
Waiting is canon-priced: overtime tiers raise wave-4/5
pressure and cut seat standing every 7 unseated days
(docs/TABLE.md, Steve 2026-10-14 "waiting should have a
cost- but also an opportunity for the truly powerful").

## The rule (frozen before sims)
WAITFULL !== '1' returns before any wait read: zero extra
Game reads, zero ctx writes, byte-identical sit-first
behavior (proof by fake-Game counters). Armed, inside
takeSeatVerb after the existing deliver-first step, only
when preview-ready and seat is 'lesser' and no capstone
was just delivered:

Distance D (all reads player-visible: deedGateReady()
breakdown = the audit naming, tablePreview().ladder =
the Haven panel, ladderCapstoneReady = the Haven
capstone read; roster/pantry/scholar hp = own village
state the policy already reads elsewhere; no roster
magic, no monster roster):
- wave shortfalls vs bars 5/5/4/3/2, summed;
- contests short of 3, crises short of 3;
- scale not national/global: +1; stage <2: +1;
  food deed missing: +1;
- ladder peak <3: +1 if counted >=32, else +2;
- capstone: delivered or deliverable-now (ready, and
  tribute payable >=2): +0; otherwise +1.
Closable iff D <= 3. (Modal sitverb d90 village:
w5 short-2, everything else met, capstone payable or
one veteran short => D 2-3, waits. Regional + w5
short-2 + capstone short => D 4, sits lesser at once.)

Wait while closable, at most 42 waited dawns from the
first lesser-ready dawn (overtime cap tier 6 at 7d/tier;
first ready ~d90 => bound ~d132), hard stop: sit on
day >=140 regardless. Re-evaluate D every dawn: if D
rises above 3 (deed regressed, e.g. scale lost), sit
lesser that dawn ('hopeless').
Deterioration guard — sit lesser that dawn if any:
living roster (incl. scholar) <=4; living <=
wait-start living - 3; pantry kcal <=0; scholar hp
<=25% of maxHp (when both read).
Deed ok + payable capstone: existing deliver-first
runs BEFORE the wait check every dawn, so conversion
delivers and sits full the dawn it closes. Seat already
'full': sit at once, unchanged. Waiting changes no
other competent behavior (no deed-seeking trips; the
arm measures time + overtime pressure alone — active
w5-seeking is a separate blank, named in evidence).
ctx counters waitfull* (start day/distance/living,
wait dawns, last distance, end reason). No Math.random
in the rule.

## Design
- Two paired legs, identical seeds: control (WAITFULL=0
  explicit, sit-first default) vs armed (WAITFULL=1).
  BOTH legs pin COMPETENT_TALK=1 PARTYSTART=1
  TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
  COURT_SHAPE=host SITVERB=1; RAISER_SEAT /
  ANSWERMAIL_DRIVE unset. Competent policy both legs.
- Fresh band 152101-152116. Freshness verified
  2026-12-05: exact word-boundary grep of each seed over
  all evidence/**/*.md = 0 hits for every seed; clear of
  used 150xxx/151xxx bands and sibling bands named in
  evidence (1215xx/1216xx). Named anywhere = used.
- Horizon 150d death-aware (§10 reachability: offer
  floor d90, wait bound 42d, hard stop d140 < 150, so
  the window contains the whole wait + sitting;
  won/lost villages stop).
- Pilot §9: first 8 seeds paired (152101-152108).
  Extend to 16 iff ALL: 0 instrument errors both legs;
  armed waited (>0 wait dawns) on >=4/8 seeds (rule
  fires); armed full seats >= control full + 1 (pool
  visible); armed wins >= control wins - 1. Else stop,
  judge pilot only (killed-at-pilot).
- Instrument: copy-extend sitverb driver (pg fields on
  scholar.prog); record-only wraps; census adds preview
  fullShortfall/overtime/ladder; say bucket table/seat/
  overtime/waiting lines. Refuses overwrite. Analyzer
  verdicts vs bars below.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 150d, substrate env both legs,
  before WAITFULL=0 after WAITFULL=1,
  --intervention-flags WAITFULL. Attach compare .md.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder refusal expected;
  baseline NOT rolled.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on the seeds run (16 if extended, else pilot 8
with the same clauses scaled: gate control sat >=4/8,
primary armed full >= control + 1 and >=2/8,
mechanism waited >=4/8, secondary/guardrails as
written). NO per-100d death-rate bars anywhere —
sitverb metric review: rates are broken for
win-truncating levers; all cost bars are pooled paired
counts + per-seed paired checks.
- GATE: control sat >=8/16 (sit pool present; sitverb
  band 15/16) AND 0 instrument errors both legs AND
  corpus complete for seeds run.
- MECHANISM: armed waited >0 dawns on >=6/16 seeds.
- PRIMARY (full-seat conversion): armed full seats
  >= control full + 3 AND armed full >=4/16. (Pool
  sizing §14b: deedgate deed-ok eventually 9/14
  nationals inside 150d, first ok d71-141; sit-first
  full 1/16. +3/4 is inside that pool, far above the
  sit-first floor, and demands the wait actually
  convert — not merely delay lesser seats.)
- SECONDARY (no collapse): armed sat >= control sat - 1
  AND armed wins >= control wins - 1.
- GUARDRAILS (pooled paired counts): people-starvation
  deaths armed <= control + 2 AND per-seed starvation
  armed <= control + 1 on >=14/16 seeds; vp (people)
  deaths pooled armed <= control + 60 (~+5/waiting
  village of overtime exposure; catastrophe bound, the
  priced cost is reported per converted seat);
  villages lost armed <= control + 1. Any breach =
  NO-GO even if primary hits.
- Wall numbers every leg regardless: national-ever/
  days, regional-ever, lesser/full ever, sat (+kind,
  day), full seats, wins (+door), wave4/5 unlocked,
  median survival (gameDays), villages lost, vp deaths
  pooled, starvation pooled, waited seeds/dawns, sit
  delay paired, conversions (control lesser -> armed
  full), died-waiting count.
- Sense-test: read sitting/waiting transcripts; quote
  lines; does waiting read as a priced choice a player
  would understand, is there villager voice while
  waiting, any robotic/repeated beats flagged.
- Flip rule: NONE frozen. WAITFULL stays default OFF
  whatever the verdict; evidence states a
  recommendation, coordinator/Steve decide.
- Proof scripts/test-sim-waitfull-a.js BEFORE corpus:
  flag pinning both legs, off zero-read, wait fixtures
  (closable waits, hopeless sits, bound expiry,
  hard stop, deterioration x4, deed-ok deliver-first
  unchanged, full sits at once), analyzer/verdict
  fixtures per bar clause incl. pilot gate, overwrite
  refusal. Re-green after corpus and after rebase.
