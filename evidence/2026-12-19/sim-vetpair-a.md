# sim-vetpair-a — living wave-4 veteran pair supply census (Loop A fleshout-20261219T0442Z)

Census, zero src/js change. Prereg frozen first
(sim-vetpair-a-prereg.md, 1cb0cee52). Instruments d22ce0067
(driver cloned from fullprice verbatim policy/env + daily
read-only vetpair snapshot; classifier; analyzer; panel
builder; proof test-sim-vetpair-census-a.js 35/35 — prereg
named test-sim-vetpair-a.js, but that file already exists as
the prior VETPAIR lever proof (863e84df4) and was not
overwritten; naming deviation recorded here). Seeds fresh
organic 283101–283108 (whole-token re-verified, 0 hits in
preregs/scripts/evidence-md/tracker, 0 seed filenames),
ARM=B, MUSTER_HOLD=sitting, DAYCAP 140, env -i, shipped
defaults (flipped unset=ON, opt-ins unset=off, VETSHAPE
unset; envState all-unset verified per seed). Pilot
283101–103 exit 0, panel 283104–108 exit 0, analyzer exit 0.
Corpus sim-vetpair-a-corpus/ (403 files). Det-gate: seed
283101 rerun recorder-off (scratch EVIDIR) — headline
identical (day 91, won, pop 8, deaths 2, global, lesser,
fights by wave identical, w>=4 kills 4): instrument is
observation-neutral on the tested seed.

## Verdict vs frozen bars: GO

Classification completeness: **8/8 classified, 0
unclassified**. Identity cross-reads (livingVetCount vs
capstone veterans vs readiness5 veterans) matched on every
daily row (0 mismatches) — scholar-counts rule verified in
code (ladder.js countLivingVeterans / standing.js
livingVeteranIds(5): distinct w>=4 killers, alive + roster,
current scholar counts) and in data. teleOnly 0, booksClose
true 8/8.

Wall (ordinary, unshaped): national-ever 7/8, final global
7/8 + regional 1/8, lesser priced 8/8 (d32–71), **full
priced 4/8, full sat 3/8** (283102 d81/90, 283103 d64/90,
283105 priced d78 unsat, 283107 d96/96), lesser sat 4/8,
wins 7/8, wave-4 fights 36 / kills 25, wave-5 fights 18 /
kills 15, median end day 90, people living 53, lost 54
deaths, exiled 0. Against fullprice band (full 1/8): this
fresh band is far richer in kills — descriptive only, band
variance and/or master movement since f49beda20; not a
convergence claim.

## Why the pair is missing — census answer

**This band, mostly it isn't: pair-achieved 6/8** (74 pair
days total). Classes: pair-achieved 6,
kills-unattributed-or-nonroster-only 1 (283104),
one-killer-only 1 (283106). No same-killer-repeat,
killers-died-before-pair, never-unlocked/faced-no-kill, or
window-truncated seeds. Supply decomposition:

- Kills are plentiful where wave 4 unlocks early: 40 w>=4
  kills (25 w4 + 15 w5), 20 distinct roster killers, first
  kill d49–82, second distinct killer d49–80 in the 6 pair
  seeds. Scholar kill events 20/38 roster kills, villager
  companion 18/38 — pair supply is roughly half scholar,
  half companions; one scholar (Kieran, 283107) personally
  took 8. Killer fates: died 6/20 (the wild 3, contest 1,
  arena 1, dehydration 1), left-or-removed 9/20 (mostly
  tribute payment), alive at end 5/20. Killer death did not
  break any pair this band — second killers arrived before
  first killers died, or a third stood behind.
- The two failures are supply-timing, not pair erosion.
  283104: the ONLY w>=4 kill in 90 days was by a foreign
  ally (village_3_p2, Herald d76) — roster killers 0 despite
  deed w4 faced 3, global scale, pop 11. Standing pinned
  199 for 30d, 30/30 veterans-short; final blockers w5 deed
  + capstone. 283106: one roster kill total (Nino, Herald
  d82), 9 days before lesser sat d91, never national
  (regional sat) — no time and no second killer.
- Timing squeeze is real only at the late tail: lesser
  priced d32–71, sat d90–96; first-kill-to-sat gaps 9–45d.
  Pair seeds formed the pair d49–81 (snapshot day; kills
  0–1d earlier), comfortably before sat except 283101
  (pair d81, sat d91) and 283105 (pair 1 day, d77, tribute
  paid d77, full priced d78).
- Stall accounting (window lesser-priced → end, 397
  village-days): tribute veterans-short 276d, standing-199
  stall 92d, and **92/92 stall days veterans-short** — the
  defer5 pin shape from fullprice (98/98) replicates even
  in a pair-rich band, because the stall sits in the
  pre-pair middle window. The pair arrives; the door waits
  for it.

## The payable split is the remaining pair problem

Pair-achieved ≠ tribute-payable. Payable pair (2 non-scholar
living veterans on a snapshot day) in only 3/6 pair seeds;
283103/283107/283108 ran scholar+1 pairs
(pair-payable-short). Outcomes diverged:
- 283108: pair 16 days (Dale + scholar Ji, then Dale +
  scholar Riley), deed gate fully ok, global — sole final
  blockers capstone-undelivered / veterans-short. The
  scholar+1 trap was the whole full-seat story; sat lesser
  d90. Capstone voice named it truthfully twice ("1 of 2
  payable... The count that calls it ready includes you,
  and you cannot be the one who leaves... Close that gap
  and no other gate the ledger names stands in the way" —
  Anna Flatland).
- 283107: escaped on sat day itself — Maya + Sari became
  the payable pair d96, tribute + full + sat all d96.
- 283103: delivered d52 by paying **Ivan and "Someone"** —
  the second "veteran" was village_spl_21_29711_p0, a
  foreign ally whose Herald kill (d52) never counted toward
  readiness (roster check) but DID count at delivery:
  table.js ladderDeliverCapstone's isLiving has no roster
  check (vpOf !dead + not scholar), unlike
  countLivingVeterans/livingVeteranIds. removeVillager on a
  non-roster vid trivially satisfies the off-roster verify.
  Capture line: "◈ THE TRIBUTE — Ivan and Someone walk out
  of Haven in the table's service". Haven paid a person who
  never lived there. Src fix warranted (roster check in
  delivery selection, mirroring ladder.js) — NOT landed
  this arm per assignment; ranked blank 1.
- 283101: pair + tribute delivered (Theo+Ruth d86) yet full
  never priced — sole final blocker deed-w4-short (faced
  1/3 distinct wave-4 types; both w4 kills were Reunions).
  Pair supply solved, deed variety not.
- 283105: full priced d78, never sat, won=false, pop 1 —
  post-delivery collapse (thirst d82, starvation d82, the
  night d82, arena d84; 12 deaths total). Priced-but-unsat
  by village collapse, not by any gate.

## Village assessment

283101 (lesser sat d91, pop 8, 2 deaths): late lesser
(d71), Theo/Ruth/Amy kill chain d73–85, tribute paid, Amy
(scholar killer) died in a contest d90; blocked by w4 deed
variety alone. 283102 (full sat d90, pop 4, 10 deaths):
Stan's 4 scholar kills d59–65, died in the wild d67, Sari
+ Valeria paid tribute d81; monster deaths 7 of 10 — the
village bled for the seat. 283103 (full sat d90, pop 9, 2
deaths): healthiest village, pair d49, tribute via the
Someone anomaly d52. 283104 (lesser sat d90, pop 11, 5
deaths): comfortable, global, and veteranless — comfort
without a killer. 283105 (full priced, unsat, pop 1, 12
deaths): all-companion kills (Eamon/Mara/Rosa), tribute
d77, then thirst/starvation collapse. 283106 (lesser sat
regional d91, pop 10, 7 deaths): Nino's lone d82 kill, no
national. 283107 (full sat d96, pop 5, 6 deaths): Kieran's
8-kill scholar run, died of dehydration d73, Maya carried
the pair to sat-day delivery. 283108 (lesser sat d90, pop
5, 10 deaths): Dale alive throughout, two scholar partners
died in the wild (Ji d72, Riley d89), payable trap sole
blocker. Death causes band-wide: monster 14, a stranger
10, the wild 8, ambush 4, wound 3, rest scattered.

## Sense test: PASS with one named failure

Capstone/payable voices truthful and specific (quoted
above; 283101 Vasyl names Theo+Ruth and the w4 deed gap
correctly). Transcript sample (283104 Salvador) coherent:
"I asked Ingrid about the food I needed — Ingrid's gone.
Still need hands" (Ingrid died d65, stranger — true).
Failures: (1) "Ivan and Someone walk out of Haven" —
foreign ally named Someone, paid as Haven tribute (blank
1). (2) Veteran-kill SYSTEM line is a fixed template
("Oh — OH. Everybody saw that, right? X just put down Y...
on CAMERA. That's a veteran kill, folks. REMEMBER the
name") — repeated verbatim for every kill incl. two
"Someone" instances; readable as System showmanship, but
no variation across 40 kills. No orphaned table thread
seen.

## Panel / telemetry

Identity panel attached (census precedent):
sim-vetpair-a-panel.md/.json + before/after .json.gz,
decision review_required, all observed deltas 0, rest
not_observed. Instrument, not judge; no treatment exists.
Telemetry attempted verbatim vs scale-wall baseline: 3
LOUD lines (national/table/wins baseline 12/16/16 →
current 0, n=8) — adjudicated same-run as corpus-shape
mismatch (trust JSONs nest counts under census{}; recorder
reads top-level 0); actual census values national-ever 7,
table sat 7, wins 7, exiled 0. Baseline NOT rolled.

## Metric review

1. Classification bar bound and met; taxonomy covered the
   band, but 7 of 10 classes went unused — the band was
   pair-rich where fullprice was pair-poor. Class counts on
   n=8 are band descriptions, not rates; a confirm band is
   the next-run call if Steve wants the pair rate.
2. Daily snapshot lags intraday events by up to a day:
   pairFirstDay and analyzer delivered day read 0–2d after
   the kill/delivery (283103 delivered d52, first delivered
   snapshot d54). payablePairDays misses intraday payable
   pairs (283107 d96). Next census: record kill-day pair
   formation from the log + death days, snapshot as check.
3. Fate 'left-or-removed' conflates tribute payment,
   leavers, and sat-day departures (9/20 killers). Next:
   join removeVillager reason / leavers list.
4. veteransShortDays in analyzer counts from d2; evidence
   window numbers recomputed lesser-priced→end. Fix
   analyzer window next time.
5. Proof filename deviation (see header) — prereg named a
   taken file.

## Ranked blanks for next build arm

1. **Tribute delivery pays non-roster killers** (283103
   "Ivan and Someone"): table.js ladderDeliverCapstone
   isLiving lacks the roster check that
   countLivingVeterans/livingVeteranIds both have. One-line
   class fix + proof (foreign-ally kill must not be
   payable; scholar+1 must refuse honestly). Also decide:
   should foreign-ally kills count anywhere, or nowhere
   consistently? Readiness says nowhere, delivery says
   payable — pick one (steve-call if ally credit is
   intended design).
2. **Scholar+1 payable trap** (283108 sole blocker, pair
   16d, deed ok): existing steve-call (what the scholar
   pays); this band adds a clean sole-blocker instance.
   Do not invent.
3. **Roster-kill supply in comfortable villages** (283104
   zero roster kills, global, pop 11; 283106 one kill d82):
   villager wave-4 fight outcomes flee/die vs kill —
   pair-banking/mentoring policy class, not gate.
4. **Post-delivery collapse priced-but-unsat** (283105
   full d78 → pop 1, thirst/starvation): mercy window
   protects lives from monsters, not from thirst; is an
   unsat full seat by collapse intended? Watch / steve-call
   if it recurs.
5. **Deed w4 distinct-faced variety** (283101 faced 1/3
   with 2 w4 kills same type): minor, watch.

Reachable: pair 6/8, tribute delivered 5/8, full priced
4/8 sat 3/8 this band — the full road is walkable in
ordinary play when kills come early; the binding terms
moved to payable split, deed variety, and late-tail supply.
Convergence: GO census; scale-onramp not converged on one
band — pair supply is band-variable (fullprice pair-poor,
this band pair-rich), stall-199 veterans pin replicates
92/92.
