# sim-gearaccess-b — evidence (census + GEARACCESS pilot)

**Verdict: NO-GO** (frozen prereg §4, `sim-gearaccess-b-prereg.md`).
GEARACCESS (scholar deposits spare tier>1 weapons to the armory in the
daily gear pass, env-gated OFF by default) fires and converts two new
seeds to any-tier fighting, but net any-tier seed spread rises only
7 → 8 (bar: ≥10) and wave-4+ expedition kills fall 5 → 1 (bar: ≥5).
Guardrails all pass. The lever stays env-gated OFF; no default flip.
Kill taxonomy (§14a): **CONCEPT-DEAD for deposit-alone** — mechanism
staged and firing (28 deposits), metric fair and reachable (5
addressable seeds), concept insufficient on its own: the next break
downstream (equipped holder never launches, B-HOLDER-IDLE 8 seeds /
13 stranded after) eats the gain. Do not retry deposit-alone without
a holder-launch mechanism paired.

**Adoption note:** 2130Z run timed out with census complete, lever +
proof landed (31/31), and a partial after-leg (6/16 seeds,
112961–112966). This adoption-finish (2330Z) re-ran the FULL 16-seed
after leg in one process per prereg §1, overwriting the partial
(driver refuses overwrite, so partial was moved aside first). The
re-run's first 6 files are byte-identical to the timed-out partial —
determinism spot-check passed for free, no stitching. Before/after
legs stay paired on base substrate `456119acb` (lever commit
`370795a23`); branch rebased onto current master only after judging.

## Frozen bars (§4) — exact numbers

| Bar | Rule | Before | After | Pass |
|---|---|---|---|---|
| PRIMARY spread | any-tier seeds ≥ before+3 | 7 | 8 (+1) | **FAIL** |
| PRIMARY kills | w4+ expedition kills ≥ before | 5 | 1 | **FAIL** |
| G-DEATHS | vp deaths/100d delta ≤ +2.0 | 10.14 | 10.31 (+0.17) | pass |
| G-LEAD | lead deaths ≤ before+1 | 5 | 4 | pass |
| G-COMMUNITY | panel communityLost 16/16, ≠ regression_signal | 0.500 | 0.5625, regression_watch, 16/16 | pass |
| W0 validity | 0 instrument errors; tierstrike/partystart/allyFromStart; flags match leg | — | — | pass |
| INSUFFICIENT | lever fires <3 | 0 | 28 fires | not hit |

Analyzer: `scripts/analyze-gearaccess-b.js --selftest` 12 checks PASS;
compare in `gearaccess-b-compare.json` (verdict NO-GO). Proof:
`node scripts/test-gearaccess-b.js` 31 checks PASS (encounter-gear
staged fixture: geared scholar with party).

## Stage 1 census (before leg, GEARACCESS unset)

Supply is NOT the blank. 123 tier>1 weapon grants on 15/16 seeds
(floor ≥8 on ≥5 — met many times over), of 571 total grants.
Weapon grants by source: contest 53, broadcast-player 41,
villager-kill 20, capstone 6, kill-corpse 3. By destination:
**scholar 69, villager 51, corpse 3** — the scholar is the single
biggest sink. Blanks: **B-SCHOLAR-SPARE met, 10/16 seeds, 42 stranded**
(chosen, largest); B-HOLDER-IDLE met, 7 seeds / 10 stranded;
B-CORPSE-LEFT met, 3 left on 3 seeds (takes = 0 — nobody ever takes
tier>1 corpse loot); B-UNEQUIPPED not met (0 rows — a villager who
holds tier>1 equips it). Any-tier fought rows 15 on 7 seeds, tier
strikes 81, kills 5 on 3 seeds (112965:1, 112968:2, 112969:2),
fought pool 27 / evades 31.

## Stage 2 pilot (after leg, GEARACCESS=1)

28 deposits across 10 seeds (112971:6, 112963/112966:4, 112968:3,
112961/112962/112965/112973/112975:2, 112969:1; six seeds 0).
Mechanism visibly works where it lands: seed 112961 gains its first
any-tier row ("R2: Adrian strikes for 194 (tier x1.5) (aimed 2.5x)
(x1.3) (680 left)" vs The Eulogy — still fled), seed 112962 gains
one ("R1: Minh strikes for 47 (tier x1.5) (958 left)"). Any-tier
seeds 8, rows 10, tier strikes 60. But seed 112968 — before-leg's
best village (standing 755, 6 any-tier rows, 2 kills, Rosa/Moldir/
Sofia tier-armed) — collapses after (standing 199, village-lost
d143, 1 fought row, 0 any-tier, 0 kills), and 112965 dies d104
instead of surviving (its 1 kill survives, Ruby's tier rows
byte-identical). Fought pool shrinks 27 → 16. Net: +2 conversions,
−1 loss, kills 5 → 1. Scholar-spare persists on 7 seeds / 37
stranded after (partly by design: lever keeps scholar's best pack
upgrade per slot, analyzer counts it spare; new grants also arrive
between passes). B-HOLDER-IDLE grows to 8 seeds / 13 stranded —
gear now reaches villagers who never launch. B-CORPSE-LEFT 2 left,
not met. Weapon grants after 108 on 15 seeds (dest scholar 62 /
villager 44 / corpse 2 — trajectory churn moves grant counts too;
legs are paired-seed, not identical-trajectory).

## Wall numbers

Before: national 0/16, table — (not observed), wins 0/16, wave-4
15/16, wave-5 8/16, median survival 150d, villages lost 8/16.
After: national 0/16, table —, wins 0/16, wave-4 15/16, wave-5
7/16, median survival 145d, villages lost 9/16. The scale wall did
not move; no village in either leg reached national.

## Balanced panel (§15)

`gearaccess-b-panel.md` attached (compare of
`gearaccess-b-panel-{before,after}.json.gz`, 16 paired cases,
decision review_required — screen only). Community loss 0.500 →
0.5625 (+0.0625, interval −0.125 to 0.25, regression_watch);
national 0 → 0; village deaths/run 93.3 → 87.8 (no_material_signal);
deaths/100d 74.98 → 73.62. G-COMMUNITY passes on the frozen rule.

## Telemetry

`telemetry-check.js` vs scale-wall baseline, metrics
national,table,wins,exiled: **recorder-refusal as expected** —
"refusing recorder-corpus input: all 16 --current rows carry
top-level anchorCommit… Recorder corpora are compared with
sweep-compare tables, never against a run baseline here." Reported
as-is; baseline not rolled.

## Village assessment + sense-testing

Who thrived: before-leg 112968 (standing 755, wave 5, Rosa putting
down The Congregation/The Strike/Big Ugly/The Suburb/The Reunion on
camera, Sofia ending with a tier-4 starfall_lance equipped, Gunther
a hardlight_knife) and 112965 (standing 650, Ruby tier-striking The
Influencer to a kill). Who died and why: vp deaths 213 before / 210
after; top causes both legs "the wild" (70/71), monster (55/49),
arena (16/11), stranger (9/13), wound-that-wouldn't-close (7/11) —
combat and the wild, not starvation (6 before). 112970 dies d41
both legs (wave 3, standing 25 — never got going); 112976 d77 both.
Villages are regional-capped: standing piles to 465–755 on the good
seeds and still no national — the second-link/standing wall, not
gear, binds scale.

Do villagers act like people around gear? Mostly robotic. Nobody
wants, asks for, refuses, or boasts about a tier>1 weapon in either
corpus: grants land silently in packs, equip is automatic
biggest-gain, the armory deposit narrates only in the scholar's
voice ("You leave the … in the armory. It was gathering dust in
your pack; someone who walks into the wild can use it.") and no
villager reacts to receiving one. Corpse tier>1 weapons are never
taken (takes 0/0) even though end-of-run corpse piles hold
godslayer_spears and apex_bows (112968 before: 11 tier>1 weapons on
corpses). People-ness exists elsewhere — Gunther teaching Ground
Elder at the fireside, Rosa's veteran-kill broadcasts — but gear
itself has no social life. That is a blank, documented below, not
filled here (env-gated lever arm; voice work is its own arm).

## Metric review (§14)

Metrics held; no re-scoring. Note for next prereg: PRIMARY's
addressable pool was 5 seeds (spare-holding ∧ not already any-tier:
112961, 112962, 112966, 112971, 112975), so +3 required converting
3/5 with zero losses — demanding but fair, and the mechanism
converted 2. Kills leg is one-village-deep (112968 alone was 2/5
before, 0 after): trajectory churn from any lever that changes
who fights can swing kills ±4 without the lever being harmful
(deaths/lead/community guardrails all passed). Future gear arms
should pair deposit with holder-launch preference (the
B-HOLDER-IDLE menu lever) and consider kill-spread (kills on ≥2
seeds) alongside raw kills. Convergence: **killed-at-pilot**
(deposit-alone); gear-access axis itself converging — funnel now
mapped end to end, next break named.

## Files

Prereg `sim-gearaccess-b-prereg.md`; corpora
`perseed-gearaccess-b-{before,after}/` (16+16); analyses
`gearaccess-b-{before,after}-analysis.json`,
`gearaccess-b-compare.json`; panel `gearaccess-b-panel.md` +
`.json` + `gearaccess-b-panel-{before,after}.json.gz`. Lever in
`src/js/villager-build.js` (GEARACCESS env-gated OFF), instruments
`scripts/gearaccess-field-driver-b.js`,
`scripts/analyze-gearaccess-b.js`,
`scripts/build-gearaccess-b-panels.js`, proof
`scripts/test-gearaccess-b.js` 31/31. No push/bump/live-verify —
coordinator merges --ff-only, merged locally pending ship.
