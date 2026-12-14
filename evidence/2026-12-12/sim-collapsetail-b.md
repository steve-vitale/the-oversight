# sim-collapsetail-b — evidence (collapse-tail diagnosis: why 235103/104 treatment villages died)

**Verdict: GO-park under the frozen prereg — the two losses
classify into two different non-staffing classes with no
common staffing precursor. 235103-treatment =
starvation-cascade (primary) + healer-absence (secondary),
in a seed with no medical person in either leg. 235104-
treatment = monster-wipe, in the most healer-rich village on
the band. Role-displacement-food-labor: refuted in both.
Staffing tail-risk is not supported as a mechanism; park
staffing. No code change (none in scope), no new seeds.**
Prereg `sim-collapsetail-b-prereg.md` committed `e53c78edd`
before analysis (schema inspection only). Existing corpora
only: `perseed-organicpool2-b-{before,after}/` 32 legs,
pooled/pilot analysis json. Analyzer
`scripts/collapsetail-analyze-b.js` (selftest 9/9 synthetic,
every taxonomy class), proof `scripts/test-collapsetail-b.js`
**25/25**, reconciliation to pooled analysis exact
(residual 0). Heartbeat registry lock held >120s once,
skipped, noted (predecessor hit the same).

## Classification (frozen taxonomy, all 32 legs)

30 legs classify `survivor`; the only two losses:

| Leg | Primary | Secondary | People deaths | Cause mix |
|---|---|---|---|---|
| 235103 treatment, lost d76, national | **starvation-cascade** | healer-absence | 13 | starvation 5, thirst 2 (54%), sickness 4 (31%), monster 1, arena 1 |
| 235104 treatment, lost d83, regional | **monster-wipe** | — | 12 | the wild 5, monster 4, arena 2 (92% combat), dehydration 1 (other, verbatim) |
| 235103 control, won d90 | survivor | — | **20** | the wild 5, sickness 5, monster 3, starvation 2, wound 2, combat/arena/stranger 3 |
| 235104 control, won d91 | survivor | — | 5 | the wild 3, monster 1, stranger 1 |

Role-displacement signal false in both losses (235103:
forage gap false, slope gap false, carrier-low true;
235104: forage gap true, slope gap false, carrier-low true
— frozen rule needs all three, with timing precedence).

## Village autopsies (sense-read)

**235103 treatment** — a food-poor, sick village that ran
out of people. Pantry 40,170 kcal d1 → 9,450 d22 → brief
contest-ration recovery (24,535 d43, "Prize for Mateo…
alien rations for the pantry. The village eats tonight.")
→ 5,450 d64 → 1,000 d71 → 0. Pop 12 → 8 by d43 → 2 at loss.
Deaths: sickness d33/37/41, monster d37, thirst d58,
sickness d65, then starvation d69/72/74×2/76 + thirst d74
and the scholar in the arena d71. Role picks only 28 all
run (treatment survivor median 64): talker 17 (61%),
point 5, carrier/healer/scout 2 each. **No medical-fit
person exists in either leg of this seed** — the two healer
picks (carpenter, d40–41) are the vacancy mechanism trying,
then healer picks cease 35d before loss. Control buried
MORE people (20, incl. sickness 5 + starvation 2, pop 5 at
win) and still won d90: same seed stress, worse body count,
different ending. Raise: 3 accepts, max 4 links, national
reached — succession/links were not the failure.

**235104 treatment** — a healer-rich village killed by
monsters. Healer 40/81 picks (49%, band-high), three
medical persons (ER nurse, paramedic, dentist), healer
picks continuing to d83. Combat deaths d12, arena d35,
wild ×2 d47, monster d49 (paramedic), monster d58
(dentist), then **four deaths on d63** (arena + wild ×3,
incl. the nurse; pop 8→3 that week, pantry 1,000), monster
d80, dehydration d81, lost d83 pop 2. Player-flagged deaths
8 — succession churned through scholars. Control: 5 people
deaths, won d91 pop 9, same spawn wave mix (wave-4 spawns
12 both legs). Fights 57 vs 76 control, vDie 3 vs 0.
Nothing about staffing was absent here; the medical staff
died in the fights, they did not fail to be staffed.

## Precursor audit (§4: staffing-caused needs a–d)

| Candidate precursor | 235103t | 235104t | Paired control | Pooled survivors | §4 verdict |
|---|---|---|---|---|---|
| Pantry kcal/capita median d20–50 | 993 | 652 | 981 / 919 (equally poor) | treatment survivors min 1,461, median 4,923; <1,000 in 0/14 treatment survivors but 3/30 all survivors (all control) | seed-intrinsic food poverty, fails (a) — fragility marker, not staffing |
| Healer share | 7% | 49% | 0% / 0% (point monoculture) | treatment survivors median 23%, <10% in 5/14 | opposite extremes, no common signal |
| Carrier share | 7% | 0% | — | <10% in 3/14 treatment survivors (235101 1/76, 235105 1/63 won) | common but not rare, fails (b) |
| Forage/day | 0.57 | 0.51 | 0.54 / 0.69 | treatment survivor median 0.49, IQR 0.39–0.65 | no displacement (103 above control) |
| Pantry/capita slope d20–end | −5.6 | −3.1 | +8.0 / −5.1 | — | no frozen slope gap either loss |
| Medical persons | 0 | 3 | 0 / 2 | 0 in 7/14 treatment survivors | seed composition, both directions |
| Rolepicks (conversation throughput) | 28 | 81 | 65 / 105 | treatment survivor min 28, median 64 | 103 low but a survivor matches it; 104 normal |
| People deaths by d50 | 4 | 5 | 6 / 2 | ≥4 in 7/30 survivors | early stress shared / not rare |

No candidate passes (a)+(b)+(c)+(d) for both losses, and
the two losses share no precursor beyond seed food poverty
(which their controls share) and low carrier share (which
survivors share). Confirm half was composite-even (17v17);
pooled people deaths 104 vs 103 on near-equal exposure.
That is perturbation on fragile seeds, not a staffing tax:
the same staffing stack produced the band's most
healer-rich village and one of its least, and both died of
the thing their seed was already short of (food/sickness;
monster pressure).

## Wall numbers (pooled 16, ORGANIC defaults-only, reconciled)

| | Control | Treatment |
|---|---|---|
| National / wins / full / wave5-faced | 14 / 16 / 2 / 1 | 12 / 14 / 1 / 2 |
| Composite | 33 | 29 |
| Lost / median survival | 0/16, 91d | 2/16, 91.5d |
| People deaths (exposure) | 103 (1,485 village-days predecessor def.) | 104 (1,483) |
| Total / monster / player-flagged deaths | 1,255 / 1,152 / 47 | 1,229 / 1,125 / 36 |
| Wave-4 / wave-5 unlock | 16 / 6 | 16 / 9 |

Analyzer recomputation matches pooled analysis exactly on
national, wins, lost, median, people, total, monster,
player-flagged (residual 0). Exposure by sum-of-gameDays
reads 1,486/1,480 — definitional, predecessor numbers
quoted above.

## Successor

**Staffing: none — park.** A further organic confirm or a
staffing-mechanism arm would be re-rolling; the tail has no
staffing mechanism to fix. One general (non-staffing)
observable is worth a coordinator finding: **pantry
kcal/capita median over d20–50 below ~1,000 marked both
losses and 0/14 treatment survivors**, but also 3 control
survivors incl. both paired controls — it marks fragile
villages, and whether a food-labor floor / collapse
early-warning (villager-side, perception-gated: pantry is
perceived) rescues fragile villages generally is a new
question, not a staffing successor. If taken up: pre-register
fragile-village definition from this distribution, lever =
food-labor floor when pantry/capita crosses threshold,
primary = lost villages + people deaths on fragile subset,
fresh band suggestion **241101–241116** (not in findings/
tracker/live claims or today's evidence; full-repo
whole-token rg timed out under load — successor must verify
before spending; 239/240 are Loop A claimed). Not spent here.

## Telemetry

Attempted per loop body; recorder refusal verbatim:
"telemetry-check: refusing recorder-corpus input: all 16
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these files."
Baseline not rolled; no LOUD lines beyond the refusal.

## Metric review (§14)

Frozen taxonomy discriminated cleanly (30 survivor, 1+1
distinct loss classes, displacement refuted by its own
parts). Two honest limits: (1) cause-family mapping froze
`dehydration` and "a wound that wouldn't close" into
`other` — verbatim-listed, and neither changes a primary
class here, but a successor taxonomy should bucket them
subsistence/sickness-family explicitly; (2) n=2 losses can
refute a *common* staffing precursor, it cannot bound a
rare tail-risk — the claim is "no mechanism found, park",
not "staffing proven safe at any n". Convergence:
**converged (negative)** for organic staffing, unchanged;
collapse-tail blank answered as noise-on-fragile-seeds.

## Village assessment

Who thrived: point-monoculture controls won 16/16 including
a 20-death village; staffed villages won 14/16 with better
wave-5 reach (unlock 9v6, faced 2v1) and fewer
player-flagged deaths (36v47). Who died and why: two
food-poor seeds — one starved/sickened with no medic born
to it, one was monster-wiped with its medics in the fight.
Missing capability was not role assignment; it was food
margin (both seeds) and fight survival (235104). Blank
filled: the collapse-tail question. Blank remaining:
fragile-village rescue (general, above) and full-seat
thinness both legs (predecessor finding, unchanged).

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy / collapse tail
  — sim-collapsetail-b diagnosis of organicpool2 losses:
  235103t starvation-cascade+healer-absence (no medical
  person either leg, healer picks 2 then cease d41, control
  buried 20 and won), 235104t monster-wipe (healer 49%
  band-high, 4 deaths d63, medical staff died in fights).
  Role-displacement refuted both; no common staffing
  precursor passes paired-control + survivor-rarity +
  precedence + mechanism-link. **GO-park staffing**; tail =
  perturbation on food-poor seeds (pantry/capita d20–50
  993/652, controls 981/919). Zero code change, no new seeds.
- [open] 2026-12-12 — scale wall / fragile villages —
  pantry kcal/capita median d20–50 <~1,000 marked both
  pooled losses and 0/14 treatment survivors (3 control
  survivors also below). Candidate general lever:
  perception-gated food-labor floor / collapse early-warning
  for fragile villages; needs own prereg + fresh band
  (241101–241116 suggested, verify whole-token first).

## Files

Prereg `sim-collapsetail-b-prereg.md` (`e53c78edd`);
analyzer `scripts/collapsetail-analyze-b.js` (selftest 9/9);
proof `scripts/test-collapsetail-b.js` 25/25. Zero
`src/js` change. No push/bump/merge/live — coordinator lands.
