# sim-medadminconfirm-b — prereg amendment 2 (screen horizon 60d)

Committed BEFORE any treatment sim. Bars, selection
criteria thresholds, tiers, tier order, stop rule,
pool, guardrails, flip rule unchanged.

Lean validation (amendment 1) PASSED exact on
288101/288120/288122: pc, tier, deposited,
stashMatchPD, sickPD, qualified all identical to
full driver. But lean 150d still costs ~15s CPU/seed
and the box is under sibling load (load avg 12-18);
12 lean rows in ~5 min projects >90 min screening.

Amendment: lean screen horizon 150d -> 60d
(sickconfirm screen precedent: selection reads
days 20-50 pc, which a 60d truncation cannot change;
deposit/match/sick qualification computed within
the 60d window). Wave-1 check from full-driver
medDaily/events: qualification at 60d identical to
150d on all 32 seeds (288120 dep60=3 match60=49
sick60=53; 288122 dep60=3 match60=15 sick60=18;
288101 dep60=3 match60=0; no other seed deposits).
A seed whose first deposit lands after d60 will not
qualify — disclosed selection narrowing, same for
every pool seed, decided before treatment.
Lean rows screened at 150d before this amendment
(12 rows, seeds >=288133, none qualified) are
DISCARDED and those seeds rescreened at 60d in pool
order, so every lean row shares one horizon.
Paired legs remain fresh full-driver 150d both legs;
substrate/primary/guardrails judged there as frozen.
