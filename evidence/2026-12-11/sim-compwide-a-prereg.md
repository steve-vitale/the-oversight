# Sign + launch + widened companion — PREREG (arm sim-compwide-a, FROZEN)

Run fleshout-20261211T2315Z Loop A, axis scale-onramp, base
abb19e3e5. Predecessor sim-signlaunch-a NO-GO pooled 16:
deed-met 8=8, faced 29v26, full 3v2, starvation 4v3; ALL 8
signlaunch blocks were no-companion. Tracker blank (3):
sign+launch+widened-companion triple, untested. Canon read:
docs/CANON.md, docs/MONSTER-WAVES.md (wave 5 Producers),
docs/MEASUREMENT.md §§9-12,14-15 (via predecessor preregs),
signlaunch prereg+evidence. No canon doc covers Producer
sign/companion-widening; none invented — measured proposal,
env-gated opt-in.

## Code audit (exact gate)

signlaunchDawnAsk (src/js/win-plan.js) builds companions via
deedpartyCandidates(...) then filters `!e.widened`. That
candidate list already is the widened pool: Haven-sensed,
alive, not scholar/away/engaged/on-expedition, trust>=10
(default trust 10), profile gate waived, ranked by
companionRank; `widened` flags trust<15 OR profile not
wanderer/explorer. Signlaunch then tries up to 3 non-widened
through companionLaunchable + armed. So the narrow criteria
excluding people present at Haven are exactly: (a) trust
10-14 (incl. never-rated default 10), (b) non-ranger profile.
DEEDPARTY=1 would widen a different dawn ask (no sign needed);
it stays 0 both legs — this arm widens ONLY inside the
signlaunch directed launch.

## Build (smallest honest lever)

Env COMPWIDE opt-in =1 only, layered on SIGNLAUNCH=1 (itself
on MEETSUPPLY=1+W5SEEK=1); inert without SIGNLAUNCH.
COMPWIDE=0/unset = exact current behavior: no widened tries,
no new stats/voice/RNG. File: src/js/win-plan.js only.
[needs-eyes] in build commit. No default flip under either
verdict; no win-price/deed-gate/threshold/fight-gate change.

Widening, fallback-only: first the existing pass unchanged
(up to 3 ranked non-widened, companionLaunchable + armed).
Only if that finds nobody AND COMPWIDE=1, try up to 3 ranked
widened candidates through the same companionLaunchable +
armed gates. Every other signlaunch gate stands (fresh sign
<=14d non-Haven, deed unmet, wave5 unlocked, 7d cooldown,
one try/holder/day, pantry-days>=3, holder launchable+armed).
Perception: only Haven-sensed people from deedpartyCandidates;
no roster recall beyond who is present, no worldMonsters.
Sensical read: the holder, holding a fresh Producer sign and
finding no usual ranger willing, asks a present neighbour
straight out — a person asking, not a roster summoning.
Trust floor 10 still excludes anyone the village actively
distrusts (<10); sick/unarmed/unready still excluded by
companionLaunchable+armed.
Stats (armed widened pick only): compWideLaunches,
compWideVoices. Voice: one ask line per widened launch
(holder asks by name, companion agrees; no claim about the
companion's profile/trust, so truthful for both widened
reasons), in addition to the existing signlaunch reason line.

## Measurement

Paired identical seeds, fresh band 190101-190116 (whole-token
check before corpus: git grep -lw each seed over
evidence/*/sim-*-prereg.md = 0 hits all 16; live claim files
checked, no 19010x/19011x). Substrate exactly signlaunch's
with SIGNLAUNCH=1 BOTH legs: DOORCHOICE=1 DOORPERSON=1,
DOORVOICE/DOORREACT unset default ON asserted,
WAITFULL/CAPFIRST unset OFF asserted, pinned
talk/partystart/tierstrike/counter/court, SIGNSCHOLAR=1
MEETSUPPLY=1 W5SEEK=1 SIGNLAUNCH=1 DEEDPARTY=0 both legs;
only delta COMPWIDE 0 vs 1. 120d death-aware win-truncated
(same horizon rationale as predecessors).
Driver/analyzer cloned from signlaunch lineage
(scripts/compwide-{driver,analyze}-20261211.js; lineage
carries no rowSeq, per-seed fresh loadGame) + compwide stats.
Pilot 8 paired (190101-190108) first; extend to confirm 8
(190109-190116), judged pooled 16, iff ALL pilot GO-sniff:
errors 0 both legs; control sat >=4/8; eligible >=4/8
(w5 unlocked before sit/end AND lesser priced, either leg);
armed compWideLaunches >=1; armed no-companion blocks <=
control; armed faced >= control-1; pilot guardrails sat >=
control, lost <= control+1. Else judge pilot only (scaled).
§15 panel: balance-panel competent, judged seeds, 120d,
substrate env, before COMPWIDE=0 after COMPWIDE=1
(SIGNLAUNCH=1 both), intervention declared; attach compare
md/json + panel gz; never commit cases/. Telemetry-check vs
scale-wall baseline attempted on armed per-seed glob;
recorder refusal known; baseline NOT rolled.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

Judged pooled 16 if extended, else pilot 8 scaled.
- GATE: corpus complete, errors 0 both legs, control sat
  >=8/16 (pilot 4/8), eligible >=8/16 (pilot 4/8).
  Eligible < bar = INSUFFICIENT-DATA (not NO-GO).
- PRIMARY deed-met: armed >= control+2 seeds (pilot +1).
- MECHANISM: compwide launches on deed-unmet seeds >=2
  pooled (pilot >=1; compwide only fires deed-unmet, so
  compWideSeeds is that count) AND armed signLaunch
  no-companion blocks < control (pilot: <=, scaled in
  analyzer mechanism as < — pilot judged with < too, the
  stricter read) AND control compWideLaunches 0.
- VOICE: control compwide lines 0; compWideVoices ==
  compWideLaunches == captured ask lines; signlaunch
  voices == launches; self-third-person 0; sampled ask +
  reason lines truthful.
- IDENTITY: control compWide stats 0; proof fixture
  COMPWIDE=0/unset exact old incl. planted widened-only
  companion (no launch), COMPWIDE=1 without SIGNLAUNCH
  inert, non-widened companion still preferred, trust<10 /
  away / unarmed widened candidates still excluded.
- GUARDRAILS: faced armed >= control-1; wins armed >=
  control-1; lost armed <= control+1; starvation armed <=
  control; median survival armed >= control-5d.
GO = gate+primary+mechanism+voice+identity+guardrails.
Enablement FROZEN: COMPWIDE (and SIGNLAUNCH) stay opt-in,
default OFF, under BOTH verdicts. No default flip authorized.
Wall numbers both legs: national/table/full/lesser/sat/wins,
wave4/5-unlocked, faced, deed-met, median, lost, starvation.
Sense-test launch/ask lines verbatim. Village assessment
2 seeds. Metric review mandatory. Convergence line mandatory.
