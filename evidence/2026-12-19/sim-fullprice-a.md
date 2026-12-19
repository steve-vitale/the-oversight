# sim-fullprice-a — full-seat price census (Loop A fleshout-20261219T0315Z)

Census, zero src/js change. Prereg frozen first
(sim-fullprice-a-prereg.md, 02cbb3e9d). Instruments 9f2f363a7
(driver cloned from r378 verbatim policy/env + daily read-only
fullprice snapshot; classifier; analyzer; proof 20/20).
Seeds fresh organic 281101–281108 (whole-token re-verified,
0 hits in preregs/scripts/evidence-md/tracker), ARM=B,
MUSTER_HOLD=sitting, DAYCAP 140, env -i, shipped defaults
(flipped unset=ON, opt-ins unset=off; envState all-unset
verified per seed). Pilot 281101–103 exit 0, panel
281104–108 exit 0, analyzer exit 0. Corpus
sim-fullprice-a-corpus/ (395 files). Heartbeat registry lock
held >120s twice at closeout (skipped, retry noted; tree
registered by coordinator).

## Verdict vs frozen bars: GO

Classification completeness: **8/8 classified, 0
unclassified**, dominant blocking terms named with seed-day
counts (window = first lesser-priced day → end, 437
village-days total across seeds; per-seed windows 47–70d).
Every village was eligible (lesser priced 8/8).

Wall (ordinary, unshaped): national-ever 5/8, final global
5/8 + regional 3/8, lesser priced 8/8 (d29–46), **full priced
1/8, full sat 1/8** (281102, both d95), lesser sat 6/8, wins
7/8, wave-4 fights 64, wave-5 fights 9 (all 281102), median
end day 92, people living 54, lost 48 deaths, exiled 0.
281104 village lost d81 (pop 0, 14 deaths; booksClose false
on the dead village, teleOnly 0 everywhere, booksClose true
7/8). Against r364–r378 (1/32 priced, 0/32 sat): this band
adds the second priced and first sat in five bands —
descriptive, fresh band, full still the exception.

## Why full does not price (the census answer)

Seed-day blocking counts in window: capstone-undelivered
411, bundle-incomplete:trade_charter:no-sealed-charter 411,
bundle-incomplete:feast_embassy:no-bundle-feast 411,
deed-w5-short 401, wave5-unfaced 399,
bundle-incomplete:military_tribute:veterans-short 382,
wave5-locked 365, deed-scale-short 316, deed-w4-short 249,
deed-crises-short 178, capstone-ready-undelivered:
military_tribute 29, deed-w3-short 24, deed-contests-short
23. **Never blocking in window: ladder-peak-short 0d**
(ladder National peak reached d19–30, all 8), deed-stage 0d,
deed-food 0d. The ladder/standing-points climb is NOT the
wall; three coupled terms are:

1. **Wave-5 deed (401d, final-day blocker 7/8).** Only
   281102 ever faced wave 5 (6 distinct, 9 fights). Wave 5
   stayed locked 365 seed-days; standing gated at exactly
   199 for 98 seed-days (281106 28d, 281104 27d, 281108 18d,
   281101 12d, 281105 11d, 281102 2d), and on **98/98 of
   those days the readiness-5 short bar included veterans**
   (armor 35d, weapons 29d co-bind). Raw standing was never
   the problem (final raw 150–552; five villages raw ≥225
   while gated 199) — the defer5 veterans bar (2 living
   wave-4 killers) is the pin, same shape as r378's 88d.
2. **Capstone bundle (411d undelivered; delivered 3/8, all
   military_tribute).** Feast ready 0/8 and charter ready
   0/8 on every window day — no bundle feast ever, no sealed
   charter ever; tribute is the only live road and it needs
   the same 2 living wave-4 veterans as the wave-5 door.
   Undelivered villages ended with living veterans 0,0,0,1,1
   (ever-wave4-killers 0–1): the pair never existed, not a
   delivery refusal. Ready-but-undelivered 29d is the
   scholar+1 payable trap (281102 27d: readiness counts the
   scholar, delivery pays 2 non-scholar; voiced truthfully
   in capture). 281101 delivered d91 (sat day) and 281103
   d67, both global — final blockers then purely deed-side
   (281101: w5 only; 281103: w4 2/3, w5 0/2, crises 2/3),
   replicating the r378 shape exactly.
3. **Scale (316d, final 3/8 regional).** 281104/106/107
   never national; they sat lesser regional (or died).
   National arrived d58–85 where it arrived — after lesser
   priced d29–46, so scale blocks the middle window even in
   eventual-global villages.

Timing squeeze: lesser sat ends runs d90–98, so full must
price by ~d90 or the run is over. 281102 priced full on its
sat day d95 — the one village that unlocked wave 5 early
(peak d51), faced 6 Producers, and finally paid tribute.
Villages that unlock wave 5 late (281101 peak d90, 281103
d66 but w4/crises short) cannot convert before sitting.

Per-seed verdicts: 281101 deed-w5-short (global, tribute
d91, sat lesser d91, pop6, 4 deaths); 281102 priced-full-sat
(global, tribute+full+sat d95, pop7, 7 deaths); 281103
deed-w4-short (global, tribute d67, pop11, 0 deaths — the
healthiest village, blocked by deeds alone); 281104
deed-w5-short (regional, village lost d81, 14 deaths —
stranger/thirst/dehydration/wild mix, never national, vets
ever 1); 281105 deed-w5-short (global d85 late, no capstone,
vets 0); 281106 deed-w5-short (regional, pop4, 10 deaths,
vets ever 0); 281107 deed-w5-short (regional, pop8, vets 1);
281108 deed-w5-short (global, no capstone, vets 1).

## Sense test: PASS

Audit shortfall lines match census final terms verbatim in
all 7 sat villages (e.g. 281101 "only 0 of 2 different
wave-5 monsters faced" = sole final term; 281103 w4/w5/
crises; 281106/107 +regional +capstone). Capstone voice
names the scholar-count payable trap honestly. Villager
errand voices name the Producer deed ("meeting one counts,
even if we run"). Orphaned table thread ("Tell me it meant
something"): 0 hits in 10 transcripts this band (r378 nit
absent). Minor: duplicate "Species agency: unlocked" line
281103; repeated "table's set" fire lines — known filler
family, not misleading.

## Panel / telemetry

Identity panel attached (medbehind-b census precedent):
sim-fullprice-a-panel.md/.json + before/after .json.gz,
decision review_required, all observed deltas 0, rest
not_observed. Instrument, not judge; no treatment exists.
Telemetry attempted verbatim vs scale-wall baseline:
3 LOUD lines (national/table/wins baseline 12/16/16 →
current 0, n=8) — adjudicated same-run as corpus-shape
mismatch: trust JSONs nest counts under census{}, recorder
reads top-level 0; actual census values national 5, table
sat 7, wins 7, exiled 0 (quiet). Baseline NOT rolled.

## Metric review

1. Classification bar bound and met; taxonomy derived from
   code terms left nothing unclassified, including the
   priced-full-sat village. Keep.
2. Seed-day dominance is window-sensitive: capstone/
   charter/feast terms tie at 411 because two bundle roads
   are dead on every day — the tie itself is the finding,
   but next census should also report final-day blockers
   (done here descriptively: w5 7/8, capstone 5/8, scale
   3/8) as a co-primary. Propose for next run, not re-scored.
3. Window start (lesser-priced) includes ~30d before
   national where scale/capstone cannot yet complete;
   dominant-term ranking survives that, absolute counts
   inflate. Note for next prereg.
4. booksClose false on village-lost seed only; guardrail
   wording should exempt pop-zero endings next time.

## Ranked blanks for next build arm

1. **Living wave-4 veteran pair supply** — binds wave-5
   unlock (98/98 stall days), tribute readiness (382d), and
   hence w5 deed (401d). One lever, three terms. Class:
   villager-intelligence/policy (pair-banking, mentoring a
   second killer, protecting veterans) before any gate
   change; gate numbers are Steve's (readiness demand is a
   design call, steve-call if retuned).
2. **Feast/charter roads dead 411/411d** — bundle supply:
   no bundle feast, no sealed charter in ordinary play, so
   capstone has one road and it shares blank 1's pair.
   Class: policy/supply (villagers/policy pursuing bundle
   feast or charter seal), not gate.
3. **Scholar+1 payable trap 29d** — readiness ready,
   delivery refuses; already voiced truthfully. What the
   scholar pays is an open steve-call (sim-findings);
   do not invent.
4. **Scale middle-window 316d** — national d58–85 vs lesser
   d29–46; regional sat 3/8. Known scale-onramp axis work.
5. Crises deed 178d / final 1/8 — minor, watch only.

Reachable: full priced+sat reachable in ordinary play
(1/8 this band) but only via early wave-5 unlock + veteran
pair + tribute; feast/charter capstones unreachable as
observed. Fun/winnable: lesser reliably winnable (7/8
wins), full a near-miss story the audit tells honestly.
Convergence: GO census; scale-onramp not converged — full
2/40 priced, 1/40 sat across r364–r378+this band
(descriptive).
