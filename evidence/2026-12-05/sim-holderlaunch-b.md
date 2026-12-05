# sim-holderlaunch-b — evidence (holder-launch preference + GEARACCESS deposit pair)

**Verdict: NO-GO** (frozen prereg §3, `sim-holderlaunch-b-prereg.md`).
All three PRIMARY bars pass — any-tier seed spread 6 → 8 (+2, bar
+2), wave-4+ expedition kills 6 → 13 with kill seeds 3 after (bar
≥2), B-HOLDER-IDLE stranded 8 → 3 (bar ≤ before−2) — and the
mechanism fires hard (260 holder-launch party launches, 18
deposits). The run fails ONE guardrail: G-DEATHS under the
all-deaths definition, +10.52/100d (bar ≤ +2.0), while the
villager+person definition passes at +0.32. Both levers stay
env-gated OFF; no default flip. Kill taxonomy (§14a):
**METRIC-BROKEN guardrail, concept alive** — the all-deaths array
counts monster deaths, so a lever that doubles expedition kills
mechanically inflates its own guardrail (see Metric review); the
primary mechanism did exactly what it was built to do. This is
not CONCEPT-DEAD and not a re-score: NO-GO stands as frozen, and
the corrected guardrail belongs to the NEXT run's prereg. One
genuine cost signal rides along and must not be waved away:
villages lost 6/16 → 10/16, communityLost regression_watch
(+0.25), median survival 150 → 139d.

**Pilot gate (§1):** first 8 seeds both legs — fires 140 (≥2),
any-tier seeds 3 → 4 (no regression), idle stranded 6 → 3 (≤
before). Gate passed; remaining 8 seeds ran both legs; judged on
16. Legs paired on substrate `2d4fe54df` (lever commit), base
master `2bf5bce29`, band 113801–113816 fresh (prereg §1),
competent verbatim, 150d, substrate flags pinned both legs
(VETREENGAGE/PARTYSIZE4/FLEEREPAIR2/FIGHTALLY2/SENSEEXPED/
SPEARGATE/BOWOPEN/PARTYSTART/TIERSTRIKE=1; before GEARACCESS+
HOLDERLAUNCH unset, after both =1).

## Frozen bars (§3) — exact numbers

| Bar | Rule | Before | After | Pass |
|---|---|---|---|---|
| P-SPREAD | any-tier seeds ≥ before+2 | 6 | 8 (+2) | pass |
| P-KILLS | kills ≥ before AND kill seeds ≥2 | 6 kills, 5 seeds | 13 kills, 3 seeds (113803:4, 113810:7, 113811:2) | pass |
| P-IDLE | idle stranded ≤ before−2 | 8 (5 seeds) | 3 (1 seed) | pass |
| G-DEATHS vp | vp deaths/100d delta ≤ +2.0 | 9.65 | 9.97 (+0.32) | pass |
| G-DEATHS all | all-deaths/100d delta ≤ +2.0 | 74.69 | 85.21 (+10.52) | **FAIL** |
| G-LEAD | lead deaths ≤ before+1 | 0 | 1 | pass |
| G-COMMUNITY | panel communityLost 16/16, ≠ regression_signal | 0.375 | 0.625, regression_watch, 16/16 | pass |
| W0 validity | 0 instrument errors; tierstrike/partystart/allyFromStart; flags match leg | — | — | pass |
| INSUFFICIENT | holder fires <3 or deposit fires <3 | 0/0 | 260 / 18 | not hit |

Analyzer: `scripts/analyze-holderlaunch-b.js --selftest` 16 checks
PASS; compare in `holderlaunch-b-compare.json` (verdict NO-GO).
Proof: `node scripts/test-holderlaunch-b.js` 29 checks PASS,
re-run post-corpus (encounter-gear staged fixture: geared scholar
with party, homebody phase-blade holder launches + voiced under
HOLDERLAUNCH=1, inert off, score byte-identical off-after-on).
Gearaccess proof still 31/31.

## What the pair did

Expedition contact roughly doubles: wave-4+ pool 99 → 159,
fought rows 31 → 51, any-tier rows 18 → 34, tier strikes
131 → 237. The idle blank drains almost everywhere: before-leg
idle holders (Marni eq 116d on 113814, David/Yuki/Nina/Benjamin)
all launch after; the only surviving idle cluster is 113806
(LaToya/Lena/Farid, eq ~31–34d), a seed where the after leg is
trajectory-identical to before (standing 675 both, 0 fires) —
no party launch ever included them. Funnel: 139 tier>1 weapon
grants before (scholar 84 / villager 53 / corpse 2), 108 after
(63/44/1); deposits 18 across 6 seeds; B-SCHOLAR-SPARE persists
(14 seeds/49 → 13/37 — scholar keeps best upgrade, grants keep
arriving); corpse takes still 0/0. Kills concentrate: 113810
alone goes 0 → 7 kills, standing 199 → 990, survived; 113811
village-lost d111 → survived standing 625 with 2 kills; 113803
0 → 4 kills, standing 199 → 450. Against that, four villages
that survived before are lost after (113802 d76, 113804 d135,
113805 d131, 113813 d107, 113815 d139 — five flips, one save
113811, net +4 lost): holders walking out means more parties in
the wild, more fights, and villages that were quietly surviving
at standing 199 get spent. Villager+person deaths actually fall
218 → 211; top causes both legs "the wild" (104/91) and monster
(62/62) — the cost is village collapse, not a death spike.

## Wall numbers

Before: national 0/16, table — (not observed), wins 0/16, wave-4
16/16, wave-5 9/16, median survival 150d, villages lost 6/16.
After: national 0/16, table —, wins 0/16, wave-4 16/16, wave-5
9/16, median survival 139d, villages lost 10/16. The scale wall
did not move — best standing 990 (113810 after) is still
regional; no national in either leg. Kills and standing pile up
on the good seeds; the second-link/standing wall binds scale,
not gear or launch selection.

## Balanced panel (§15)

`holderlaunch-b-panel.md` attached (16 paired cases, decision
review_required — screen only). Community loss 0.375 → 0.625
(+0.25, interval −0.0625 to 0.5, regression_watch — G-COMMUNITY
passes on the frozen rule); village deaths/100d 75.04 → 84.86
(regression_signal — the same all-deaths definition as the
failed guardrail, monster deaths included); national 0 → 0.

## Telemetry

`telemetry-check.js` vs scale-wall baseline, metrics
national,table,wins,exiled: **recorder-refusal as expected** —
"refusing recorder-corpus input: all 16 --current rows carry
top-level anchorCommit…" Reported as-is; baseline not rolled.

## Village assessment + sense-testing

Who thrived: 113810 after (standing 990, 7 wave-4+ kills, 35
holder launches — the pair's best village, a regional power that
still never reaches national), 113811 after (saved from d111
loss, 625), 113806 both legs (675, untouched by the lever — its
three idle holders never got asked because no launch beat ever
included them). Who died and why: the after leg spends quiet
villages — 113802 collapses d76 after 15 holder launches
(before: lost d138 at standing 615), 113813 d107 (before:
survived, 425). The preference is indiscriminate: it asks the
blade-carrier first every launch, so geared villagers are always
out, and a village whose strength was staying home loses its
strongest people to the wild's attrition. That is a person-like
failure mode, honestly: the village over-uses its champion.

Voice: the launch beat fires 260 times naming holder + weapon
(proof-captured lines: "X hefts the Phase blade. 'This thing
didn't come to me to hang on a wall. I'm walking with you.'" /
"'Ask X,' someone says at the fire…"). The corpus say-recorder
does not retain these lines (vetSays filter), so transcript
sense-read is via the proof fixture + fight logs, not the
corpus — an instrument gap, documented below. Fight logs read
sensibly (party at the door together, tier strikes in any-tier
rows). Gear still has no wider social life (no wants/refusals/
boasts; corpse tier>1 still never taken) — the gearaccess blank
stands outside this arm.

## Metric review (§14)

G-DEATHS' second definition is broken as frozen: "all deaths"
is the panel villageDeaths array, which records monster deaths
too (1688 → 1803 total while villager+person deaths fall
218 → 211; expedition kills 6 → 13 and fought rows 31 → 51
guarantee inflation). A guardrail that punishes the primary
metric's success cannot judge this lever family. NO-GO stands
(§14: never re-score the same run); proposed for the NEXT prereg:
guardrail = vp deaths/100d ≤ +2.0 AND villages-lost delta ≤ +2
AND communityLost ≠ regression_signal — the village-collapse
cost (6 → 10 lost, median −11d) is real and must be priced, just
not through monster corpses. Also next: gentler preference
(holder bonus only when plan needWave ≥4, or ask-first with a
rest/cooldown so the champion isn't out every launch) is the
obvious lever refinement if the confirm prices the collapse
cost. Convergence: **converging** — funnel now drains end to
end (deposit → equip → launch → tier strikes → kills); the open
question is cost, not contact.

## Files

Prereg `sim-holderlaunch-b-prereg.md` (incl. pre-sim npcMaxDist
correction); corpora `perseed-holderlaunch-b-{before,after}/`
(16+16); analyses `holderlaunch-b-{before,after}-analysis.json`,
`holderlaunch-b-compare.json`; panel `holderlaunch-b-panel.md` +
`.json` + `holderlaunch-b-panel-{before,after}.json.gz`. Lever in
`src/js/companion-score.js` + `villager-brain.js` + `win-plan.js`
+ `villager-agency.js` (HOLDERLAUNCH env-gated OFF; GEARACCESS
unchanged, OFF), instruments
`scripts/holderlaunch-field-driver-b.js`,
`scripts/analyze-holderlaunch-b.js`,
`scripts/build-holderlaunch-b-panels.js`, proof
`scripts/test-holderlaunch-b.js` 29/29. No push/bump/live-verify
— coordinator merges --ff-only, merged locally pending ship.
