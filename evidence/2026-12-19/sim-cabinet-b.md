# sim-cabinet-b — evidence (GO pool+deposit / administration blank next)

Run fleshout-loop-b-20261219T0430Z, axis winnability-chain.
Prereg committed before any sim: sim-cabinet-b-prereg.md
(c384b8e15). Build 40a72299e [needs-eyes], instruments
2b5955ea2. Canon: CANON.md, DISEASES.md, MEASUREMENT.md
§§9-12,14-15. Convergence state: converging on cabinet
supply (shaped substrate only, no organic claim);
CABINETPOOL/MEDSUPPLY/MEDDEPART stay opt-in, no flip in-arm.
Heartbeat at start and retry both blocked by registry lock
(>120s / 30s timeout); noted, did not block.

## Audit headline (which gate actually bound)

The cabinet roll was per-TILE, not per-building: one ruin
per seed, one 8% throw, one 3-dose bottle at most —
E[doses]=0.24 per village (genMap game.js ~11486; same
single roll per beyond-board building ~12193, cache none
by design; villagers clamp 0..8 so beyond cabinets are
scholar-only). Canon's 8% is per dwelling in spirit ("a
medicine cabinet survives here and there"); the tile's own
voices speak of houses plural. Structural mismatch, not a
rate error — so the lever kept the canon rate and fixed
the unit it rolls on.

## Lever built (opt-in CABINETPOOL=1)

Per-building cabinet rolls: ruin/building tile = cluster of
8 dwellings; existing roll is dwelling #1 byte-identical;
7 extra rolls at the same 8% from an independent stream
hashed from (worldSeed,x,y), each hit appending one rare
bottle to tile loot. genMap/beyondTile RNG streams never
shift — flag-on maps differ only by appended medicine, so
pairing is exact (5/8 seeds produced identical outcomes;
the 2 divergent seeds are the 2 deposit seeds, plus
253107's empty search identical both legs). Cache excluded.
Absent/=0 exact identity, proof-pinned. No rate/dose/kind/
gate/price/perception change.

## Verdict vs frozen bars (§14 binding, no re-score)

**GO** — all bars pass.
- PRIMARY census: treatment home-ruin bottles 7 pooled on
  6/8 seeds (21 doses) vs control 0/8 (bar >=4 and >C).
  PASS. Control census 0 is the meddepart substrate exactly
  (control wall numbers reproduce meddepart treatment:
  national 4, wins 6, people 60, sickness 8 — pairing check).
- PRIMARY deposit: doses deposited 6 pooled on 2 seeds
  (bar >=3 on >=1), searches 3 pooled on 3 seeds (bar >=2),
  doses/search 2.0, empty searches 1/3 (was 3/3). PASS.
- GUARDRAILS: sickness 5 vs C 8 (<=+2), people 51 vs 60
  (<=+3), searcher deaths 0, wins 7>=5, national 4>=3,
  table sat 7>=5, lost 1<=3. PASS.
- HONESTY clean (knownDay, deposit=found, no double search,
  found<=census per seed, fates 3/3 unresolved 0).
- VALIDITY clean (8/8 both legs, labels exact, 0 errors).

## Funnel both legs (pooled 8 shaped fragile seeds)

Control (MEDSUPPLY+MEDDEPART): census 0 bottles/0 doses,
notices 28, picks 3, departs 3, searches 3, empty 3,
doses 0, conversion 100%, alignProtected 2. Sick
person-days 275, ability cures 58, medicine cures 0.
Treatment (+CABINETPOOL): census 7 bottles/21 doses on
6 seeds (253109 antiparasitic, 253124 antibiotics, 253175
antibiotics, 253187 antibiotics, 253192 both kinds,
253193 antiparasitic; 253107/253172 none), notices 30,
picks 3, departs 3, searches 3, empty 1 (253107, census
0), bottles found 2, doses found/deposited 6 (Paisley
253109 antiparasitic d9-10; Fiona 253187 antibiotics
d5-6), conversion 100%, alignProtected 2. Sick
person-days 331, ability cures 57, medicine cures 0.
4 census bottles on unsearched seeds (253124/253175/
253192x2/253193) never entered play — no pick fired there
(perception/contact blank from meddepart unchanged).

## The honest caveat: deposited doses were never administered

Medicine cures 0 both legs despite 6 doses in pharmacies
from d6/d10. Two distinct administration blocks, both
documented, neither this arm's lever:
- 253109: duty holder present 87/88 days, but deposited
  antiparasitic matches none of the sick mix (tick fever
  11 PD, radiation 2, bad belly 1, food poisoning 1;
  antiparasitic cures gut rot only among villager-mapped
  diseases). Kind-match lottery.
- 253187: antibiotics deposited d6, wound fever 33 PD
  after — kind match exists (antibiotics cure wound
  fever) — but NO medic-duty holder on any day
  (eligHaven 0 throughout; ability cures 0). Nobody whose
  job it is to administer. Doses sat at 3 all run.
So treatment's better wall numbers (wins 6->7, table
6->7, people 60->51, sickness 8->5) are NOT a medicine
mechanism: they are trajectory perturbation on the 2
deposit seeds (253109 lost/national/86d -> won/regional/
89d, people 9->1; 253187 won/regional/90d -> won/
national/103d) via deposit trust/loot-sequence knock-ons.
Claimed as perturbation only. The pool+deposit chain is
proven; administration is the next blank.

## Wall numbers (shaped fragile 8, paired; shaped != organic)

Control: national 4, table sat 6 (full 0, lesser 6), wins
6, wave4 unlock 7, wave5 unlock 2, wave5 faced 2,
faced-or-won-early 6, median 90d, lost 2, people 60,
sickness 8, subsistence 10.
Treatment: national 4, table sat 7 (full 0, lesser 7),
wins 7, wave4 unlock 7, wave5 unlock 2, wave5 faced 2,
faced-or-won-early 7, median 90d, lost 1, people 51,
sickness 5, subsistence 9.

## Proof (scripts/test-cabinet-b.js, 991/991)

Census 160 seeds counted: bottles 15->95, doses 45->285,
P(any) 15/160 (9.4%) -> 74/160 (46.3%, analytic 48.7%);
flag-ON loot exact superset per seed (original roll
preserved), tile types identical, extras all rare
medicine; absent/=0 deep identity 5 seeds; beyond
building superset, cache identical + medicine-free;
generated cabinet searched->deposited end-to-end (doses
== census, ruin exhausted, pharmacy exact). Analyzer
selftest 8/8 (GO, census-pass/deposit-fail SUBSTRATE-
MISSING, census-fail, instrumentation, validity, honesty).
test-meddepart-b 61/61 and test-medsupply-b 43/43 still
green. Old-code-fails: cabinetPool* absent on master
without this change (asserted in proof).

## Panel (§15, instrument not judge)

cabinet-b-panel.md/.json + before/after .json.gz attached;
compare with --intervention-flags MEDSUPPLY,MEDDEPART,
CABINETPOOL declared. Decision review_required (exit 2):
table/win +0.125 change_watch, national delta 0, village
deaths/run +0.375 regression_watch (panel counts all
deaths incl. scholar-side rows; analyzer people deaths
51 vs 60 — different populations, both reported), most
metrics not_observed (pseudo-panel from field legs).
Panel does not override verdict.

## Telemetry

Attempted vs scale-wall baseline; recorder refusal
verbatim, baseline not rolled:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these files."
(exit 2)

## Sense-read (verbatim)

Treatment returns truthful — bottle named, pharmacy
deposit voiced, empty search honest where census was 0:
"🩹 Paisley is back from the ruin with Antiparasitic
(mebendazole) — left in the pharmacy for whoever needs
it. \"Label says what it kills. Now we have some.\""
(253109 d10; known since d6, sick in hall, pharmacy bare)
Same shape Fiona antibiotics (253187 d6). Esperanza
empty-handed (253107 d16) matches census 0 — no fake
find, no re-search. No deferrals occurred. Sense flag:
the pharmacy then sits stocked and silent for 80+ days
in both deposit seeds — a stocked pharmacy nobody uses
reads robotic in transcript terms; that is the
administration blank below, not a voice defect in this
lever (no new voice added; return voice pre-existing).

## Village assessment

Who thrived/died: 6/8 won control, 7/8 treatment; lost
both legs 253175 (26d, village rank, census antibiotics
never searched — died before any pick). Searchers Fiona,
Paisley, Esperanza all home alive; nobody died on the
errand. Sickness deaths down 8->5 and people 60->51 are
perturbation on 2 seeds, not medicine (zero doses
administered). Missing capability now, in order:
(1) administration — deposited medicine needs a duty
holder present AND kind-match against the actual sick
mix; 253187 had the right bottle and no healer at all,
253109 a healer and the wrong bottle; (2) contact —
4/7 census bottles sat in ruins no errand ever searched
(253124/253192/253193 no pick, 253175 died early);
perception/pick coverage unchanged from meddepart;
(3) beyond-board buildings still scholar-only supply.
Blank filled: cabinet pool scale. Blank documented:
administration + contact.

## Metric review

Metrics held; no re-score. Notes: (1) census primary was
the right pool instrument — deposit alone on 3 searches
would have been a coin flip, census on 8 ruins measured
the lever directly (7 vs 0, E 5.12 vs 0.64). (2) The
deposit bar passing with medicine cures 0 shows deposit
is not the downstream endpoint Steve cares about;
administration (doses consumed / medicine cures) should
be primary in the next arm, with duty-holder presence
and kind-match as its substrate checks (§14b). (3) Wall
improvement without mechanism is perturbation — future
arms on this substrate should expect 2-seed divergence
swings of this size and not read them as lever effect.

## Findings for coordinator (do not edit hidden_files here)

- [open] 2026-12-19 — cabinet pool — GO: CABINETPOOL
  per-building rolls census 7 bottles/21 doses on 6/8
  shaped seeds vs control 0; searches 3, empty 1/3,
  doses deposited 6 on 2 seeds, guardrails pass, pairing
  exact (sim-cabinet-b evidence). No flip in-arm; confirm
  needs fresh fragile band + Steve eyes [needs-eyes on
  build commit].
- [open] 2026-12-19 — medic administration — deposited
  doses never administered: 253187 antibiotics vs wound
  fever 33 PD but no duty holder any day; 253109
  antiparasitic vs tick-fever/radiation mix (kind
  mismatch), duty present. Administration is the next
  blank after supply+conversion.
- [open] 2026-12-19 — medic contact — 4/7 census bottles
  in ruins no errand searched (no pick on 253124/253192/
  253193, early death 253175); beyond-board buildings
  remain scholar-only (villager clamp 0..8).
