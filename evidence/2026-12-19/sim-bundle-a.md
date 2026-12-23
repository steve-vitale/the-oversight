# sim-bundle-a — feast/charter bundle supply census (Loop A fleshout-20261219T0442Z)

Census, zero src/js change. Prereg frozen first
(sim-bundle-a-prereg.md, 4cd7e1bfb). Instruments 000f5fd41
(driver cloned from fullprice verbatim policy/env + daily
bundle census + verb wraps; classifier; analyzer; proof
22/22). Seeds fresh organic 284101-284108 (whole-token grep
incl. .json completed after prereg: only this arm's own
prereg/scripts hit — no prior use), ARM=B, MUSTER_HOLD=
sitting, DAYCAP 140, env -i, shipped defaults (flipped
unset=ON, opt-ins unset=off incl. CHARTERCOURT/
COMPETENT_SURPLUS_FEAST; envState all-unset verified per
seed). Pilot 284101-103 exit 0, panel 284104-108 exit 0,
analyzer exit 0. Corpus sim-bundle-a-corpus/ (406 files).
Neutrality: 284101 re-run BUNDLE_CENSUS=0 — headline identical
(day 90, won, pop 8, regional, lesser, pantry 439, deaths 7).

## Verdict vs frozen bars: GO

Classification completeness: **8/8 classified for BOTH
bundles, 0 unclassified.**
- FEAST dominant: **supply-exists-never-assembled 7/8**,
  supply-never-exists 1/8 (284108, max potential 5).
  Assembled 0/8, delivered 0/8.
- CHARTER dominant: **trade-links-never-formed 6/8**,
  trade-links-sparse 2/8 (max 1 active trade link).
  Trade polity qualified 0/8, sealed 0/8, delivered 0/8.

Wall (ordinary, unshaped): national-ever 6/8, final global
4/8 + regional 4/8, lesser priced 8/8 (d36-51), **full priced
0/8, full sat 0/8**, lesser sat 6/8, wins 6/8, wave-4 fights
48, wave-5 fights 1, median end day 90, people living 56,
lost 74 deaths, exiled 1 seed (284103, 60 exiled days).
Capstone delivered 1/8 (284103 military_tribute d67 — the
vetpair arm's road; feast/charter delivered 0/8, replicating
fullprice's 411/411 on a fresh band).

## Why the feast bundle never assembles

Supply is NOT the wall in 7/8: the pantry could fill >=6 of
12 slots on 229 seed-days (potential-strict >=6; first
potential d12-37, long before lesser priced d36-51 — no
window truncation). Three slots are near-free state facts
(guest_of_honor + kept_recipe ~every day, keepsake_channel
71-129d/seed armed). The failure is assembly, in two layers:

1. **The draw serves one food slot.** A feast's served items
   are whatever fresh-first pantryDraw (game.js:31368) pulls
   to cover a small cost (1,500-3,661 kcal observed) — it
   concentrates on the earliest-spoiling stack ("54×
   Purslane"). All 13 feasts held served sheet count 3-4 =
   3 state facts + exactly ONE food slot (or zero). Draw-
   preview sheet over 780 seed-days: count 3 on 503d, 4 on
   167d, 5 on 18d, **6 on only 2d** (284101). Potential >=6
   on 229d vs draw-complete 2d: the ingredients coexist in
   the pantry but never co-serve, because nobody — policy or
   engine — selects served items for the sheet. Four slots
   never exist in pantry potential on any day in any seed:
   crafted_centrepiece (pemmican), hunted_meat (raw animal),
   medicine_brewed, explorers_rare. Effective pool is 8
   slots; 6 needed means 3 of the 5 live food slots
   (monster/preserved/garden/foraged/cooked) on one table.
2. **Policy never attempts assembly.** Buy-out: 0 attempts
   in 8 seeds despite pantry >=8,000 kcal on 57-130d/seed
   (641 seed-days) — feastBundleBuyOut has no policy caller
   (app.js Haven button only), so the guaranteed road is
   never taken in sims. HostFeast: only 13 attempts in 5/8
   seeds (0 in 284102/103/104/107/108) — eveningFeast's
   dusk/at-Haven/recentGives>=1500/cadence gates rarely align
   even with armed surge 71-129d/seed and at-Haven 75-105d.
   And when feasts happen, timing ignores the sheet (feasts
   on potential-short days; 284101's 2 draw-complete days
   hosted no feast).

Classification answer: supply-exists, assembly-never-attempted
— policy verb + served-item selection, not supply, not gate
(stage>=3 reached d19-37 all seeds; bundle flag alone would
have made feast ready).

## Why the charter never seals

The seal requires a trade-shaped national court, which
requires >=3 seasoned trade peer links to be the FIRST
qualifying polity (lead > belong > covenant > trade), and
nationalLive via any other shape forecloses sealing forever.
Observed: trade links formed in only 2/8 seeds, max 1 active
(284107 seasoned 1, trust 69; 284106 trust 32, unseasoned).
proposeTrade attempts 18 total: 16 in exiled 284103 (d86-137,
after lead national d66 — every one formed nothing; targets
already-linked or opinion<10 refusals), 1 each in 284106/107
(both formed). Six seeds never attempted a trade proposal at
all. Meanwhile lead polity qualified 21-92d in 5 seeds and
belong 29d in 284104; courts answered lead:host x5,
belong:swear x1 (d58-71) — after which charter sealing was
structurally impossible in those 6 villages, and the other 2
never went national. Trade polity qualified 0 seed-days.
This is not a gate refusal at delivery (ready 0d, delivery
attempts for charter 0) and not seasoning attrition (never
reached 2 links): the trade road is never pursued early
enough to compete with the lead road the policy actually
walks. CHARTERCOURT pursuit exists but is opt-in OFF.

## Sense test: FAIL on voicing (the bundle requirement is
## effectively unknowable in play)

- Feast sheet: the planner (app.js:17486) shows menu items
  but never the bundle count, slots, or the 6-of-12 rule;
  plan.bundle is computed by the engine and rendered nowhere.
  The only pre-completion signals are the buy-out button and
  "; the feast bundle is open" on the ladder bar — neither
  says what a bundle is, that a served feast can complete it,
  or how close tonight's table is. Post-feast lines name the
  menu, never the sheet ("54× Purslane... hunger feels like
  a rumor") — a player cannot learn why no bundle completed.
  Knowledge-gating blank: if you don't know, it doesn't show
  — and here it never shows.
- Charter: full-seat audit names the roads only as a list
  ("no capstone deed delivered (military tribute, trade
  charter, or feast embassy)", 5 lines) with no hint that
  sealing needs a trade-shaped court BEFORE going national
  another way — the foreclosure is silent and irreversible.
  Worse, a single unsealed trade link already voices as
  "charter" with tariff crises ("Thornfield tests the
  charter... tariff drops to 500") — the word is spent on
  the link, so "no sealed charter stands yet" reads as
  contradiction. Capstone voice names only ready roads;
  never-ready feast/charter are never voiced (0 lines).
- Repeated filler noted, not misleading: "🎁 You find a small
  bundle tucked where you'll find it" x177 across captures;
  barter line "traded something with someone for something
  else" repeated verbatim. Feast emotion lines vary honestly.

## Panel / telemetry

Identity panel attached (census precedent): sim-bundle-a-
panel.md/.json + before/after .json.gz, decision
review_required, observed deltas 0. Instrument, not judge.
Telemetry attempted verbatim vs scale-wall baseline: 3 LOUD
lines (national/table/wins baseline 12/16/16 -> current 0,
n=8) — same corpus-shape mismatch as fullprice (trust JSONs
nest counts under census{}; actual national-ever 6, lesser
sat 6, wins 6, exiled 1). Baseline NOT rolled.

## Metric review

1. Classification bar bound and met for both bundles; the
   taxonomy separated supply from assembly cleanly. Keep.
2. potentialStrict (all-pantry sheet) overstates reachable
   supply — it is an upper bound, and the draw-preview sheet
   is the honest served proxy. The gap between them (229d vs
   2d) IS the finding; next prereg should make draw-preview
   completeness co-primary so "supply-exists" can't be read
   as "easily assemblable".
3. Verb-wrap ok flag: proposeTrade returns null on refusal,
   which the wrap logged ok=true. Attempt counts are exact;
   formed/refused must be read from link census, not ok.
   Fix wrap ok semantics next census (null return = refused
   for propose*).
4. feastsHeld from feastLog max-length is exact here (log
   cap 60 never hit); note the cap for longer horizons.

## Ranked blanks for next build arm

1. **Feast assembly verb (policy) + sheet voicing (UI)** —
   cheapest live road: competent policy buys out the bundle
   (8,000 kcal, affordable 641 seed-days) or hosts on
   draw-complete days; player-facing, render plan.bundle in
   the feast planner (count + slots filled/missing) so the
   requirement is knowable. Either half alone leaves sims or
   players blind. Class: policy + voicing, no gate change.
2. **Served-item selection** — if buy-out is meant to be the
   Joja path, not the only path, hostFeast's draw could
   prefer slot-diverse items; design call (fresh-first is
   Steve's anti-rot law — steve-call before touching draw
   order). The 4 dead slots (pemmican/raw hunted/brewed
   medicine/rare) are supply blanks under this: villagers
   never stock them.
3. **Charter foreclosure voicing + early trade pursuit** —
   name the trade-court requirement before national locks
   (court staging line / ladder bar), and/or policy pursues
   trade links before lead qualifies (CHARTERCOURT exists,
   opt-in; its flip evidence is another arm's). Without
   pursuit, charter capstone is decoration in ordinary play:
   0/8 qualified, 0/8 sealed, second band running.
4. eveningFeast alignment (0 feasts in 5/8 seeds despite
   armed+at-Haven+pantry) — recentGives/dusk gates; watch,
   subsumed by blank 1 if assembly verb lands.

Reachable: feast_embassy reachable via buy-out today (never
attempted); via served feast effectively unreachable as
drawn (2/780 draw-complete days, 0/13 feasts). trade_charter
unreachable in ordinary play as pursued (0/8). Convergence:
GO census; scale-onramp not converged — full priced 0/8 this
band, feast/charter roads still dead, now with mechanism:
assembly/selection + policy verb + voicing (feast), pursuit
+ silent foreclosure (charter). Supply is not the wall.
