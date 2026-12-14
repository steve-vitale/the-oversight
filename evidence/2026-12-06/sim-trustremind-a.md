# Periodic trust-shortfall reminder — evidence (arm sim-trustremind-a)

Run: fleshout-20261206T0215Z (Loop A), axis scale-onramp.
Prereg frozen: sim-trustremind-a-prereg.md (e57a68d75).
Build: b0ce9cb6b [needs-eyes] (hierarchy.js + ONTOLOGY +
driver/analyzer/proof). Base master d99ce2c4f. Canon read:
docs/CANON.md, docs/SCALE.md (seasoned 30d+trust40, formed
at 30), ONTOLOGY seasoning/drift/trustvoice rules; no canon
doc covers a periodic reminder — stated in prereg, not
invented. Trustvoice evidence+prereg cloned for shape.

## Verdict: NO-GO at pilot (frozen bars, no confirm spend)
Pilot 8 seeds both legs (164101-164108, SITVERB=0 150d
census), analyzer scripts/trustremind-analyze-20261206.js,
trustremind-pilot-summary.json:
- POOL: present and far larger than sized — 332 eligible
  old-cold link-days, 17 episodes, 4 episodes >=31d across
  8 seeds (prereg pilot pool bar: >=30 link-days, >=2
  reminders). Control reminders 0, control coverage 0.
- COVERAGE: armed 286/332 = 86.1%, below the frozen 90%
  primary bar. Every >=31d episode contained >=1 reminder
  (longUnreminded 0 armed vs 4 control), but 46 eligible
  days sat outside any reminder's 30d window — mostly
  drift-deferral: 164106 (6d) and 164108 (20d) episodes
  opened with a drift crossing, the reminder deferred a
  full season by design, and the frozen coverage definition
  credits only reminder lines, not the drift line that
  actually told the player. 164104's second village_1
  episode (19d) likewise fell inside a prior cadence stamp.
- ANTI-SPAM: BREACH. Per-link min gap 30d and max 1/day
  held, total 15 reminders is inside the pool-tied budget
  (33 at pilot scale), but 164104 heard 9 reminders —
  over the frozen per-seed cap of 8. That village held six
  distinct old-cold fires (Ashford, Stonebridge, Thornfield,
  The Bloodied, Emberhold, The Red Table; 164 eligible
  days), max 2 reminders per link. Volume was pool-driven,
  not per-link spam — but the bar binds as written.
- TRUTHFULNESS: 15/15 reminders named a fire eligible at
  fire (age>=30, trust<40, lead, not conquered, mercy
  inactive), no digits, tending verb present. PASS.
- IDENTITY: identityDiffs [] — per-seed outcomes identical
  both legs. Voice-only claim holds; no RNG consumed. PASS.
- Instrument errors 0 both legs, all 16 runs.
Pilot gate required anti-spam to hold on pilot; it did not,
and pilot coverage already misses the primary bar's level,
so confirm extension 164109-164116 was NOT run (frozen
rule: breach -> stop, no confirm spend; no re-score).
Per prereg, default flipped to opt-in TRUSTREMIND=1 before
final commit; unset/=0 is the exact old transcript. The
pilot corpus ran the default-ON build b0ce9cb6b (armed leg
flags trustremind null); driver armed leg now sets =1 so
the armed voice reproduces under the flipped default.

## Wall numbers (both legs identical, SITVERB=0 census, pilot 8)
National-ever 6/8, table offered 7/8, wave5 7/8, wave4 8/8,
won 0 (sitting pinned off), village-lost 4/8, deaths 812
both legs, median gameDays 151. End rank national 6,
regional 1 (164105 lost d96), village 1 (164102 lost d47).

## Sense-read (every distinct armed shape)
Only lead shapes fired in corpus (no peer old-cold pool):
(1) "X has bowed past a season and still keeps its distance
— the bond is old enough; it's the trust that's short. Tend
that fire: grain, a visit, a kept promise. Waiting won't
warm it." (2) "X's bond with Haven is past its season and
still cold — age isn't what's missing; it's the trust
that's short. A tended fire remembers who fed it; go tend
it." Peer shapes fixture-proven only. Judgment: lines are
truthful, named, actionable; the verb is tending, never
waiting; no meter numbers. First fires landed exactly at
age 30 in 11/15 cases (the season boundary moment reads
honestly: the bond just failed to season and is named).
164104's 9 lines over 151 days (~1 per 17 days, six fires)
does not read as spam in transcript terms — each names a
different cold bond — which is precisely why the per-seed
cap, not the voice, is the metric-review item below. One
nit: variant (1) "has bowed past a season" at exactly age
30 is season-complete, not past it; acceptable, same
register as formation copy.

## Village assessment
Half the pilot villages died (164102 d47 village-rank,
164105 d96 regional, 164103 d132 and 164106 d151 national
but emptied to 1/0 living); deaths are monster pressure
(expedition 306, villager combat 262, combat 170 of 812),
not scale failure — 6/8 reached national and wave 5.
The cold-bond story is 164104: national, 9 living at d151,
yet six bonds sat trust-short past their seasons across
the run (Emberhold trust35 at age30, still 38 at age60;
The Bloodied 22->25). Under the old voice those bonds were
named only if a formation or crossing happened to speak;
armed, each was named monthly. 164101's single cold bond
(The Hungry Road, trust35->39 over 61 eligible days) is
the trustvoice Emberhold shape exactly, now reminded at
d92 and d122. Blank partially filled: the reminder voice
works and is truthful, but it ships opt-in only because
the frozen volume/coverage bars missed — the silent-cold-
bond blank remains open in the default game.

## Proof / panel / telemetry
- scripts/test-sim-trustremind-a.js PASS 12/12 pre-corpus
  (default-ON build) and post-flip (opt-in). Inherited
  test-sim-trustvoice-a.js PASS 13/13 pre-corpus.
- Panel §15 at pilot scale (disclosed deviation: prereg
  panel was confirm-scale; pilot NO-GO earns no confirm
  spend, so panel ran the 8 pilot seeds): balance-panel
  competent 164101-164108 150d, before TRUSTREMIND=0 /
  after TRUSTREMIND=1, --intervention-flags TRUSTREMIND.
  Decision review_required with zero delta on every metric
  (table win/sitting 0.875 flat, village deaths 80.25 flat)
  — descriptive rows drive the status, trustvoice precedent.
  Compare attached:
  trustremind-panel-compare.md (+ .json, panel .json.gz pair).
- Telemetry-check vs scale-wall baseline: REFUSED
  (recorder-corpus, exit 2, expected); baseline NOT rolled.

## Metric review
Two bars mis-measured what they claimed, both in sizing/
definition, not in the voice: (1) Per-seed reminder cap 8
assumed <=4 cold fires per village; the pool held six in
one village and 332 eligible days in 8 seeds (~4x the
sizing guess from trustvoice drift counts). A pool-scaled
budget (the prereg's own episodes+ceil(days/30)+4 formula,
which held: 15<=33) is the honest anti-spam bar; a flat
per-seed cap punishes villages for having more cold bonds
to name. (2) Coverage credited only reminder lines while
the design deliberately defers to a same-day drift line —
the player WAS told on those 26+ days (164106/164108), so
coverage understates voice coverage. Next run should
either credit a drift-voiced episode opening toward
coverage or shorten deferral to ~7 days (reminder then
lands while the crossing is fresh), and re-prereg the
budget pool-scaled. Identity/truthfulness bars did real
work and passed clean. No mid-run re-score was taken;
confirm seeds 164109-164116 remain unused by this arm.

Convergence: scale-onramp converging (reminder voice built
and truthful, held opt-in on frozen bars; wall unchanged
by design). Residual blank for next arm: re-prereg with
pool-scaled budget + drift-credited coverage (or 7d
deferral), fresh band, default-ON decision on those bars.
Peer-shape corpus firing also still unproven naturally.
