# Rival famine on build/early-stakes: why it rose (2027-01-01)

Raw output: D:/owtmp/goal/famine-out/ (SIM-QUEUE 63, 63b, 63c). Scripts there: ftrace.js (per-day rival food ledger), measure-d.js (line 62 observer plus famine by day; byte-identical results to line 62 on base), probe/trips2.js (food-trip census), hsumm.js, tsumm.js.

## Is the rise real?
Per-seed vFam is heavy-tailed. Paired difference cand minus base, 97001-97064: playloop +13.0 +-7.4 (22 up, 16 down, median 0); capable +17.2 +-13.0 (19 up, 17 down). Earlier tile-fun panels (lead vs 973327966b alone): playloop 93101 +19.6 +-7.7, 94101 +12.9 +-6.5; capable 93101 -9.5 +-13.0. Playloop's rise holds across three panels; capable's is not established.
Much of it is exposure: famine is concentrated late in a run, and a few candidate runs lived far longer (97030: day 92 -> 209). On the days both arms lived (93101-93116 traces) famine was 544 vs 573; over whole runs 575 vs 775.

## Mechanism (a defect, fixed in b1ebc9b375)
973327966b shortened every food trip of two parts or more by one part so it walks in at nightfall, paying the part back on return. The rest of an asked day begun at dawn (villager-objectives.js objDepart, _dt, two parts) was already home at nightfall. Shortened, it came home at the turn into dusk with the dusk part's food, and the forager went out again at dusk for the same part: a second foodTripCatch, a second stripGround, then out all night.
Census (playloop 97017, 40 days): base 0 of 352 forager-days had two trips, dusk departures 22; candidate 154 of 356 with two trips, dusk departures 178; fixed 0 of 463, dusk departures 33. Ledger traces (6 seeds): Haven's food trips roughly doubled (614 -> 1245, 619 -> 1257, 325 -> 1458) at lower kcal a trip, more of them on rivals' own ground; rivals' kcal a trip fell (for example 3643 -> 1849). Rivals take their own ground first and shared ground only when theirs is bare (rivals.js rivalStrip); Haven's foragers choose any ground in reach. So the doubled strip landed on them.

## Pending when written
63b (measure-d arms: base, cand, norev = cand minus 973327966b, onlyfor = base plus 973327966b) and 63c (fix arm and fix traces) were still running. Read them with `node D:/owtmp/goal/famine-out/hsumm.js` (dFam on common days is the like-for-like figure).

## Correction (63b playloop arms, 64 seeds): the forager split does not explain this panel's rise
dFam vs base, whole run / on days both arms lived: cand +13.0 +-7.4 / +8.0 +-4.2; norev (cand minus 973327966b) +14.0 +-6.7 / +7.1 +-3.9. Removing the forager change leaves the rise in place, so on 97001-97064 it comes from db8e36056c or the other tile-fun commits, not from 973327966b. The asked-day split above is still a real defect (double trip, double strip) and b1ebc9b375 still fixes it, but it is not shown to be why rivals starve more here. onlyfor, the capable arms and the fix arm (63b/63c) were still running.
