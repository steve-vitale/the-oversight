# Counter-enriched pair confirm — PRE-REGISTRATION (arm sim-pairconfirm2-a)

Run: fleshout-20261204T2015Z (Loop A). Axis: scale-onramp.
Base: master e37c89272 (worktree fast-forwarded from f539fec55
before any work; judged sims all run on this one stated base —
if master moves mid-run, rebase only AFTER the corpus, before
final commit, and say so).
Committed BEFORE any judged sim. Bars below bind the run (§14);
no re-scoring. Metric review goes in the evidence, for the
next run.

## Question

Does answering the counter (the pair: COMPETENT_TALK=1 +
COUNTER_ANSWER=1) vs talk alone (COMPETENT_TALK=1) clear the
counter stalls the stallscreen found, and move link formation,
when counters demonstrably occur?

Background verified from evidence, not assumed:
- sim-talkpair-a (evidence/2026-11-28/): pilot GO under its
  header but VACUOUS on the counter half — 0 counters staged
  in 16 cells, legs byte-identical. Its metric review #1:
  counter occurrence must be a GATE, not a clause.
- sim-stallscreen-a (evidence/2026-11-28/): SCREEN GO — 3/24
  fresh seeds staged a fresh counter on the PARTYSTART
  substrate under talk-only: 150261 (d7, Emberhold, score 51,
  144 pending snapshot-days, 16 blocked re-knocks, 1 ladder
  link, no second link), 150270 (d16, Thornfield, score 52,
  135d, 9 blocked, second link via ladder only), 150274 (d6,
  Stonebridge, score 39, 132d, 13 blocked, died d137, 1 ladder
  link, no second link). 411 pending-counter days total.
  Wall on that leg: national/table/wins 0/24, wave-5 22/24,
  median survival 150d.
- This arm is the confirm the screen was built to enrich
  (stallscreen next blank 1).

## Grounding verified in code before this prereg

- `scripts/policies/competent.js`: `talkOn()` line 694
  (`COMPETENT_TALK==='1'`, default OFF); `counterAnswerOn()`
  line 739 (`COUNTER_ANSWER==='1'`, default OFF);
  `answerPendingCounter` line 747 — sweetens (1,500 kcal)
  when pantry >= 12,000 kcal, walks when thin, never accepts;
  called daily at top of `daily()` (line 3631), so a counter
  staged day N is answered start of day N+1.
- `RAISER_SEAT` is back in competent.js (line 720, default
  OFF). This arm is NOT the raiser-seat test: driver deletes
  RAISER_SEAT on BOTH legs explicitly.
- PARTYSTART is default ON in src/js/villager-agency.js
  (line 742 comment; only `PARTYSTART=0` opts out, line 760).
  Driver sets `PARTYSTART=1` explicitly on BOTH legs (same
  substrate as the screen, stated not assumed).
- `judgeLink` counter band 35–54, accept >= 55 (stallscreen
  grounding, hierarchy.js). Sweeten re-judgment scores are
  recorded by the counterclose instrument (caller-tagged) and
  reported explicitly (stallscreen metric review #2).

## Seeds (16 paired = 32 cells)

- Known-stall enrichment, DELIBERATE REUSE, labeled as such:
  150261, 150270, 150274 (stallscreen stall class above).
- Fresh: 150281–150293 (13 seeds). Total 16 — confirm size
  (§9 stage 2, 12–16).
- Freshness check for 150281–150293, done before writing:
  standalone-token grep (`grep -rnw -E '15028[1-9]|15029[0-3]'`)
  over all `evidence/*/sim-*-prereg.md` + `evidence/*/sim-*.md`
  — only hits are in sim-stallscreen-a(-prereg).md naming
  150282 as a `pantryFreshAfter` kcal number and 150286 as a
  prodrebound-file number outside the screen band; neither is
  a seed naming. `git ls-files evidence | grep -E
  '15028[1-9]|15029[0-3]'` — ZERO corpus files. Live
  lever-claims (this run fleshout-20261204T2015Z; loop B
  fleshout-loop-b-20261204T2030Z) name no 15028x/15029x band.
  Spent bands NOT used: 150201–150280 all (talkturn pilot,
  tendexact reserve, counterconfirm, talkturn-confirm,
  talkpair pilot, stallscreen screen).
- Proof-test seed 150299 (outside the judged set, as in
  talkpair/stallscreen proofs).

## Legs, horizon, policy

- Paired identical seeds. Talk-only: COMPETENT_TALK=1,
  COUNTER_ANSWER unset, PARTYSTART=1, RAISER_SEAT unset.
  Paired: COMPETENT_TALK=1, COUNTER_ANSWER=1, PARTYSTART=1,
  RAISER_SEAT unset. Driver sets/deletes each explicitly per
  leg; ambient env cannot leak the intervention.
- Competent policy verbatim. Policy-side only; zero src/js
  expected. No win-price/deed-gate changes (frozen by Steve).
- Horizon 150d death-aware (§10 reachability lever; dead
  villages stop). Justification: prior arms (talkpair,
  stallscreen, counterconfirm) all 150d; screen median
  survival 150d with stalls pending 132–144d, so a shorter
  horizon would truncate the phenomenon; known seeds must be
  comparable to their screen cells.

## GATE (frozen, binding — talkpair vacuity must not repeat)

All three must hold, else verdict is
VACUOUS/INSUFFICIENT-DATA — never a GO/NO-GO on the lever:
- G1: all 3 known seeds (150261/150270/150274) stage a fresh
  counter in the talk-only leg (reproduction on current
  master; if the substrate moved the counter again, this arm
  cannot judge the pair).
- G2: >= 1 fresh seed (150281–150293) stages a fresh counter
  in the talk-only leg (the stall generalizes beyond the
  enrichment seeds; at the screen's 12.5% seed rate, 13 fresh
  seeds give ~82% chance — a miss is a real INSUFFICIENT-DATA,
  recorded, not band-extended).
- G3: paired leg makes >= 3 answerCounter calls total (the
  counter is not only staged, it is answered).

## Primary metric + GO threshold (binds, §14)

Counter-stall clearance + link formation, paired vs talk-only.
GO = gate passes AND all of:
- P1 (clearance): every talk-only counter-stall seed (fresh
  counter staged AND max consecutive pending > 30d) has a
  paired twin that is NOT stalled at end, max pending <= 30d,
  with >= 1 answer call; AND zero paired seeds stalled at end.
- P2 (second links): paired second-link seeds >= talk-only
  second-link seeds + 2 (of 16). Basis: counterconfirm-a
  flipped +3/16; known seeds alone are 1/3 second-link
  talk-only (150270 via ladder), so +2 is the meaningful
  effect, not noise.
- P3 (raise path reopens): paired second-links-via-raise
  total >= talk-only + 3. Basis: counterconfirm +16;
  talk-only stall seeds contribute 0 via raise.

Guardrail (GO + guardrail breach = HELD, not GO):
- deaths/100 village-days paired <= talk-only x1.10 (total
  deaths definition), AND
- villager (non-player) deaths/100 village-days paired <=
  talk-only x1.10 (roster definition, §14c), AND
- starvation deaths paired <= talk-only + 2, AND
- median survival paired >= 0.8 x talk-only median.

Secondaries (reported, NOT judged): total links, standing,
scale stage reached, national/table/wins, wave-4/5 unlocks,
polities, propose-judgment bands, sweeten re-judgment scores
+ outcomes (formed/held/walked, kcal spent), blocked
re-knocks, pending-counter days, talk counts.

## Instruments (reuse, extend — don't rebuild)

- New driver/analyzer ported from talkpair + stallscreen
  (secondlink + talkturn + counterclose instruments unchanged).
  Extensions: explicit PARTYSTART=1 / RAISER_SEAT-unset both
  legs; #2809 say-wrap fix (negotiation-specific counter
  pattern, no bare 'counter'; counter lines kept in their own
  bucket so the 200-line cap cannot crowd them out);
  villager-deaths split; gate + P1–P3 verdict in analyzer.
- Proof test scripts/test-pairconfirm2-a.js BEFORE judged
  sims: flag units, analyzer gate/verdict fixtures, live
  staged-counter observable effect (paired clears + 1,500
  kcal leaves pantry + next propose fresh; talk-only stalls +
  blocked re-knock), live miniatures both legs. Re-run AFTER
  the corpus; must pass both times.
- Balanced panel (§15): scripts/balance-panel.js on the 16
  seeds, 150d, competent policy; before = talk-only env,
  after = paired env, `--intervention-flags COUNTER_ANSWER`
  on compare; attach compare .md. Panel is instrument, not
  judge.
- Telemetry deviation check: `node scripts/telemetry-check.js
  --baseline ~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
  --current 'evidence/2026-12-04/perseed-pairconfirm2-a/*.json'
  --metrics national,table,wins,exiled` — report LOUD lines
  with verdict; do NOT roll the baseline. (Prior arms: tool
  refuses recorder corpora; if it refuses, record, don't force.)
- Sense-testing: read transcripts around counter events on
  the stall seeds both legs; plain-words village assessment,
  who thrived/died and why, villagers-as-people check.
- Evidence + corpus land even on NO-GO/VACUOUS (measurement
  record). No src/js change merges on NO-GO. No default flip
  in this arm — landing decision stays coordinator/Steve.

## Convergence reporting

Report one of: GO (pair converged as landing-shape
measurement on this substrate) | NO-GO (classify per §14a) |
HELD (guardrail) | VACUOUS/INSUFFICIENT-DATA (gate).
Wall numbers every report: national/table/wins, wave-4/5,
median survival, both legs.
