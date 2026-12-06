# Capstone delivery census — EVIDENCE (arm sim-capstone-a)

Run: fleshout-20261206T0515Z (Loop A), axis scale-onramp.
Base master a88038edd; prereg 653f0e1e6 frozen before
corpus, build f4d37d554. DIAGNOSTIC ONLY, scripts-only,
zero src/js. Fresh band 174101-174116 single leg x 120d
death-aware win-truncated, door substrate (DOORCHOICE=1
DOORPERSON=1, DOORVOICE/DOORREACT default ON,
WAITFULL/CAPFIRST OFF asserted = sit-first), cloned
w5contact driver + scripts/capstone-driver-20261206.js
(daily per-road ready/prerequisite census, raw-state
reads; ladderDeliverCapstone/feastBundleBuyOut wraps) /
capstone-analyze-20261206.js. Pilot 174101-174108
extension rule MET (errors 0, sat 8/8, residual 0) —
confirm run, judged on full 16. Proof
scripts/test-sim-capstone-a.js 19/19 pre-corpus (incl.
broken controls: unclassifiable/snapshot-less ->
residual-unclassified; planted classes exact) and 19/19
post-corpus. Panel §15 not run per frozen prereg (pure
diag, no before/after). Telemetry: attempted vs
scale-wall baseline — REFUSED (recorder-corpus, exit 2,
known); baseline NOT rolled.

## Verdict vs prereg (metric binding §14)
- **GATE: PASS.** Corpus 16/16, instrument errors 0,
  sat 16/16 (bar >=8), lesser sitters 15 (bar >=6).
- **PRIMARY: PASS.** Classification completeness 15/15
  lesser sitters into named capstone classes (100%, bar
  >=90%), residual-unclassified 0 (cap <=1), every sat
  seed has sit snapshot + offer day.
- **Answer: all three, ranked — delivery-actor/timing
  first (7/15), price second (5/15), dead roads third
  (charter dead on this substrate, feast rare-but-live;
  never-ready tribute 3/15).** Plus 1 full seat
  (174101) proving the chain closes when deed-ok and
  deliverable overlap.

## Class distribution (lesser denom 15, offer->sit window)
ready-but-undelivered 7 (all deed-never-ok-in-window;
deliverable-at-sit 6, window-closed-before-sit 1),
payable-short 5 (all max-payable-1, shortfall exactly
1), never-ready 3 (all tribute-max-veterans-1,
charter-max-chartered-0, feast-bundle-never),
ready-only-outside-window 0, capstone-delivered 0,
residual 0. Offer d31-58, sit d90-119, median window
54d. Deed-ok census days in lesser windows: 0 total.
Overlap (deliverable + deed-ok same day): 0. Delivery
attempts in 16 seeds: exactly 1 — the full seed's,
which succeeded.

## Why, in mechanism terms
1. **The capstone is in hand for weeks; nobody's job is
   to deliver it.** The 7 ready-but-undelivered villages
   held a deliverable capstone for 4-41 census days in
   window (first-deliverable 4-41d before sit; 6 still
   deliverable at the sit dawn itself — tribute payable
   2-4, or feast embassy ready). Delivery never fired
   because the only sim actor, sitVerbDeliverFirst,
   delivers only on a dawn the deed gate is already ok,
   and deed-ok never occurred in any lesser window
   (wave shortfall is the deed blocker, w5contact). In
   code the only other actor is the player's Haven
   button (app.js) — no villager ever proposes, voices,
   or performs the delivery. 174107 is the pure case:
   Francisco Banks sat feared d119 at D=1 (wave-5 faced
   1/2), tribute deliverable 41 straight days, veterans
   4/payable 3 at sit, zero delivery attempts. 174115:
   feast embassy ready 24 days (bundle completed
   organically d72 at National stage), never delivered.
   This is not a price or supply failure — it is a
   missing-actor / delivery-gate failure. Caveat: a
   human player CAN press the button any ready day, so
   part of this class is a policy artifact; the game
   side of it is that nothing in-world ever asks them to
   (voice below).
2. **Price: the scholar split, short by exactly one,
   every time.** 5/15 payable-short: tribute ready
   2-27 window-days, payable never above 1 — the pair
   is scholar + 1 villager, readiness counts the
   scholar (Steve 2026-11-10), delivery pays 2
   non-scholar veterans. Shortfall is 1 on 5/5, never
   more. This is the known steve-call (what the scholar
   pays), now sized at a third of lesser sitters.
3. **Dead roads: charter dead here, feast rare-but-
   live.** Trade charter: 0 ready-days, 0 chartered
   links, and 0 active trade links on 16/16 seeds —
   every link in the corpus is a primary/subordinate
   (kind-null) link; national arrived by the lead shape
   (11/16) or not at all (5/16), never trade/covenant.
   The charter road is not code-dead (proposeTrade ->
   >=3 trade bonds -> Charter beat seals it), but the
   competent substrate never takes the trade-peer road,
   so on this evidence charter is decoration. Feast
   embassy: bundle completed on 1/16 seeds (174115,
   organic hostFeast, no buy-out) and then ready 24d
   undelivered — the road works when the bundle
   happens. The 8,000-kcal buy-out was affordable in
   every window (max pantry 14,673-106,181 kcal) and
   invoked 0 times: no policy verb, player button only.
   Never-ready 3/15 are tribute supply, not roads:
   max living wave-4 veterans 1 all run.
4. **D decomposition (lesser, at sit):** D 1-4
   (median 2); pooled terms waves 26, capstone 9,
   scale 5, contests/crises/stage/food/ladder 0.
   Delivering every deliverable capstone would zero
   the capstone term for 6 at-sit villages but flip
   none to full alone — waves (mostly wave-5 faced)
   still block 13/15. Capstone is necessary paperwork
   stacked behind the w5 wall, except 174110 (D=1,
   scale only, tribute payable 4/4 in hand) and 174107
   (D=1, w5 1/2) where it is one of two last items.

## Wall numbers (16 seeds, single leg)
National-ever 11/16, regional 16/16, lesser-ever 16/16,
full-ever 1/16, sat 16/16 (15 lesser + 1 full, sit
d90-119), wins 16/16 (feared 8, beloved 7, witness 1),
wave4 16/16, wave5-unlocked 12/16, median gameDays 93,
median window 54d, villages lost 0/16, vp deaths 65
pooled, starvation 1 pooled, all deaths 1,277. No
horizon truncations: every seed sat and won. Road
totals (window census days, 16 seeds): tribute ready
192 / deliverable 112 (ready on 12 seeds, deliverable
on 7 incl. the full seed); feast ready/deliverable 24
(1 seed); charter 0/0 (0 seeds).

## Sense-test (capstone voice, verbatim)
The missing capstone is voiced truthfully exactly once
per lesser village — at the sit audit, after the seat
is taken: 15/15 ledger lines, e.g. 174115 d94 "◈ For a
full seat, the ledger still wants: only 0 of 2
different wave-5 monsters faced; no capstone deed
delivered (military tribute, trade charter, or feast
embassy)." During the 35-73d floor-wait: zero strict
capstone lines pre-sit on 16/16 seeds — no villager
names the tribute, the charter, or the embassy as
something the village owes, holds, or could deliver,
even on the 7 seeds holding a deliverable capstone for
weeks. The two delivery/bundle beats that did fire are
good: 174101 d90 "◈ THE TRIBUTE — Dale and Angela walk
out of Haven in the table's service, two fighters the
galaxy asked for by name. The village is smaller
tonight. The seat is open." and 174115 d72 "🍖 THE
BUNDLE — six different gifts on one table… The village
did not just eat — it showed what it can do." — but
neither is followed by any line connecting the deed in
hand to the seat it opens. (The frozen voice regex
also caught 791 pre-sit tribute-wagon/gift-bundle
false positives; strict count above is the honest one
— see metric review.)

## Village assessment
Who thrived: everyone — 16/16 sat and won, 11/16
national, 1 full seat (174101 witness, deed-ok 20
window-days, overlap 5, delivered d90). Who died: no
village; 65 villager deaths pooled. The blank
documented (not filled — diag): lesser villages are
not too weak to pay a capstone — 7 held one payable
for weeks and 5 were one payable veteran short — they
simply never deliver it, because delivery waits on a
deed gate that never closes and no one in the village
ever mentions the deed. Two of three roads are
effectively absent from ordinary play (charter never
staged, feast bundle 1/16), so the "choice" of capstone
is tribute-or-nothing.

## Smallest next lever (recommendation only, no build)
**Deliver-when-deliverable in the floor-wait, with a
voice.** One policy/game verb: on a dawn a village
holding a lesser offer (or any village at National
stage) has a deliverable capstone, deliver it then —
not gated on deed-ok — and say so in-world ("the
tribute is ready; two blooded fighters stand"). This
converts 7/15 ready-but-undelivered to delivered,
opens the mercy window for the remaining wait, and
removes capstone from D permanently so the w5 seek
drive (sibling arm) works against a single remaining
paperwork item. Distinct from CAPFIRST (concept-dead
under WAITFULL: delivery only on waited dawns at
D<=3); this substrate's floor-wait is 35-73d sit-first
with deliverable windows of 4-41d, a different runway
— retest as its own arm, do not assume. Ranked after:
(2) scholar-split steve-call (5/15, shortfall 1);
(3) charter road staging (trade-peer proposals in
policy/villager agency, or accept charter as a
player-chosen road and stop counting it as a sim
road); feast buy-out verb is free upside (affordable
16/16 windows) but bundle-by-buyout at stage 3 makes
feast the default road — a design call, not a fix.

## Findings for coordinator
- [open] 2026-12-06 — table/capstone — delivery census
  (sim-capstone-a): lesser 15 classified
  (ready-but-undelivered 7 [deed-never-ok 7,
  deliverable-at-sit 6, 4-41 deliverable days, 0
  attempts], payable-short 5 [shortfall 1, scholar
  split], never-ready 3 [veterans max 1], residual 0);
  charter 0 ready-days/0 trade links 16 seeds (lead
  shape 11, none 5), feast ready 24d on 1 seed, buy-out
  affordable 16/16 windows invoked 0; capstone voiced
  only at sit audit 15/15, zero pre-sit. Next lever:
  deliver-when-deliverable in floor-wait + voice.

## Metric review (§14)
Metrics held. Two honest caveats: (1) the frozen voice
regex (capstone|tribute|charter|embassy|bundle|ledger)
is dominated by false positives — tribute wagons and
gift bundles, 791 pre-sit hits vs 0 strict capstone
lines; the sense verdict rests on the strict recount,
disclosed above, and the next census should freeze the
strict regex. (2) Ready-but-undelivered partly measures
the policy's deed-ok delivery gate, not the game: a
human can deliver any ready day from the Haven panel.
The class is still the right primary — it sizes exactly
the population a deliver-when-deliverable verb (policy
or villager) would convert — but read it as
actor-gate, not player impossibility. Convergence:
converging — capstone mechanism chain named (actor
gate -> scholar-split price -> dead/rare roads), not
converged.
