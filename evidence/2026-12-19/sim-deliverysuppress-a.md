# sim-deliverysuppress-a — early-delivery suppression mechanism census (Loop A fleshout-20261219T0915Z)

Prereg frozen first (sim-deliverysuppress-a-prereg.md, a2e7985f8).
Instruments 8f9fa2e24 (proof 8/8). Census ONLY on committed
corpora: feastverb 285101-108 + feasttiming 288101-108, both legs,
DAYCAP 120, ARM=B, MUSTER_HOLD=sitting. Zero src/js change, zero
fresh sims — corpora carried every field the prereg named.
Census output: sim-deliverysuppress-a-census.json via
scripts/deliverysuppress-census-a.js. Canon: docs/CANON.md read;
no feast/bundle/ladder canon doc exists in the manifest (nearest:
docs/TABLE.md, docs/SCALE.md) — mechanism below is code+corpus,
not invented canon. Heartbeat script timed out twice (registry
lock contention with live siblings); noted, not retried in a loop.

## Verdict vs frozen bars: GO — dominant mechanism named (A-family 14/16)

Completeness: 16/16 treatment seeds classified, 0 unclassified.
Classes: A1+A4 8, A1 6, other 1 (285102), no-suppression 1
(285107). A-family 14/16 >= prereg bar 12/16. The suppressor is
candidate A, the mercy/tableActive state — and it is not
feast-specific, not tableWaiting, not the +4, not the draw.

Wall (recomputed from corpora, matches predecessors): feastverb
national-ever 5/8 vs 7/8, sat 4/8 vs 8/8, wins 4/8 vs 8/8,
wave-4 fights 13 vs 50. Feasttiming national-ever 5/8 vs 7/8,
sat 8/8 vs 7/8, wins 8/8 vs 7/8, wave-4 fights 13 vs 96.
Post-delivery anchored totals (16 seeds, treatment delivery day
as anchor for both legs): ambient wild fights 93 vs 831 paired
control; ambient wave-4+ wild fights **0 vs 160**; scholar
FIGHT rows 92 vs 256; link-tended events 40 vs 69.
Pre-delivery paired identity: wild + scholar fight counts
identical treatment vs control in 16/16 seeds — trajectories
were the same village until delivery day, then break. That
kills draw-chaos as the primary story: the break sits AT
delivery, in every seed, in the direction the code predicts.

## Mechanism chain (code trace)

Delivery (src/js/table.js ladderDeliverCapstone, feast branch
~L293-305) writes only pg.ladderCapstone/Day/Detail and voices
embassy + mercy lines. It does NOT set tableWaiting (corpus:
tableWaiting days before delivery = 0 in 14/16; the 2 exceptions
had a lesser offer already waiting). The state that matters is
derived: tableActive() (table.js L1258-1281) returns true from
ANY capstone delivery until table phase 'done' — "a village that
delivers and never sits stays under sanctity" (its own comment).
Early delivery therefore opens an indefinite sanctity window
weeks before any seat is priced. Every reader:

Suppresses fights (A1): villagerMonsterTick off (game.js:21288),
patrol contact nulled (game.js:8452, patrol walks empty
perimeter, +1 trust, combat XP only), monsterTurn contact off
(game.js:24999), treeline/door re-engage off (game.js:12915,
12978), expeditionMonster hard gate (npc-triggers.js:294
'table_sits' -> villager-agency.js:803), favor outing/forage/
water/company blocked (favor-*.js). Scholar startCombat is NOT
gated — scholar fights continue post-delivery (92 rows) but at
~1/3 control volume, because ambient contact that fed them is
off and hunts (below) are deleted.

Suppresses hunts + climb (A2): winPlanHavenTick deletes the
villager's win-plan under tableActive (win-plan.js:3874-3877).
Plans are the hunt/standing engine: no plan, no directed
wave-3/4/5 hunt launches, and planActorsAtHaven (win-plan.js:
4682) finds no actors, so winPlanBondsTick's link tending
(win-plan.js:4572-4603, tendLink +8 trust weekly on trust<50
primary links) starves. Corpus: tended events post-anchor
40 vs 69 control, with the big gaps exactly where national was
lost (288108: 0 vs 17, lead-seasoned 0 vs 3; 288106: 1 vs 10,
1 vs 3; 285102: 0 vs 9, 1 vs 3). Link formation itself is NOT
blocked — links keep forming post-delivery (propose calls and
activeLinks grow in most seeds) — trust seasoning is what
stalls, so the third seasoned lead link forms late or never.
That is the national cost, mechanistically.

Suppresses crises/raids (A3): havenRaidTick off
(havenGrowth.js:558), lingering gorge held (havenGrowth.js:241).
Secondary (A4): no ambient kills -> no new veterans, w4 deed
stalls (deed w4 at delivery 0 in 14/16, end <=2 in 11/16);
overtimeScaleFight off (overtime.js:154) is minor here.
Voicing-only readers: convoTopics.js:561, conversation.js
tableWaiting branches, havenGrowth.js:434, app.js capstone
panel. Policy readers (competent.js, read-only this arm):
tradePeer/courtWarm stop after delivery but both are opt-in
OFF in these runs (envState: only FEASTVERB/FEASTTIMING set) —
latent, not the corpus mechanism. hierarchy.js's one delivered
read (_charterRoadVoice, ~L3038) only silences a voice line.
Driver muster hold was 'sitting', so muster/march were not
mercy-held (corpus muster rows ta=1 ts=0 confirm mercy active,
sitting false, march proceeded).

Control contrast proves timing, not feast: control seeds that
delivered military_tribute late (d58-94, deeds/national mostly
banked) show the same post-delivery wild-fight collapse
(285101: 13.14->0 per10d; 285106: 16.09->2; 288107: 27.36->
0.56) with nothing left to suppress. Control 285103's early
feast delivery (d26) replicates the treatment shape in
miniature (14.8->1.04, regional final, national never).

## Candidates B, C, D — dead or latent

B (+4 bundle standing): dead. Stage at assembly = 3 in 16/16
(buy-out requires it; served path too), stage caps at 3, and
counted-minus-bonus stayed >=41 in 15/16 (285103 min 37, +4 held
stage 3 for 2 days — the only seed where B did anything, and it
held a stage, suppressing nothing). Deed/seat gates read
stage/peak, not counted. B cannot suppress fights or climb.
C (draw/assembly chaos): dead as primary. Pantry at assembly
13.0k-108k, end pantry healthy, pop end treatment >= control in
most seeds, starvation ~0 (predecessors). Assembly and delivery
are same-day in 15/16 so corpus alone cannot split them by
timing — but pre-delivery paired identity (16/16) plus the
control-tribute contrast (collapse at delivery with no bundle
draw at all) separates them: delivery state, not draw.
D (other): enumerated above; only latent policy readers
(tradePeer/courtWarm, opt-in off) and voicing. No other reader
suppresses fights/hunts/court/climb in these runs.

## Per-seed classification (anchor = treatment delivery day)

feastverb: 285101 del d18 A1 (wild/10d 17.65->0.68 vs C 8.49;
nat d62 kept, unsat d120). 285102 del d40 other (wild 1.96 vs
C 2.32 — no ambient collapse; scholar fights 11 vs 22, tended
0 vs 9, national lost vs C d95; climb-channel signature without
A1). 285103 del d23 A1 (0.71 vs 2.25; regional, unsat).
285104 del d31 A1+A4 (1.33 vs 12.67, w4 deed 0->0; global/won
anyway). 285105 del d35 A1 (0 vs 3.61; regional). 285106 del
d30 A1+A4 (0.77 vs 15.29, w4 0->0; national d66 then fell to
regional, unsat). 285107 del d39 no-suppression-observed
(2.88 vs 5.19, ratio 0.55 just above the 0.5 bar; w4 deed
0->3, global, won — mercy cost least where scholar hunts
carried deeds). 285108 del d25 A1+A4 (0.83 vs 12.12, scholar
fights 1 vs 18, w4 0->0; global rank but unsat d120).
feasttiming: 288101 d34 A1 (0.88 vs 15.09; regional).
288102 d35 A1+A4 (0.89 vs 3.04; regional). 288103 d59 A1+A4
(0.94 vs 12.16, scholar 0 vs 19; regional). 288104 d84 A1
(0 vs 16.67 post, but w4 deed 4 + global banked pre-delivery;
won — the existence proof that late delivery is safe).
288105 d45 A1+A4 (1.74 vs 10.77; global/won). 288106 d34
A1+A4 (0.67 vs 22.76; national d75, fell regional). 288107
d45 A1+A4 (1.09 vs 11.52, w4 0->0; global/won on lesser).
288108 d36 A1 (0.18 vs 4.36; national d66, fell regional,
lead-seasoned 0).

Village assessment: treatment villages are fed, populous, and
quiet — nobody is being eaten, and that is precisely the
problem. The galaxy ate, the world held its breath, and it
never exhaled: patrols walk empty perimeters for 60-100 days,
hunt plans are deleted the dawn they seed, link grain stops
moving, and the village stops becoming the thing the seat
prices. Control villages bleed and climb. 288104 (delivered
d84, everything banked) shows the same mercy as pure
protection. The blank filled: suppression is a state-scope
bug-class, not a timing mystery — delivery opens finale
sanctity during ordinary play.

## Sense test

Conversation voice stays human post-delivery (288103 Linh on
the table thread: "You walked out of the light and came back
breathing. Did it work?"; 285108 Elena on trust; 285101 Grace
favor want) — people, not robots, in dialogue. Behavior is
where it goes static, and silently: no villager ever voices
that hunts stopped, patrols find nothing, or link tending
ceased; the mercy line promises a window "between now and the
seat" even when no seat is priced and none is coming. Flagged
as voicing/honesty blank below; no small pure-voicing fix
taken this arm because the honest line depends on the
mercy-scope design call (what the window should be).

## Panel / telemetry

Census arm, no before/after sims: balanced panel and telemetry
comparison are not applicable and were not faked. Predecessor
panels already carry the before/after signal; this arm
explains it. No baseline rolled.

## Metric review

1. Classification bar worked: A-family definition (code readers
   + timeline) separated cleanly; the two non-A seeds are
   informative, not noise (285102 climb-only, 285107 near-bar).
2. Wild-fight rate vs paired control was the right primary
   observable; scholar FIGHT rows alone would have understated
   it (scholar combat is ungated). Next arms: report ambient
   vs scholar-initiated fights separately, always.
3. Tended-events is a proxy (other tend sources exist; 285101
   treatment tended 22 on a long horizon). A direct win-plan
   census field (plans alive per day, bondTends) would sharpen
   A2 — corpus lacks it; named here rather than re-running.
4. Horizon 120/90 inherited; classification unaffected.

## Ranked blanks for next build arm

1. **Mercy scope (steve-call + build)**: should capstone
   delivery open indefinite tableActive sanctity before a seat
   is priced? Options: mercy only once seat priced/waiting;
   mercy protects lives without deleting win-plans/blocking
   bonds tending (split tableActive readers: ambient-kill
   routers vs plan/bonds); mercy expires. Sanctity while the
   table SITS is Steve's 2026-10-12 law; delivery-extension is
   leg-2 brief §b.9 — scope of the extension is the call.
2. **Delivery-delay probe (spec, not built)**: assemble on
   FEASTVERB timing, withhold ladderDeliverCapstone until
   w4-deed>=3 or national-ever or lesser-priced+floor-wait,
   paired identical seeds fresh band, primary wave-4 fights +
   national-ever, guardrails wins/sat/starvation. Separates
   assembly value from delivery cost if blank 1 waits.
   (Sibling feastgate arm may already cover assembly gating;
   delivery gating is distinct.)
3. Mercy-window voicing honesty: line + villager voice when
   hunts/tending stall under sanctity; patrol quiet lines
   should know why it's quiet once delivery is the reason.
4. Win-plan/bondTends telemetry field in driver census so A2
   is measured directly next time.

Reachable: feast_embassy reachable 16/16 treatment; what early
delivery costs is now mechanistically named. Convergence:
census GO; scale-onramp not converged — next lever is mercy
scope / delivery gating, not assembly. FEASTVERB/FEASTTIMING
stay opt-in OFF; do not flip.
