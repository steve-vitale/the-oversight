# Re-tend with roster-scaled pantry floor — PREREG (arm sim-retend2-a)

Run: fleshout-20261205T1515Z (Loop A). Axis: scale-onramp.
Base: worktree sim-retend-a reused (merged, clean; heartbeat
script timed out at 60s under registry flock contention —
noted, skipped per briefing), branch sim-retend2r-a cut from
master fbff8bcfa. Policy-side only, NO src/js change
expected, no win price / deed gate / seasoning bar touched
(trust>=40 + age>=30 frozen). Sibling worker owns the
competent.js take-seat/door region; this arm edits only the
link-tending region.

## Question / blank
sim-retend-a (1415Z) NO-GO killed-at-pilot on the starvation
guardrail only: RETEND=1 player re-tend (trust<40, age>=21,
Haven-primary subs via tendLink, cap 2/dawn, pantry>=4,500 /
living>=3 floors) erased trust-short link-days 213->43
(-80%), seasoned-sub-days +330, staged/national 8=8, but
starvation 3->6 pooled, all seed 154103 (6 re-tends,
9,000 kcal d46-56 from a thinning pantry at the 4,500
floor; village lost d89 vs d121 control). Kill taxonomy:
concept-dead AS SHAPED — the floor, not the mechanism.
Question: does the same re-tend, gated by a ROSTER-SCALED
pantry-days floor (send grain only from genuine surplus),
keep the primary effect without spending a thin village
into starvation? Single variable vs RETEND: the floor only.
Candidates, priority, cap, verb, living floor unchanged.
RETEND (old env) behavior unchanged; RETEND2 default OFF.

## Canon / code read before prereg (verified in-tree)
- docs/CANON.md; docs/MEASUREMENT.md §§9-15;
  evidence/2026-12-05/sim-retend-a-prereg.md +
  sim-retend-a.md + sim-seasoning-a.md in full.
- kcal/person/day derivation: docs/BALANCING.md villager
  need 1,600 kids / 1,700 elders / 2,000 adults / 2,200
  Jesse; code agrees — person.kcalPerDay defaults 2,000
  (game.js creation + meal loops), pantryDaysEstimate's
  pre-history fallback is roster x 2,000, foodSupports
  prices an extra mouth at 2,000/day (membership.js).
  Adult 2,000 is the conservative (largest common) rate.
- Why not the engine's measured pantryDaysEstimate as the
  floor: it divides by the rolling NET burn (inflow
  offsets outflow; returns 999 when the village covers
  itself), so a thin pantry in a currently-foraging village
  reads as many "days" — exactly the 154103 shape, where
  the pantry looked adequate until inflow faltered.
  Villagers' own winPlanBondsTick gates tending on that
  estimate >=3 (win-plan.js) and still stopped/failed to
  protect the window-miss villages. The player-side floor
  here is GROSS roster-days: food actually in the pantry
  per living mouth, no inflow assumption.
- No canon doc covers a re-tend cadence or a grain-send
  safety floor — stated, not invented; the floor below is
  a policy rule derived from the canon need rate above.

## The floor (frozen formula)
Before EACH tend, re-read living roster L (waitFullLiving,
same read as RETEND) and pantry P (pantryKcalTotal).
Tend allowed iff:
  L >= 3  (unchanged dying-fire floor), AND
  P >= 1,500 + 2,000 x L
i.e. after paying the full 1,500-kcal tend price, at least
2,000 kcal per living mouth remains in the pantry — one
full gross adult-day of food for every person at the fire,
with zero assumed inflow. If L cannot be read (null), the
roster floor cannot be computed and the tend is refused
(counted skippedLiving); RETEND's flat floor never had
this case because it did not need L for the pantry test.
Constants: RETEND2_TEND_KCAL=1500, RETEND2_KCAL_PER_MOUTH
=2000, RETEND2_RESERVE_DAYS=1 (formula in code as
retend2PantryMin(L) = 1500 + 2000*L).
- 154103 shape check (prev-day census pantry/living at
  each fired tend, dawn pantry may differ slightly):
  d46 L6 P7,657 (need 13,500 refuse), d48 L6 P11,649
  (refuse), d49 x2 L8 P9,361 (need 17,500 refuse),
  d56 x2 L10 P25,942 (need 21,500 allow both). 6 tends /
  9,000 kcal -> 2 tends / 3,000 kcal, and the two allowed
  sends come only from a >1.3 gross-day pantry. The flat
  4,500 floor allowed all six because 4,500 is ~0.3 gross
  days for L8 — it protected the pantry from the tend,
  not the village from the week after.
- Sizing honesty (mechanism risk, stated pre-run):
  applying this floor to the retend pilot's 32 fired tends
  (prev-day census approximation, sequential within dawn)
  passes ~16/32 on 5/8 seeds (154101 6/7, 154103 2/6,
  154104 0/2, 154105 1/8, 154106 6/8, 154107 1/1). So the
  mechanism bar below is reachable but not guaranteed,
  and the primary is genuinely at risk: thin villages
  (154105: 7 of 8 tends refused under this floor) are
  where re-tending paid most. That tension — surplus-only
  tending vs neediest villages — IS the experiment. A
  floor shaped policy-side can be honest here; no second
  variable (no tribute-cover test, no cap change) is
  smuggled in. If it cannot pass, that is the finding.
- Honesty bound: no floor can guarantee "never starve"
  (future inflow is unknowable); the claim frozen here is
  narrower — a tend can never itself take the pantry
  below one gross day per mouth. Starvation is judged by
  the guardrail bar, not assumed away.

## Design (frozen)
- RETEND2=1 env-gated, default OFF. Both RETEND and
  RETEND2 off = retendLinks returns before any Game read,
  zero ctx writes (proof-pinned). RETEND=1 alone = old
  flat-floor behavior byte-identical (proof: re-run
  test-sim-retend-a.js). If both set (never in these
  legs), the RETEND2 roster floor wins — documented in
  code, pinned in proof.
- Armed, once per dawn at the same call site as RETEND
  (top of competent.daily after counter/court answers):
  same candidates (active Haven-primary subs, trust<40,
  age>=21, not conquered/mourning/tended-this-week), same
  priority (age>=30, trust desc, age desc), same cap
  2/dawn, same verb Game.tendLink(link.id) only. Only
  the pantry test changes, per formula above.
- Counters: same ctx retend* names as RETEND (checks,
  candidates, fired, paidKcal, trustGain, skipped{Pantry,
  Living,Mourning,Week,Conquered,Cap}, refused, log);
  log entries additionally carry pantryBefore, living,
  floorMin under RETEND2 so every fired tend is auditable
  against the formula from corpus alone.
- Fresh paired band 155101-155116 (16 seeds). Freshness
  re-verified by this worker before prereg: whole-token
  search for each seed 155101..155116 over
  evidence/*/sim-*-prereg.md and goal hidden_files/*.md —
  0 hits (named = used; this band is unnamed; coordinator
  grep agreed).
- Legs: control RETEND/RETEND2 unset vs armed RETEND2=1
  (RETEND deleted), identical seeds, horizon 150d
  death-aware (§10 reachability; seasoning staging
  d58-128, trust-short exposure runs to horizon). Flags
  pinned both legs: SITVERB=0, COMPETENT_TALK=1,
  PARTYSTART=1, TIERSTRIKE=1, COUNTER_ANSWER=1,
  COURT_ANSWER=1, COURT_SHAPE=host; WAITFULL / CORPSEGEAR
  / FLEESTAY / DOORCHOICE / RAISER_SEAT / ANSWERMAIL_DRIVE
  unset (Loop B flip re-judge in flight — substrate noted,
  not pre-empted).
- Pilot §9: first 8 seeds paired (155101-155108) both
  legs. Extend to 16 iff ALL: 0 instrument errors both
  legs; armed fired >=8 pooled on >=3/8 seeds; armed
  trust-short link-days <= control; armed staged >=
  control staged - 1; armed starvation <= control + 1.
  Else stop, judge pilot only (killed-at-pilot, bars
  scaled as noted). No confirm spend on invisible effect.
- Instrument: clone-extend scripts/retend-driver-
  20261205.js -> retend2-driver-20261205.js (same census,
  record-only wraps, say bucket; leg flags RETEND2;
  corpus evidence/2026-12-05/perseed-retend2-a/
  retend2-{control,armed}-s<seed>.json, refuses
  overwrite) and retend-analyze-20261205.js ->
  retend2-analyze-20261205.js (pure, no game eval;
  verdict per bar clause + pilotGate extension verdict;
  writes retend2-summary.json). Proof
  scripts/test-sim-retend2-a.js BEFORE corpus (off
  zero-read both envs, floor formula fixtures incl.
  roster scaling + 154103-shape refusal + boundary
  equality, candidates/cap/priority unchanged, RETEND
  flat floor unchanged, analyzer fixtures per clause
  incl. pilot gate), re-green post-corpus and
  post-rebase; also re-run test-sim-retend-a.js.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 150d, substrate env both legs,
  before RETEND2=0 after RETEND2=1, --intervention-flags
  RETEND2. Attach compare .md/.json + panel.json.gz both
  legs under evidence/2026-12-05/retend2-*; never commit
  cases/. Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder refusal expected;
  baseline NOT rolled.

## Metric definitions (frozen, identical to retend)
- Trust-short link-day: one census day x one active
  Haven-primary subordinate link with age>=30 and
  trust<40. Pooled over seeds.
- Seasoned-sub-days: census days x seasoned active
  Haven-primary subs (engine _linkSeasoned), pooled.
- Staged = stageNationalBeat calls >=1; national-ever =
  nationalLive on any census day or answerNationalChoice
  success; table-offered = scholar.prog tableWaiting/
  tableAnnounced ever.
- vp deaths = deaths kind villager|person pooled;
  starvation = cause matching /starv/i pooled. Pooled
  paired counts only — no per-100d rate bars.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
mechanism scaled to fired>=10 pooled on >=3/8 and gate
pool >=50; all other clauses as written).
- GATE: control trust-short link-days >=100 pooled
  (pilot >=50) AND 0 instrument errors both legs AND
  corpus complete for seeds run. Pool absent = NO-GO
  metric-broken, never GO.
- MECHANISM: armed fired >=20 pooled on >=6/16 seeds
  (pilot >=10 on >=3/8) AND mean trust gain per fired
  >=6.
- PRIMARY: armed trust-short link-days <= 50% of
  control pooled.
- SECONDARY: armed staged >= control staged - 1 AND
  armed national-ever >= control national-ever - 1 AND
  armed seasoned-sub-days >= control.
- GUARDRAILS (pooled paired counts): starvation armed
  <= control + 2; vp deaths armed <= control + 40;
  villages lost armed <= control + 1; median survival
  (gameDays) armed >= control - 5.
GO iff gate + mechanism + primary + secondary +
guardrails all pass. Kill taxonomy (§14a) named in
evidence either way. Fired/paid vs the retend pilot
(32 fired / 48,000 kcal, band 154101-154108) reported
descriptively only — different band, not judged.
- Sense-test: read link/tend/formation say lines both
  legs — maintenance or spam? Does "these bonds are
  young" still fire on old cold bonds armed? Quote
  short lines.
- Metric review + convergence state mandatory in
  evidence. Findings for coordinator in evidence (goal
  hidden_files not edited by this worker).
