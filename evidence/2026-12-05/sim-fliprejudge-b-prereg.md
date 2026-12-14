# sim-fliprejudge-b — prereg (combined flip re-judged: CORPSEGEAR + FLEESTAY=narrow defaults ON, corrected primary)

Run `fleshout-loop-b-20261205T1530Z`, Loop B, axis winnability-chain,
arm sim-fliprejudge-b. Base master `fbff8bcfa`. Worktree
`~/workspace/worktrees/sim-fliprejudge-b`, branch `sim-fliprejudge-b`.
Canon read first (`docs/CANON.md`), then `sim-flipconfirm-b.md` +
`sim-flipconfirm-b-prereg.md`, `sim-corpsegear-b.md`,
`sim-narrowstay-b.md`, `docs/MEASUREMENT.md` §§9–15. No canon doc
covers corpse-gear taking or the flee stay-decision (stated in both
predecessor preregs); this arm invents no canon.

## 1. Why a re-judge, and what is NOT being done

sim-flipconfirm-b priced the combined default flip (CORPSEGEAR
default ON + FLEESTAY default narrow, `=0` opt-outs) and returned
**PILOT-NO-GO, killed-at-pilot, METRIC-BROKEN primary**: frozen pilot
bar was w4+ monster-death kills Δ ≥ 0; result 20 → 17 (Δ −3) while
expedition wave-4+ vKill rose 1 → 3 and eligible conversion went
1/2 → 3/3, takes 21, narrow fires 11 scope-clean, every guardrail
passed (lead −7, lost +1, vp/100d −0.64). Autopsy: ~95% of the
priced metric (home defense, contests, non-expedition monster
deaths) sat outside either lever's scope, so ±1/seed trajectory
churn swamped the conversion the levers bought. Per its frozen
enablement rule the flip was reverted (defaults OFF on current
master, opt-ins `CORPSEGEAR=1` / `FLEESTAY=narrow` unchanged, broad
`FLEESTAY=1` still refused as default).

This arm is the fresh-prereg rerun its metric review prescribed —
**not a re-score of band 123101–123116** (that NO-GO stands, confirm
123109–123116 stays unrun/reserved) and not a friendlier reading of
the same numbers (§14: re-evaluation happens between runs). The
primary is corrected to the scope both levers can actually touch;
mechanism and guardrail bars are carried unchanged, at least as
tight, because the 123108 won→lost price flip in flipconfirm was
real. Both levers remain GO-priced singly (corpsegear pooled 16:
42 takes, holder-days +511, w4+ +4, lost +1; narrowstay pooled 40:
conversion 31.6%→80.0%, eligible kills +10, fires 56 scope-clean,
lead −1, lost +1). The flip decision is what is owed.

## 2. Build (frozen shape)

Re-apply the flipconfirm flip exactly, opt-outs preserved, no other
behavior change:

- `CORPSEGEAR`: on unless `CORPSEGEAR=0` (`src/js/villager-build.js`
  step 3c otherwise unchanged; unset/`1`/browser = on).
- `FLEESTAY`: narrow by default (`src/js/fieldFights.js` morale
  site otherwise unchanged; unset/`narrow`/any non-`0`/`1` value =
  narrow leader-margin ≥2.0; `FLEESTAY=0` off; `FLEESTAY=1` broad,
  unchanged, refused as default).
- [needs-eyes] on the flip build commit (player-visible defaults).

Instruments clone-adapted from flipconfirm, old ones unbroken:
`scripts/fliprejudge-field-driver-b.js`,
`scripts/analyze-fliprejudge-b.js` (+`--selftest`),
`scripts/build-fliprejudge-b-panels.js`, proof
`scripts/test-fliprejudge-b.js`. Driver refusals: substrate pins
both legs (§3); before `CORPSEGEAR=0 FLEESTAY=0` exact; after BOTH
UNSET (unset is the treatment, env labels null); `GRANTVOICE=0`
exact both legs (see §3); SITVERB/COURT_ANSWER/GEARVOICE unset both
legs (default ON); COUNTER_ANSWER unset (recorded); LEADSHIELD=0
explicit; REALARMOR/FLEEGUARD/HYPOFLOOR/PINQUAD/ALLYSLOT3/DMGPIN/
FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/RAGEFREE/FREESTRIKE/
CHAMPRESTRAINT off/unset as flipconfirm.

Inherited proofs `test-corpsegear-b.js`, `test-narrowstay-b.js`,
`test-fleestay-b.js`, `test-gearvoice-b.js` run pre- and post-corpus.
Where the flip changes an env assumption (unset now ON), pin env
explicitly in the test rather than weakening assertions; every such
edit disclosed in evidence (flipconfirm's disclosed pins are the
template).

## 3. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 123301–123308. Confirm: fresh 8 paired
  123309–123316, only on pilot GO. Judged pooled pilot+confirm
  (16 paired)** — frozen here; confirm-only reported beside, never
  judged instead. (flipconfirm metric review suggested pilot 16 for
  the thin stay pool; this run keeps the staged 8→16 shape with the
  insufficient-data gate below — a thin pool reads INSUFFICIENT, it
  does not get quietly widened mid-run.)
- **Freshness:** 123301–123316 grepped 2026-12-05 by this worker:
  0 hits for `\b1233(0[1-9]|1[0-6])\b` over all
  `evidence/*/sim-*-prereg.md`, goal
  `hidden_files/convergence-tracker.md` + `sim-findings.md`, and no
  `perseed-*1233*` dirs under `evidence/`. Bands 123101–123116
  (flipconfirm, used/reserved) and 123201–123208 (sibling-reserved)
  avoided. Naming 123301–123316 here reserves the band, including
  if confirm never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon** (§10), **win-truncated
  stated**: with SITVERB+COURT_ANSWER default ON games end ~d90 by
  win; 120d keeps a tail past the win point, exposure ends at
  win/loss in both legs alike.
- Substrate pins identical both legs, exactly flipconfirm prereg §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, plus
  SITVERB/COURT_ANSWER/GEARVOICE unset (default ON both legs),
  COUNTER_ANSWER unset (recorded), and the off/unset list in §2.
  Sole variable: the two flips (before `CORPSEGEAR=0 FLEESTAY=0`,
  after both unset).
- **`GRANTVOICE=0` pinned in BOTH legs, disclosed:** sibling arm
  sim-grantvoice-b (adoption-finish, separate worktree) may land a
  GRANTVOICE default-ON voice during this run. Pinning `=0` in both
  legs isolates the flip from that voice whether or not it merges;
  the pin is recorded per corpus file and checked in validity. On
  base `fbff8bcfa` GRANTVOICE code is absent, so the pin is inert
  unless the sibling lands mid-run — either way legs stay paired.
- Encounter-gear staging for proofs (Steve 2026-11-13): geared
  party fixtures from the inherited proofs (tier>1 in party,
  hatchet+hide lead; haven corpse with tier>1 weapon), never fresh
  un-geared solo.

## 4. Primary definition + pricing (the correction)

**Primary metric: expedition wave-4+ vKill Δ** — fought expedition
rows at wave ≥4 with outcome `vKill` (standing199/narrowstay
`kills` definition, unchanged instrument), Δ = default-on −
both-opted-out. **Eligible conversion share reported beside it**
(eligibleRows, vKill/vFlee/vDie, share both legs) — beside, not a
second bar: at pilot n the eligible denominator is thin (flipconfirm
before-leg eligibleRows 2), and a share bar on 2 rows would be its
own metric-broken trap. **w4+ monster-death kills (flipconfirm's
primary) demoted to reported** both legs, never judged.
Mechanism co-primary: corpse takes + narrow fires actually fire
under defaults (a flip that doesn't fire in the wild is decoration).

**Pricing: ABSOLUTE, stated explicitly per fleestay2 metric
review.** Lead/lost/vp guardrails are absolute deltas over the band
(villages lost is villages lost), carried at flipconfirm tightness.
Per-conversion / per-take / per-fire prices are descriptive only and
cannot rescue a breach. This arm does not widen scope or margin to
buy a friendlier price; if the absolute price fails again, the flip
stays off.
Lead deaths = deaths player=true (corpsegear definition; expedition
vDie reported beside). vp deaths = kind villager|person per 100
game-days pooled (NOT all-deaths). Villages lost = villageLost.
Panel communityLost from the balanced panel (§15), instrument only.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 123301–123308, judged before confirm spend:

- **INSUFFICIENT-DATA (pilot):** before-leg corpse pool staged
  (maxCorpseTier ≥1) on <4/8 seeds OR before-leg eligibleRows = 0
  ⇒ pool never staged; verdict INSUFFICIENT-DATA, no confirm.
- **P-MECH:** after corpse takes ≥8 AND take lines = takes AND
  before takes = 0 (tele and lines) AND ≤1 take per seed-day;
  after expedition wave-4+ narrow fires ≥3 on ≥2 seeds,
  narrowChecks ≥ fires, fires ≤ eligibleChecks.
- **P-GATE:** out-of-scope fires = 0 both legs (wave<4,
  non-expedition wave-4+); before-leg fires = 0 everywhere.
- **P-KILLS (primary):** expedition wave-4+ vKill Δ ≥ 0.
  Conversion share + w4+ monster-death kills reported beside.
- **P-GUARD (absolute):** lead Δ ≤ +1; villages lost Δ ≤ +1;
  vp deaths/100d Δ ≤ +1.0.
- **P-SENSE:** verbatim corpse-take grief lines + stay lines read
  as people (dead named, no tier numbers; stay line names lead +
  monster phrase); robotic repetition named. Failure = NO-GO even
  if numbers pass.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (16):

- **MECH:** takes ≥16, lines = takes, before 0, ≤1/seed-day;
  narrow fires ≥5 expedition wave-4+, scope-clean (P-GATE pooled).
- **KILLS (primary):** expedition wave-4+ vKill Δ ≥ +2 pooled.
  Conversion share + w4+ monster-death kills reported beside.
- **GUARD (absolute):** lead Δ ≤ +1 pooled; villages lost
  Δ ≤ +1 pooled; vp deaths/100d Δ ≤ +1.0 pooled; panel
  communityLost Δ ≤ +0.125 pooled.
- **W0:** wins Δ ≥ −1 pooled; national / wave-5 / median survival
  reported both legs (national after < before named loudly in
  evidence; table reported as observed/not).
- **SENSE:** as P-SENSE over pooled lines.
- **Validity:** exact seed sets, env labels exact (before
  `corpsegearEnv='0' fleestayEnv='0'`, after both null,
  `grantvoiceEnv='0'` both legs, GEARACCESS/HOLDERLAUNCH pair 1/1,
  leadshield `0`, SITVERB/COURT_ANSWER/GEARVOICE unset), arm
  `fliprejudge-b` exact, 0 instrument errors, `allFights` every
  file, expW4 fires `allFights` = `w4dmgFights` sum, narrowChecks
  ≥ fires after leg, eligible outcomes sum to eligibleRows.
  Validity failure = INVALID, never a quiet NO-GO.

**Enablement rule (frozen):** GO pooled ⇒ flip stands, defaults ON
land. NO-GO / INSUFFICIENT / killed-at-pilot ⇒ revert the flip in a
follow-up commit on this branch (defaults back OFF, opt-ins
unchanged), evidence-only landing. Either way evidence lands. Kill
taxonomy (§14a) classified in evidence on any kill. Scale wall
every stage: national/table/wins, wave-4/5, median survival, lost,
max standing, both legs.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-fliprejudge-b.js`: default-on behavior both levers
(unset corpse take fires + equips + voiced; unset narrow stay fires
voiced once, margin in [1.25,2) inert under default), opt-outs
restore off byte-identity (`CORPSEGEAR=0` / `FLEESTAY=0`
outcome+log identical to pre-flip off), broad `FLEESTAY=1`
unchanged (band fight fires broad, inert narrow/default), explicit
`CORPSEGEAR=1` / `FLEESTAY=narrow` unchanged, driver refusals
(after leg with either flip env set; either leg without
`GRANTVOICE=0`). Analyzer `--selftest` (each bar pass/fail on the
corrected primary, insufficient, gate; w4+ monster-death Δ moving
against the verdict does not change it). Inherited proofs above.
Balanced panel (§15) on judged seeds, compare `.md` attached.
Telemetry vs scale-wall baseline (`national,table,wins,exiled`) —
recorder-refusal expected, reported as-is, baseline never
re-seeded. Sense-test: take lines + stay lines verbatim from
corpus; who thrived, who died, why.

Convergence entering: converging — both levers priced singly,
combined flip killed-at-pilot on a metric-broken primary; this arm
re-judges the combination once on the corrected primary, then the
flip stands or reverts.
