# Wave-5 seek drive — PREREG (arm sim-w5seek-a, FROZEN)

Run fleshout-20261206T0515Z Loop A, axis scale-onramp, base
a88038edd. Assignment 0415Z blank 1. Grounding:
sim-w5contact-a (nobody seeks wave-5: 2 incidental seeks/165
window launches, plan-target-w5 holder-days 0/16, win plans
never needWave 5, deed voiced only at sit audit; unlock
d59-90, sit d90-108, post-unlock supply honest 53% w5
spawns, facing counts on flee) + sim-fullseat-a (w5 slot
11/13 lesser). Canon: docs/CANON.md, docs/MONSTER-WAVES.md
(wave 5 Producers), docs/MEASUREMENT.md §§9-12,14-15. No
canon doc covers a wave-5 seek drive; none invented — the
lever reuses win-plan machinery only.

## Build (smallest sensical lever, src/js/win-plan.js only)
Env gate W5SEEK, opt-in =1 during measurement; =0/unset is
exact old behavior (identity leg). Enablement frozen below.
In winPlanHavenTick (existing per-villager Haven tick), when
ALL hold: W5SEEK=1; unlockedWave()>=5 (the unlock beat told
the village the Producers exist — the heard channel);
tableSeat().seat==='lesser' (holds lesser offer / floor-
wait; tablePreview is null pre-d90 by design, tableSeat is
the priced-offer read w5contact used); deed distinct w5
faced (tableSeat detail.w5) <2; holder not scholar, plan
stage in gear/party/hunt/standing (table-stage veterans
keep guarding — not yanked): retarget the holder's plan —
needWave=5, plan.w5seek=true, stage party if armed+armored
else gear, party=[], node=null. Target species ONLY from
heard channels that exist in code: agency know.fought,
villageLastSeenDay, villageSlain, deed wavesFaced — pick a
heard w5 species not yet faced if one exists, else target
null (seek a Producer / a different face; never re-target
the already-faced species, never scan worldMonsters — no
location channel exists: lastSeen carries no tile, so the
expedition ranges in the usual shape and the pool draw
decides the meeting; documented, not omniscient).
When faced reaches 2, w5seek plans stand down to standing.
Fight gate (winPlanFightGate): a w5seek hunt plan meeting a
wave-5 beast with party>=2 all armed SEEKS (walks in,
awareness evade skipped) — exempt from the outmatched
avoid (party<3/unarmored) and trick-withhold that otherwise
make a pair give a Producer room and never face it. Rationale
in-world: the deed wants meetings, not kills; facing counts
on flee (progression.js recordDeedFight on vFlee/vKill/
mFlee), so a pair that meets one and runs has done the deed
work. Solo/unarmed still avoids as before. No win-price,
deed-gate, ladder, or threshold changes. No seventh system.
Deed voice: on first retarget per faced-count state (0, then
1), the holder speaks the missing deed truthfully (counts
from detail.w5, ledger/table framing), village stamp
throttles to <=2 lines/run, deterministic template pick
(no RNG draw). Control leg: zero such lines.

## Measurement
Paired legs identical seeds, fresh band 173101-173116
(whole-token grep 17310[1-9]|17311[0-6] over evidence md +
scripts js = 0 hits before prereg; Loop B live bands
171101/172101 not touched). Door substrate matching
w5contact: DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT
unset default ON asserted, WAITFULL/CAPFIRST unset OFF
asserted, pinned talk/partystart/tierstrike/counter/court.
Control W5SEEK=0, armed W5SEEK=1. 120d death-aware
win-truncated. Driver clone of w5contact driver (daily w5
census + event wraps, record-only) + w5seek plan stamps,
deed-voice capture, fight-gate outcome wrap. Pilot 8 paired
(173101-173108) first; extend to pooled 16 iff ALL: errors
0 both legs; control sat>=4/8; eligible seeds>=4/8 (eligible
= w5 unlocked before sit/end AND lesser priced at some
census, either leg); armed plan-w5 holder-days>0; armed
faced-at-sit pooled >= control; pilot guardrails sat>=
control-1, lost<=control+1. Else judge pilot only.
§15 panel: balance-panel competent, judged seeds, 120d,
substrate env, before W5SEEK=0 after W5SEEK=1,
--intervention-flags W5SEEK; attach compare md/json +
panel gz; never commit cases/. Telemetry-check vs
scale-wall baseline attempted on armed glob; recorder
refusal known; baseline NOT rolled.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged pooled 16 if extended, else pilot 8 scaled.
- GATE: corpus complete, errors 0 both legs, control
  sat>=8/16 (pilot 4/8), eligible>=8/16 (pilot 4/8).
  Eligible<bar = INSUFFICIENT-DATA (not NO-GO).
- PRIMARY seek: armed w5-directed launches (launched,
  planNeedWave>=5 or planTargetWave 5, offer->sit window;
  whole run if unsat) >=16 pooled (pilot >=8) AND armed
  plan-w5 holder-days (daily census, window) >=80 (pilot
  >=40) AND armed launches > control launches.
- PRIMARY faced: distinct w5 faced at sit (end if unsat)
  pooled armed >= control+4 (pilot +2) AND deed-slot met
  (faced>=2 at sit) armed >= control+2 seeds (pilot +1).
- VOICE: armed deed-voice lines present on >=80% of armed
  eligible seeds where a retarget fired, 100% truthful
  (named faced count matches that day's census faced),
  <=2/seed, control lines 0.
- IDENTITY: control w5seek stamps 0 + control voice 0 +
  proof fixture =0 exact old (retarget/gate/voice inert).
- GUARDRAILS: sat armed>=control-1; wins armed>=control-1;
  lost armed<=control+1; starvation pooled armed<=
  control+4; vp deaths pooled armed<=control+16 (pilot +8).
GO = gate+primary seek+primary faced+voice+identity+
guardrails all pass on pooled 16.
Enablement: GO pooled -> flip default ON (W5SEEK unset=on,
=0 exact old; behavior under =1 unchanged, proof re-run).
NO-GO -> opt-in W5SEEK=1 only. INSUFFICIENT-DATA or
pilot-only verdict -> opt-in only, name next band needed.
Wall numbers both legs every report: national/table/wins/
full, wave4/5 unlock+faced, median survival, lost.
Sense-test: read voice + hunt lines verbatim; robotic
repetition flagged. Village assessment 2 seeds.
