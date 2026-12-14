# sim-leadshield-b — prereg (armed-ally interpose for wounded tier-1 leads)

Run `fleshout-loop-b-20261205T0630Z`, Loop B, axis winnability-chain,
tracker blank #1. Base master `18bfbdc8a`, branch `sim-leadshield-b`.
Canon read first (`docs/CANON.md`), then `docs/PARTY.md`,
`docs/MONSTER-WAVES.md` (targeting/death-cause sections),
`docs/MEASUREMENT.md` §§9–12, 14–15, then
`sim-pairpool-b.md`, `sim-champrestraint-b.md`,
`sim-holderlaunch-b.md`, `sim-standing199-b.md` (all
`evidence/2026-12-05/`) and their corpora's `w4dmgFights` rows +
fight logs. No canon doc covers ally interposition in field fights;
`docs/PARTY.md` is nearest (party members auto-join, travel and
fight together). The pair stays env-gated OFF; this arm does NOT
flip GEARACCESS/HOLDERLAUNCH defaults and does NOT retry
deposit-alone or champrestraint's wounded-lead door gate.

## 1. Mechanism, pinned from corpora before any lever (root cause)

Pooled pair corpora (64 paired seeds; pairpool evidence): lead
deaths 3 → 10 (+7, G-LEAD bar ≤ +4), kills +43, villages +4.
Re-reading every `w4dmgFights` row of the four pair-after corpora
(568 fought wave-4+ rows, 10 lead deaths) plus the before legs:

- **The lead is the default target.** In `src/js/fieldFights.js`
  the monster phase splits blows 60% lead / 40% across ALL live
  allies combined. There is no ally-side protection verb: the
  only interposition in the engine is the LEAD protecting an ally
  (`bodyguard`: "steps into the blow meant for X. Not them.").
  Allies have gear/tier/armor reads but no ability reads at all.
- **Draw-fire concentrates it.** 9 of 10 pair-after lead deaths
  are leads who fired `draw_fire` ("Me. I'm the problem.") —
  death rate 9/122 draw-fire rows vs 1/446 without. The code
  effect is one phase at 90% lead share, but it marks the
  shieldbearer-path lead who stands in front while the armed
  ally deals the damage (pair-fresh deaths: ally dealt 471–846,
  lead 22–217).
- **Half enter already wounded, half are ground down.** 5 of 10
  deaths entered at ≤40 HP (8/12/24/28/38; entry ≤40 rows die
  5/10 with 0 kills) and died in rounds 1–2 with healthy allies
  (ally entry median 82) standing beside them. The other 5
  entered 63–91 HP and took repeated 60%-share blows over
  2–10 rounds while the armed ally out-damaged them several-fold.
  At the killing blow every one of the 10 leads was at ≤38 HP.
- **The tier-1-lead/armed-ally shape is exactly half the cost:**
  5 of 10 deaths are `leadMult=1` with an ally `tierMult>1`
  (Benoit/Fatima phase blade, Boris/Fritz hardlight, Martina/
  Quinn, Karen/Quinn, Katarina/Naomi). Shape+wounded rows:
  14 of 568 fought rows, 5 deaths — the addressable pool is
  ~3.5 rows per 16 seeds. The other 5 deaths (lead tier 2–4 or
  no armed ally) are outside this lever's envelope by design.
- Sense-read: Karen (114609 d42, 38 HP, crowbar) draws the
  Strike's eye, takes 25, then steps into the blow meant for
  Quinn — the armed ally at 43 HP — and dies to it. The person
  who should be protected is doing the protecting, because the
  engine only knows that direction. Champrestraint guarded the
  door (wounded lead walks home) and villages got worse
  (8 → 11 lost): the deaths are in the fight, so the protection
  belongs in the fight.

## 2. Lever (smallest sensical protection)

`LEADSHIELD=1` (env-gated, default OFF; browser `process`
undefined = off, same idiom as HOLDERLAUNCH/GEARACCESS/
CHAMPRESTRAINT), in `src/js/fieldFights.js` monster phase,
after the existing bodyguard resolution:

When a blow is aimed at the lead, the lead is badly wounded
(HP ≤ 40), and a live ally carries a strictly higher weapon-tier
multiplier than the lead (`allyTierMult > gearTierMult`, i.e.
the armed ally of the death shape) with more HP than the lead,
that ally steps between the lead and the beast: the blow lands
on the ally instead, through the ally's own armor/worn-damage
path (no damage deleted, no silent magic). Voiced once per
fight in the fight log ("X steps between Y and the beast.
'Behind me. You've taken enough.'"); repeat interpositions in
the same fight are counted (`rec.leadShieldFires`) but not
re-voiced. No RNG draw is added in either mode; OFF mode
(`LEADSHIELD=0`/unset) is byte-identical to pair-only by
construction (branch unreachable) and by proof.

Explicit non-goals: no door gate, no launch-selection change,
no default flip of the pair or of LEADSHIELD, no protection for
tier>1 leads or unarmed parties (that is a different arm if
this one prices well).

## 3. Design

- Fresh band **114901–114916**. Freshness: grep of every
  `evidence/*/sim-*-prereg.md` for `11490[1-9]|11491[0-6]` —
  zero hits; convergence tracker
  (`hidden_files/convergence-tracker.md`) — zero band hits;
  coordinator-proposed band. Naming it here reserves it.
- Legs paired, identical seeds, competent policy verbatim
  (pairpool pattern; single-policy disclosed as in all four
  pooled bands), 150d death-aware (§10 reachability: wave-4/5,
  national; matches pooled bands).
- Before leg (pair-only): `GEARACCESS=1 HOLDERLAUNCH=1
  LEADSHIELD=0` explicit. After leg (pair+shield):
  `GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=1` explicit.
  `CHAMPRESTRAINT` refused at `=1` by the driver, unset both legs.
- Substrate pins both legs, identical to pairpool driver:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1`.
  COUNTER_ANSWER/VETVOICE unpinned at master defaults both legs.
- Instruments copy-extended from pairpool driver/analyzer/
  panel-builder; metric definitions inherited from
  `analyze-standing199-b.js` unchanged, plus two disclosed
  additions read from the same `w4dmgFights` rows: shield fires
  (`leadShieldFires` summed; log-line cross-check) and ally
  downs (rows whose log contains " goes down!").

## 4. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot gate (§9), seeds 114901–114908 both legs, judged before
any confirm spend: shield fires ≥ 1 AND lead deaths
shield ≤ pair-only AND kills shield ≥ pair-only − 2. Pilot
fail → stop, evidence as killed-at-pilot / insufficient-data,
no confirm. Pilot pass → remaining 8 seeds both legs, judged
on 16.

Confirm bars (16 paired seeds; Δ = shield − pair-only):

- **P-LEAD (primary):** lead deaths Δ ≤ −1 (at least one lead
  saved). Pooled context: pairpool G-LEAD was +7 vs bar +4 over
  64 seeds; bringing the pooled price inside the bar needs
  ≥3 lead deaths saved per 64, i.e. ≥0.75 per 16 — saving ≥1
  on this band prices at or above the needed rate. The pooled
  arithmetic is reported in evidence either way.
- **INSUFFICIENT-DATA (pre-registered, not a re-score):** if
  pair-only lead deaths = 0 on the 16, or shield fires < 3,
  verdict is INSUFFICIENT-DATA (the band never staged the
  shape), never GO.
- **G-LEAD (pairpool form):** lead-deaths Δ ≤ 0 — the shield
  must not add lead deaths on any reading. (P-LEAD is the
  stricter primary; G-LEAD is the guardrail floor.)
- **G-KILLS (retention):** w4+ kills Δ ≥ −3 AND kill seeds
  Δ ≥ −2 AND any-tier seeds Δ ≥ −2 (contact/kills retained;
  the pair's +43 pooled kills are what this protects).
- **G-VILLAGES:** villages lost Δ ≤ +2.
- **G-DEATHS:** villager+person deaths/100d Δ ≤ +2.0 (vp
  definition, pooled from raw counts; all-deaths diagnostic
  only, per holderlaunch metric lesson).
- **G-ALLY:** ally downs Δ ≤ +2 (protection must not simply
  move the death onto the ally at scale).
- **W0:** national/wins shield ≥ pair-only; wave-5 reach
  Δ ≥ −2; median survival Δ ≥ −10d. Table: not observed in
  this corpus shape (no per-seed field, as in pairpool) —
  reported not-observed, never imputed.
- **Validity:** exact seed sets, env labels exact
  (`leadshieldEnv` 0/1, pair envs 1/1), 0 instrument errors,
  CHAMPRESTRAINT off everywhere. Validity failure = INVALID,
  never a quiet NO-GO.

GO = pilot pass + every confirm bar + not insufficient. GO
means the shield prices as lead protection and is ready for a
pooled re-judge of pair+shield under pairpool's frozen rule;
it does NOT flip any default in this arm. NO-GO leaves all
three levers env-gated OFF.

## 5. Proof plan (pre- AND post-corpus)

`scripts/test-leadshield-b.js`, encounter-gear staged (geared
party, never fresh un-geared solo; Steve 2026-11-13): wounded
tier-1 lead (≤40 HP) + tier>1 ally healthier than lead +
wave-4 monster → interposition fires, blow lands on ally
through ally armor, voiced once, lead survives the blow;
healthy lead / tier-1 ally / ally weaker than lead / lead
tier ≥ ally tier / LEADSHIELD=0 / unset → inert; OFF-after-ON
byte-identical outcome+log to OFF; analyzer verdict fixtures
(each bar pass/fail in isolation, insufficient clauses, pilot
gate). Analyzer `--selftest`. Panel (§15) copy-extended
builder, compare `.md` attached. Telemetry vs scale-wall
baseline — recorder-refusal expected, reported as-is, baseline
not rolled.

Convergence entering: converging (pair cost localized to one
named shape; this arm prices the in-fight protection).
