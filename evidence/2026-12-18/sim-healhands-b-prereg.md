# sim-healhands-b — prereg (fragile heal-hands hole; NEW mechanism)

Run fleshout-loop-b-20261218T1930Z. Committed BEFORE any sim of
this arm. Census below is from the already-committed
sickconfirm corpus (evidence/2026-12-12), not new sims.

## Census first — why heal-capable hands miss (denominators)

Sickconfirm treatment leg (FRAGILEFLOOR=3, 16 fragile-selected,
competent, 150d), recomputed from
`perseed-sickconfirm-b-after/*.json` fragileFloorStats +
objectiveDaily:

- Guard-eligible pick events (sick present + sustained-thin
  floor + fresh belief, summed sickDays values): **1,382**
  across 253 sick-present seed-days. Exemptions 516
  (417 heal + 99 self), care picks 147, floor picks 944.
- The hole is concentrated, not diffuse: **253187 heal
  exemptions 0/60 eligible events** (3 self, 1 care, 18
  sick-days) and **253248 heal exemptions 0/271** (26 self,
  5 care, 53 sick-days). Two of 16 seeds had ZERO heal-hand
  exemptions despite 331 eligible events between them; the
  other 14 seeds produced all 417 heal exemptions.
- Code read (villager-objectives.js objPick): the guard can
  only engage when ALL coincide at one lottery pick —
  sustained-thin floor firing (<1500 kcal/capita believed,
  >=3 thin sample-days in 7), fresh belief (fromLive), sick
  present, AND a heal-capable villager (goal 'heal' or
  isMedicDutyEligible: medical occupation / wound_care /
  herbal_medicine / triage / herbal_remedy / field_medicine)
  reaching the lottery (REST/EAT/HAUL/SEEK early returns and
  multi-day away objectives bypass it). Care weight 3.6 then
  still competes with WATER (up to 8.5), FORAGE, EXPLORE.
- Mechanism named: **coincidence-gating + narrow hands**.
  (a) Heal hands only get pulled home on thin-bin days; on
  fed days with fever in the hall they range out like
  everyone, so when bins thin the duty holder / heal hands
  may already be away (medicDutyHolder requires at-Haven;
  villagerCareTick tenders are occupation medics + duty
  holder — presence is the cure/tend channel). (b) Villages
  with no heal-eligible villager alive/at the lottery
  (253187/253248 shape) get self-exemptions only — nobody
  sits with the sick, though canon DISEASES.md folk tier
  says anyone can tend (folk remedies, uncertain).
- Idle objective-days 4,082 treatment / 4,153 control —
  largest single kind both legs (pre-existing shape).

## Lever (design calls mine, documented; Steve: figure it out)

Opt-in `HEALHANDS=1`, layered on FRAGILEFLOOR=3 only
(inert without it; unset/0 = exact identity: no computation
beyond env read, no RNG, no stats, no voice). Territory:
src/js/villager-objectives.js only. Perception only: fresh
belief (fromLive — at Haven, can see the feverish) + sick
present, same reads the =3 guard already uses. No roster
scan for the villager's own decision; own goal/temp/profile
only.

- **A. Heal-hand pull (trigger widening):** a heal-capable
  villager (existing predicate) at a lottery pick with sick
  present and fresh belief gets the HAVEN_CHORE care floor
  3.6 even when the thin floor is NOT firing. When the
  floor IS firing, existing =3 exemption applies unchanged
  (counted in old counters, not double-counted).
- **B. Folk tender (hands widening):** under existing guard
  conditions (thin floor firing + sick + fresh), a non-sick,
  non-heal-capable villager who is heal-fit by character —
  gentle temperament, homebody profile, or goal
  belong/protect/home — is exempt from the food floor and
  gets the care floor, **capped at 2 folk exemptions per
  village-day** so food labor does not starve (sickfloor
  people-trade lesson). WATER thirst weight (>=7 under 1
  day supply) still outranks care 3.6; non-exempt keep the
  floor exactly.
- Voice: division-of-labor lines, deterministic vid+day,
  zero extra RNG; sick named only when sick present; folk
  lines never claim medical skill ("I can't doctor, but I
  can sit with them"). Alignment strip extended.
- Stats (only when HEALHANDS engages): hhPulls (A-eligible
  picks), hhCarePicks (A care chosen), hhFolkExemptions,
  hhFolkCarePicks. Old counters unchanged in meaning.

## Substrate honesty

Fresh fragile screen costs ~324 seeds; NOT run. Pilot is
paired on sickconfirm-selected fragile seeds — **SHAPED,
disclosed; shaped != organic, no convergence claim, no new
seed band claimed, reused selected seeds by design.**
First 8 selected in pool order (sickconfirm screen json):
253107, 253109, 253124, 253172, 253175, 253187, 253192,
253193. Both legs FRAGILEFLOOR=3, competent, 150d
death-aware (reachability horizon, MEASUREMENT §10; sick
villages lived 54-112d in confirm). Sole delta: HEALHANDS
absent (control) vs =1 (treatment). Control re-run fresh
on current master (substrate drift since Dec 12 disclosed;
paired legs identical substrate). Equiv = fixture identity
proof (HEALHANDS=0/unset), not a sim leg.

## Frozen bars (pilot n=8; §14 binding)

Engagement(seed) = sickExemptions + sickSelfExemptions +
carePicks + hhCarePicks + hhFolkCarePicks.
Low-engagement seed (rule frozen, applied to control leg):
sick-present seed-days >=5 AND control engagement <=10.

1. **Primary (mechanism + no sickness harm):**
   (i) hhCarePicks + hhFolkCarePicks pooled >= 8 AND
   >=4/8 seeds with (hhCarePicks+hhFolkCarePicks) > 0;
   (ii) on low-engagement seeds, pooled treatment
   engagement > pooled control engagement AND at least one
   such seed gains >=3 engagement (if control has NO
   low-engagement seed, (ii) instead requires pooled
   hhCare+hhFolkCare >= 12);
   (iii) sickness people deaths T <= C (causes sickness /
   bad belly, sickconfirm taxonomy).
2. **Guardrails:** lost T <= C+1; national T >= C-1;
   wins T >= C-1; people deaths T <= max(C*1.10, C+6);
   subsistence T <= C+3; median survival T >= C-7d.
   Wave5-faced reported NOT as a bar; faced-or-won-early
   reported alongside (sickconfirm metric-review lesson).
3. **Validity:** 8/8 both legs, labels exact (FF '3' both;
   HEALHANDS absent control / '1' treatment), competent,
   0 instrument errors, proof green incl. off-identity,
   analyzer selftest green.

GO = all bars pass; earns a fresh-screen confirm next run;
**NO flip** either way. NO-GO = family stays parked; fast
kill honored, no re-score (§14). Convergence state reported
as parked unless GO (then converging, shaped substrate).

Panel §15 attached (instrument, not judge). Telemetry vs
scale-wall baseline attempted; recorder refusal quoted
verbatim if refused. Findings to evidence for coordinator.
