# Environment arms (`process.env` reads in `src/js`)

Every name the game source reads from `process.env`, with where it is read,
what it does, what the evidence said, the substrate it was judged on, and
whether a decision was recorded. In the browser `process` is undefined, so a
`=== '1'` arm is **OFF for players** and a `!== '0'` / `=== '0'` kill switch is
**ON for players**. The "browser" column says which: `=1 turns it on` means
OFF for players; `=0 turns it off` means ON for players. `test-env-arms.js`
checks that column against the code.

`scripts/test-env-arms.js` (quick) fails when `src/js` reads a name this table
does not list. Add a row in the same commit as a new read.

Source: the w13 audit of 2026-12-23 on lead/next, building on
`evidence/2026-12-12/sim-guardform-b.md` (112 gates classified then). No
decision about any arm is recorded in DECISIONS.md, OPEN-QUESTIONS.md,
ROADMAP.md or SURVIVAL-LEVERS.md; the "decision" column quotes evidence notes.

**Substrate warning.** From about 2026-12-04 most judged sims ran with
VETREENGAGE, PARTYSIZE4, FLEEREPAIR2, FIGHTALLY2, SENSEEXPED, SPEARGATE, BOWOPEN (often GEARACCESS, HOLDERLAUNCH, FLEESTAY=narrow) set. All of those are OFF for players, and several have
NO-GO verdicts. A GO judged on that substrate is unproven for the game players
get (sim-organicstack-b, 12-12, says so itself).

Status: **STRANDED** = OFF for players, GO or PASS in evidence, no decision.

Gone from the code: CAPDRAW2 (the honest meal draw) is the default since lead/next cf4615110d, 2026-12-24, and its arm is removed.

## A. OFF for players (opt-in arms)

| name | where | browser | what it does | evidence → verdict | decision recorded | status |
|---|---|---|---|---|---|---|
| ALLYSLOT3 | fieldFights.js:1575, game.js:22751, party-wiring.js:195 | `=1` turns it on | third ally slot (fills only from SENSEEXPED/PINQUAD launch lists) | 11-18 allyslot3-b NO-GO; rerun-b NO-GO | none | no Removed on agent/w13-trickrule (the whole party fights by default; known tricks open from round 1). |
| ANSWERMAIL_DRIVE | hierarchy.js:4427 | `=1` turns it on | the leader answers accords and tend offers | 11-10/sim-answermail-drive-a NO-GO | none | no |
| ASKGATE | win-plan.js:1271 | `=1` turns it on | cost gate on ASKSWEEP (needs ASKSWEEP) | 12-18/sim-askgate-a GO pilot + pooled; flip arm sim-askflip-a NO-GO | askflip-a: "NO FLIP" | no (decided) |
| ASKSWEEP | win-plan.js:1251 | `=1` turns it on | plan-holders at Haven attempt the dawn ask on every tick | 12-18/sim-launchsupply-a NO-GO (people bar) | askflip-a: "NO FLIP" | no |
| BOWOPEN | game.js:8460 | `=1` turns it on | stage a bow at expedition departure | 11-19 bowopen-a NO-GO; 11-24 recheck-a NO-GO | turn-on "not decided" | no |
| CABINETPOOL | game.js:553 | `=1` turns it on | each dwelling on a ruin tile rolls the 8% medicine cabinet (more map medicine) | 12-19/sim-cabinet-b GO | "stay opt-in, no flip in-arm"; meddedup-b: "flips remain separate arms" | **STRANDED** |
| CELLGATE | fieldFights.js:1257 | `=1` turns it on | searcaster holds fire below the wave floor | 11-20 cellgate-a NO-GO (reverted, re-landed gated via lendfix); 11-23 cellgate-floor-b DIAG; 11-24 cellgate-holdout-b partial, no frozen verdict | none | unclear |
| CHAMPRESTRAINT | villager-agency.js:1294 | `=1` turns it on | protect the lead in wave-4 champion parties | 12-05/sim-champrestraint-b NO-GO | none | no |
| COMPWIDE | win-plan.js:2282 | `=1` turns it on | sign + launch together / widened companions (COMPWIDE needs SIGNLAUNCH) | 12-11 sim-signlaunch-a NO-GO; sim-compwide-a NO-GO | "stays opt-in" | no |
| DMGPIN | fieldFights.js:1819 | `=1` turns it on | damage lever for a pinned door trio, wave 4+ | sim-dmgpin-reprereg-b NO-GO; 11-21/sim-dmgpin-report-b GO | "flip is a design call … a buff, not a fix" | **STRANDED** (inert: needs PINQUAD+ALLYSLOT3, both NO-GO) |
| DOORFLEE2 | fieldFights.js:1850 | `=1` turns it on | hold the flee for a pinned door trio (needs PINQUAD) | 11-21/sim-doorflee2-b NO-GO | none | no |
| FIGHTALLY2 | fieldFights.js:1613 | `=1` turns it on | second ally joins villager field fights | 11-17/sim-fightallycap-b GO; sim-fightallycap-confirm-b GO | journey-endgame-r246/249/255 "stays env-gated OFF (no uplift)"; r275 "turn-on decision still owed" | **STRANDED** Removed on agent/w13-trickrule (the whole party fights by default; known tricks open from round 1). |
| FIGHTOPEN | fieldFights.js:187 | `=1` turns it on | trick-knowers open wave-4+ fights with the trick in round 1 | 10-16 sim-fightopen INCONCLUSIVE; 10-18 sim-fightopen4 INCONCLUSIVE | none | no Removed on agent/w13-trickrule (the whole party fights by default; known tricks open from round 1). |
| FLEEGUARD | fieldFights.js:1875 | `=1` turns it on | wave 4+: re-read a "hopeless" flee on live numbers | 11-24/sim-fleeguard-b GO | 11-28 integration README: "remains default-OFF … no adoption claimed"; 41/9 combined diagnostic unresolved | **STRANDED** (caveat) |
| FLEEREPAIR2 | win-plan.js:434 | `=1` turns it on | never seed a kill-hunt on a leave-counter species (Suburb) | 11-17 sim-fleerepair2-b NO-GO, -rejudge-b NO-GO, -rejudge2-b GO | "Do NOT flip on this evidence" (round-2230) came before rejudge2; nothing since | **STRANDED** |
| FLEEREPAIR3 | fieldFights.js:2706 | `=1` turns it on | a villager who leaves ends the fight (no parting hit) | 11-18/sim-fleerepair3-b "BUILD GO … fixed on landing" | none | **STRANDED** |
| FLEESTAY | fieldFights.js:730 | `=1` or `=narrow` turns it on | suppress "hopeless" flee; `=narrow` variant | fleestay-b NO-GO; fleestay2-b NO-GO; narrowstay-b GO; narrowflip-b NO-GO | narrowflip-b: "flip reverted, opt-in settled" | no (decided) |
| FOODLEVER_R5 | game.js:7981 | `=1` turns it on | racks-full smoking guard stands down | 10-13/sim-scale-wall-r5 KILLED AT PILOT; 12-16/food/README (exploratory) +5.3±3.8 days end | none | no (worth a look) |
| FRAGILEFLOOR | villager-objectives.js:1004 | `=1` or `=2` or `=3` turns it on | fragile-village food-labor floor (modes 1/2/3); heal-hands hole (needs FRAGILEFLOOR=3) | 12-12 sim-fragilefloor-b NO-GO; 12-18 sim-healhands-b NO-GO | none | no |
| FRAGILESWEEP | win-plan.js:2701 | `=1` turns it on | pantry-priced / window-aware restraint on the sweep (chain FIRSTCONTACT→FRAGILESWEEP→WINDOWRESTRAINT) | 12-12 sim-fragilesweep-a NO-GO pooled; sim-windowrestraint-a NO-GO | none | no |
| GEARACCESS | villager-build.js:1434 | `=1` turns it on | daily gear pass draws spare tier>1 weapons from the scholar | 12-04/sim-gearaccess-b NO-GO | none | no |
| GUNRATE | contests.js:223, game.js:50258 | `=1` turns it on | tier-4 contest pool weights the searcaster ×4 | 11-20/sim-gunrate-a NO-GO | reverted, re-landed gated | no |
| HEALHANDS | villager-objectives.js:1045 | `=1` turns it on | fragile-village food-labor floor (modes 1/2/3); heal-hands hole (needs FRAGILEFLOOR=3) | 12-12 sim-fragilefloor-b NO-GO; 12-18 sim-healhands-b NO-GO | none | no |
| HOLDERLAUNCH | companion-score.js:47, villager-agency.js:385, win-plan.js:483 | `=1` turns it on | homebody plan-holders launch | 12-05/sim-holderlaunch-b NO-GO | none | no |
| HOLDERSUCC | win-plan.js:1725 | `=1` turns it on | wave-5 plan passes to a successor holder | 12-11/sim-holdersucc-a NO-GO | none | no |
| HPGATE | villager-agency.js:1129 | `=1` turns it on | pinned quad skips a wave-4 door when a member / the leader is (or is projected) near death (need PINQUAD) | 11-22 sim-hpgate-b NO-GO; sim-leaderhpgate-b NO-GO (concept-dead); sim-leaderproj-b NO-GO | none | no |
| HYPOFLOOR | fieldFights.js:1903 | `=1` turns it on | floor the hypothetical-HP flee read for a pinned trio | 11-22/sim-hypofloor-b NO-GO | none | no |
| KILLBUNDLE | game.js:8798 | `=1` turns it on | a villager's kill-loot searcaster arrives with 2 fusion cells | 11-21 killlootbundle-a INCONCLUSIVE; 11-22 killloot16-a INCONCLUSIVE; 11-23/sim-killbundle-b GO | "stays env-gated, no default flip" (preregs) | **STRANDED** |
| LAUNCHREPEAT | win-plan.js:530 | `=1` turns it on | holder-launch repeat voice (needs HOLDERLAUNCH) | 12-05/sim-launchrepeat-b NO-GO pooled | "NO-GO opt-in stands" | no |
| LEADERHPGATE | villager-agency.js:1196 | `=1` turns it on | pinned quad skips a wave-4 door when a member / the leader is (or is projected) near death (need PINQUAD) | 11-22 sim-hpgate-b NO-GO; sim-leaderhpgate-b NO-GO (concept-dead); sim-leaderproj-b NO-GO | none | no |
| LEADERPROJ | villager-agency.js:1249 | `=1` turns it on | pinned quad skips a wave-4 door when a member / the leader is (or is projected) near death (need PINQUAD) | 11-22 sim-hpgate-b NO-GO; sim-leaderhpgate-b NO-GO (concept-dead); sim-leaderproj-b NO-GO | none | no |
| LEADSHIELD | fieldFights.js:707 | `=1` turns it on | lead interposes for the ally, wave 4+ | 12-05 leadshield-b and leadshield2-b PILOT-NO-GO | none | no |
| LEND | game.js:22476 | `=1` turns it on | carrier lends the best gun to the fighter | 11-20 sim-lend-a NO-GO; lendfix-a GO (fix + counter only, "no switch-on") | yes, no switch-on | no |
| MEDADMIN | game.js:36476 | `=1` turns it on | the duty holder gives stash medicine doses to patients | sim-medadmin-b NO-GO; medadminconfirm-b pooled NO-GO; 12-19/sim-meddedup-b GO pooled-16, "flip-ready" | "flip decision next (separate arm)" | **STRANDED** (tested only on a MEDSUPPLY+MEDDEPART+CABINETPOOL substrate) |
| MEDDEPART | villager-objectives.js:328 | `=1` turns it on | medicine errand becomes a committed departure, fates voiced | 12-19/sim-meddepart-b "GO CONVERSION / SUBSTRATE-MISSING" | stays opt-in | **STRANDED** (inert: needs MEDSUPPLY, NO-GO) |
| MEDSUPPLY | villager-objectives.js:317 | `=1` turns it on | villagers search known ruins for medicine when fever is in the hall | 12-19/sim-medsupply-b NO-GO | "stays opt-in" | no |
| NODEWITNESS | fieldFights.js:4123 | `=1` turns it on | node-mates who saw a villager killed gain trick-observation credit | 10-16/sim-nodewitness PRIMARY GO, SECONDARY NO-GO | none | **STRANDED** (partial GO) |
| OPINIONWARM | hierarchy.js:4656 | `=1` turns it on | sitting or sharing at a known fire warms that village's opinion | 12-18/sim-opinionwarm-b NO-GO | none | no |
| PARTYSIZE4 | villager-brain.js:2312, win-plan.js:446 | `=1` turns it on | wave-4+ plans recruit a 4th companion | 11-18 b NO-GO; rerun-b GO; confirm-b NO-GO (arm floor missed by one launch) | round-2330 "HELD / awaiting coordinator call"; turn-on owed (#2565) | held (no confirm GO); the 4th member only fights with FIGHTALLY2 |
| PINQUAD | villager-agency.js:704 | `=1` turns it on | pin a launched quad as the party | sim-pinquaddoor-b NO-GO SUPPLY-THIN, HELD (per 11-20/21 winnability rounds; note file not in this checkout) | held | no |
| PLANFIX | win-plan.js:426 | `=1` turns it on | retired no-op (superseded by PLANWAKE) | 11-16 planignite-fix-a PILOT GO; 11-17 planignconfirm-b NO-GO | retired in a code comment | no |
| PLANRESEED | win-plan.js:565 | `=1` turns it on | re-seed a hunt plan after a live sighting / expiry | 11-20 reseed-b NO-GO; reseedwide-b GO (combined, "fix stays HELD"); reseedexpiry-b NO-GO | held | unclear |
| PROFILEGATE4 | win-plan.js:457 | `=1` turns it on | wave-4+ plan holders recruit past the wanderer-profile check | 11-21/sim-profilegate-b GO; confirm-b NO-GO (instrument); sim-d3refreeze2-b re-judge GO | "default flip is a separate decision" (d3refreeze2-b), never taken | **STRANDED** |
| RANGERSTAMP | win-plan.js:1891 | `=1` turns it on | ranking used to stamp rangers | 12-12/sim-rangerstamp-a INVALID, killed at pilot | none | no |
| REALARMOR | fieldFights.js:689 | `=1` turns it on | morale race uses actual armor | 12-04 realarmor-b INSUFFICIENT-DATA; realarmor2-b NO-GO | "stays env-gated OFF" | no |
| SENSEEXPED | party-wiring.js:103 | `=1` turns it on | the launched expedition party answers a help call first | 11-19/sim-senseexped-b GO | none (STREAMLINING notes it is off) | **STRANDED** Removed on agent/w13-trickrule (the whole party fights by default; known tricks open from round 1). |
| SIGNLAUNCH | win-plan.js:2274 | `=1` turns it on | sign + launch together / widened companions (COMPWIDE needs SIGNLAUNCH) | 12-11 sim-signlaunch-a NO-GO; sim-compwide-a NO-GO | "stays opt-in" | no |
| SPEARGATE | game.js:8483 | `=1` turns it on | ranged-slot staging requires a weapon with ammo (spear does not count) | 11-19/sim-speargate-a GO (pilot) | 11-24 scale-onramp-round-1715: "turn-on NOT decided … stays open"; code comment says it is a no-op on current data | **STRANDED** (deferred, near no-op) |
| SUCCGRACE | hierarchy.js:452 | `=1` turns it on | polity survives succession / renegotiation-beat grace | 10-15 sim-succpolity GO, sim-succgrace GO → 11-14/sim-succpolity-b all legs KILLED AT PILOT | none | no |
| SUCCPOLITY | hierarchy.js:443 | `=1` turns it on | polity survives succession / renegotiation-beat grace | 10-15 sim-succpolity GO, sim-succgrace GO → 11-14/sim-succpolity-b all legs KILLED AT PILOT | none | no |
| TIER4POOL | game.js:50286 | `=1` turns it on | tier-4 contest pool weighted toward the gun when no living gun holder | 11-21/sim-tier4pool-a GO pilot + confirm | "default flip is a Steve/design call" | **STRANDED** (measured on a GUNRATE=1+CELLGATE=1 substrate, both NO-GO) |
| TRADECOOL | conversation.js:1648 | `=1` or `=2` turns it on | trade staging; decline-memory spacing (=1 3-day, =2 2-day); give-up escalation (chained) | 12-12 sim-tradestage-b NO-GO; tradecool-b and tradecool2-b NO-GO; tradegiveup-b NO-GO | "both gates stay opt-in" | no |
| TRADEGIVEUP | conversation.js:1703 | `=1` turns it on | trade staging; decline-memory spacing (=1 3-day, =2 2-day); give-up escalation (chained) | 12-12 sim-tradestage-b NO-GO; tradecool-b and tradecool2-b NO-GO; tradegiveup-b NO-GO | "both gates stay opt-in" | no |
| TRADESTAGE | conversation.js:5526 | `=1` turns it on | trade staging; decline-memory spacing (=1 3-day, =2 2-day); give-up escalation (chained) | 12-12 sim-tradestage-b NO-GO; tradecool-b and tradecool2-b NO-GO; tradegiveup-b NO-GO | "both gates stay opt-in" | no |
| TRICKOPEN | fieldFights.js:786 | `=1` turns it on | lead's known trick doubles ally strikes that round | 12-11/sim-trickopen-a NO-GO | "stays opt-in" | no |
| TRUSTREMIND | hierarchy.js:355 | `=1` turns it on | trust reminder voice | 12-06/sim-trustremind-a NO-GO | yes: code comment says default OFF per prereg | no |
| VETPAIR | win-plan.js:850 | `=1` turns it on | second-veteran pair hunt | 11-24 vetpair-b DIAG-GO (census only); 12-12 vetpair-a NO-GO | none | no |
| VETREENGAGE | game.js:22868, villager-brain.js:2308, win-plan.js:410 | `=1` turns it on | veterans who fled re-seed a hunt | 11-16 vetreengage-a PILOT GO; confirm-a NO-GO | "stays OFF" | no |
| VETSEEK | villager-agency.js:1002, villager-brain.js:2311, win-plan.js:694 | `=1` turns it on | wave-4 veteran seek trio / trick-aware target (VETTRICK needs VETSEEK) | 12-11 sim-vetseek-a NO-GO; sim-vettrick-a NO-GO | "stays opt-in" | no |
| VETSHAPE | standing.js:173 | `=1` turns it on | count living-or-dead veterans for the wave-unlock shape | 10-17 sim-vetshape GO (diagnostic, "default stays OFF; steve-call"); 10-24 vetshape-a NO-GO; 11-04 vetshape-b DIAG-NO-CANDIDATE | none | no |
| VETTRICK | villager-agency.js:1002, win-plan.js:703 | `=1` turns it on | wave-4 veteran seek trio / trick-aware target (VETTRICK needs VETSEEK) | 12-11 sim-vetseek-a NO-GO; sim-vettrick-a NO-GO | "stays opt-in" | no |
| WILDAVOID | game.js:9064, win-plan.js:418 | `=1` turns it on | an outmatched wild party steps aside from a wave-4+ beast | 11-18 wildavoid-a NO-GO; rejudge-a GO; confirm-a NO-GO; seedplan-b NO-GO | none | no |
| WINDOWRESTRAINT | win-plan.js:2733 | `=1` turns it on | pantry-priced / window-aware restraint on the sweep (chain FIRSTCONTACT→FRAGILESWEEP→WINDOWRESTRAINT) | 12-12 sim-fragilesweep-a NO-GO pooled; sim-windowrestraint-a NO-GO | none | no |

## B. ON for players (flipped features, voices, kill switches)

Unless noted, the off value restores the old path. December flips judged on
the substrate above: TIERSTRIKE, PARTYSTART, CORPSEGEAR, ROLETRIM and the
W5SEEK stack. BOWKNOW and REARM_CELLS were turned ON by w14's loot work
(912d4e4107, merged in 93f6c647b3). The STAY* voices read ON themselves but
sit inside FLEESTAY=narrow, which is OFF, so players never hear them.

| name | where | browser | kind | what it does |
|---|---|---|---|---|
| ACCEPTVOICE | bond-initiation.js:137 | `=0` turns it off | voice, ON | bond acceptance line |
| ASKVOICE | win-plan.js:2075 | `=0` turns it off | W5SEEK stack, ON | ask voice (on W5SEEK) |
| BEAM_FATIGUE | game.js:46489 | `=0` turns it off | mechanic, ON | beam fatigue |
| BONDVOICE2 | bond-initiation.js:116 | `=0` turns it off | voice, ON | bond line, second form |
| BOWKNOW | villager-build.js:2083 | `=0` turns it off | mechanic, ON (w14) | a bow-knower at home mentors spear-holders. Evidence: 11-19/sim-bowknow-a NO-GO |
| BROADCASTGRANT | villager-build.js:1178 | `=0` turns it off | voice, ON | grant is broadcast |
| CAPDAMP | table.js:568 | `=0` turns it off | voice, ON | capstone damp (needs CAPRESERVE) |
| CAPDOOR | game.js:34581 | `=0` turns it off | mechanic, ON | kcal cap at the door, honest line |
| CAPRESERVE | table.js:543 | `=0` turns it off | voice, ON | capstone reserve (needs CAPSPEND) |
| CAPSPEND | table.js:523 | `=0` turns it off | voice, ON | capstone spend (chain head) |
| CAPVOICE | table.js:495 | `=0` turns it off | voice, ON | villager names the capstone deed in hand at the Table |
| CAPVOICETRUTH | table.js:504 | `=0` turns it off | voice, ON | CAPVOICE only says what is true |
| CHARTERVOICE | hierarchy.js:3049 | `=0` turns it off | voice, ON | charter line |
| CISTERNCHECK_GATE | game.js:7737 | `=0` turns it off | mechanic, ON | cistern check gate (read only inside !CISTERNCHECK_OFF) |
| CISTERNCHECK_OFF | game.js:7730 | `=1` turns it off | mechanic, ON | kill switch for the cistern check |
| CORPSEGEAR | villager-build.js:1662 | `=0` turns it off | mechanic, ON | villagers take gear from corpses |
| COURTVOICE | hierarchy.js:2934 | `=0` turns it off | voice, ON | court line |
| DEEDPARTY | win-plan.js:2017 | `=0` turns it off | W5SEEK stack, ON | deed party (on W5SEEK) |
| DEPARTBEAT | win-plan.js:577 | `=0` turns it off | voice, ON | departure beat line |
| DEPOSITGATE | game.js:33812 | `=0` turns it off | mechanic, ON | deposit gate (=0 also drops the tribute waive) |
| DOORBEAT | table.js:2215 | `=0` turns it off | voice, ON | sitter speaks at each beat |
| DOORFINAL | table.js:2301 | `=0` turns it off | voice, ON | sitter answers the finale |
| DOORREACT | table.js:2127 | `=0` turns it off | voice, ON | a villager reacts to the door walked |
| DOORVOICE | table.js:2058 | `=0` turns it off | voice, ON | sitter speaks at the door |
| EXPOSURE | exposure.js:17 | `=0` turns it off | mechanic, ON | exposure model |
| FINISHLOG_OFF | finishLog.js:43 | `=1` turns it off | kill switch, ON | record-only finish log off switch |
| FIRSTCONTACT | win-plan.js:2688 | `=0` turns it off | W5SEEK stack, ON | first contact (on W5SEEK; heads FRAGILESWEEP) |
| FOCUSGROUP_CLOSE | game.js:45273 | `=0` turns it off | mechanic, ON | focus group close |
| FOODVOICE2_GATE | game.js:7482, villager-objectives.js:2357 | `=0` turns it off | voice, ON | food voice gate |
| FUNERALMEND | hierarchy.js:460 | `=0` turns it off | voice, ON | funeral mends a grievance |
| GEARVOICE | villager-build.js:1171 | `=0` turns it off | voice, ON | gear grant line |
| GRANTVOICE | villager-build.js:1172 | `=0` turns it off | voice, ON | grant line |
| HOLDERBYPASS | villager-agency.js:481 | `=0` turns it off | W5SEEK stack, ON | holder bypass (on W5SEEK) |
| INITSTAMP | win-plan.js:1879 | `=0` turns it off | W5SEEK stack, ON | init stamp (on W5SEEK) |
| MECHANIC | sigW3a.js:66, sigW3b.js:74, sigW3c.js:63, sigW4.js:70, sigW5.js:113 | `=off` turns it off | kill switch, ON | signature mechanics of waves 3-5 (`=off` turns them off) |
| MEETSUPPLY | villager-agency.js:867, win-plan.js:2260 | `=0` turns it off | W5SEEK stack, ON | meet supply (on W5SEEK) |
| MERGEREVAL | game.js:33350 | `=0` turns it off | mechanic, ON | merge re-evaluation (=0 legacy) |
| NOTHINGEDIBLE_VOICEGATE | game.js:31033 | `=0` turns it off | voice, ON | "nothing edible" voice gate |
| PARTYSTART | villager-agency.js:1101 | `=0` turns it off | mechanic, ON | expedition party fights from round 1 |
| PHANTOMFOOD_FIX | game.js:33275 | `=0` turns it off | mechanic, ON | phantom food fix (=0 legacy) |
| PITKNOWLEDGE | game.js:21527 | `=0` turns it off | mechanic, ON | pit knowledge |
| PLENTYDEPRI | game.js:33767 | `=0` turns it off (also `=2`) | mechanic, ON | plenty de-prioritises (=2 a stand-down variant with 4 lines) |
| PRIZEORDER | contests.js:239, villager-build.js:1304 | `=0` turns it off | voice, ON | contest prize order and its line |
| RACKSVOICE_GATE | game.js:8096 | `=0` turns it off | voice, ON | racks voice gate (=0 also drops the reminder) |
| RACKSVOICE_REMINDER | game.js:8097 | `=0` turns it off | voice, ON | racks reminder line (inside the gate) |
| RAISEVOICE | bond-initiation.js:93 | `=0` turns it off | voice, ON | raise-a-bond line |
| REARM_CELLS | corpses.js:1095 | `=0` turns it off | mechanic, ON (w14) | a Haven villager takes gun + cells from a dead holder's corpse. Evidence: 11-23/sim-rearm-b GO; 11-24/sim-rearm-witness-b NO-GO (wild witness extension) |
| RETARGET_GATE | npc-triggers.js:228 | `=0` turns it off | mechanic, ON | NPC retarget gate |
| ROLETRIM | party-formal.js:763 | `=0` turns it off | mechanic, ON | role trim (browser-OFF bug fixed 12-12) |
| SEEKCONTACT | villager-agency.js:909, win-plan.js:981 | `=0` turns it off | W5SEEK stack, ON | seek contact (needs VETASK) |
| SEEKDECAY | villager-agency.js:916, win-plan.js:1000 | `=0` turns it off | W5SEEK stack, ON | seek decay (needs SEEKCONTACT) |
| SHOWENDVOICE | broadcast.js:142, contests.js:1600 | `=0` turns it off | voice, ON | contest show-end line |
| SIGNSCHOLAR | win-plan.js:2268 | `=0` turns it off | W5SEEK stack, ON | sign scholar (on W5SEEK) |
| SIGNWEIGHT | villager-agency.js:909, win-plan.js:1000 | `=0` turns it off | W5SEEK stack, ON | sign weight |
| STAYREPEAT | fieldFights.js:772 | `=0` turns it off | voice, inert (parent FLEESTAY OFF) | flee-stay voice family. `!=='0'` but chained on FLEESTAY=narrow, so **effectively OFF**. Evidence: 12-05 stayvoice-b, stayseverity-b, stayrepeat-b GO pooled |
| STAYSEVERITY | fieldFights.js:754 | `=0` turns it off | voice, inert (parent FLEESTAY OFF) | flee-stay voice family. `!=='0'` but chained on FLEESTAY=narrow, so **effectively OFF**. Evidence: 12-05 stayvoice-b, stayseverity-b, stayrepeat-b GO pooled |
| STAYVOICE | fieldFights.js:743 | `=0` turns it off | voice, inert (parent FLEESTAY OFF) | flee-stay voice family. `!=='0'` but chained on FLEESTAY=narrow, so **effectively OFF**. Evidence: 12-05 stayvoice-b, stayseverity-b, stayrepeat-b GO pooled |
| SUMMONSVOICE | contests.js:1840 | `=0` turns it off | voice, ON | contest summons line |
| TALETELL_OFF | game.js:25651 | `=1` turns it off | kill switch, ON | tale telling off switch |
| TIERSTRIKE | fieldFights.js:678 | `=0` turns it off | mechanic, ON | tier weapons strike harder in field fights |
| TRADE_POOL_GROWTH | game.js:21173 | `=0` turns it off | mechanic, ON | trade pool grows |
| TRICKTAG_OFF | game.js:43350 | `=1` turns it off | kill switch, ON | trick tag off switch |
| TRUSTVOICE | hierarchy.js:289 | `=0` turns it off | voice, ON | trust change line |
| VETASK | villager-agency.js:910, win-plan.js:967 | `=0` turns it off | W5SEEK stack, ON | veteran ask (chain head) |
| VETKILLTALE_OFF | game.js:25629 | `=1` turns it off | kill switch, ON | veteran kill tale off switch |
| W5SEEK | villager-agency.js:481, win-plan.js:591 | `=0` turns it off | W5SEEK stack, ON | wave-5 seek (stackflip-a) |
| W5SEEK_FIRST | win-plan.js:668 | `=0` turns it off | W5SEEK stack, ON | the lesser seat's first Producer: seek one when it is the only term short (w10 2026-12-27, the lead's call (a); measured evidence/2026-12-27/w5seek-first) |
| SEEKONEPARTY | win-plan.js:691 | `=0` turns it off | W5SEEK stack, ON | one party per Producer: a holder takes a wave-5 seek only when no other living holder seeks the same Producer outside its party (w10 2026-12-27, the lead's call; measured evidence/2026-12-27/seek-one-party) |
| WHIFFGUARD | game.js:45283 | `=0` turns it off | mechanic, ON | whiff guard |
| BURIAL | burial.js:55 | `=0` turns it off | mechanic, ON | residents bury their own dead (the lead 2026-12-26); `=0` is the A/B arm |
| WORKFOOD | foodStore.js:808 | `=0` turns it off | mechanic, ON | work pays food (Steve 2026-12-17) |

## C. Knobs and record-only

| name | where | browser | what it does |
|---|---|---|---|
| CELLGATE_FLOOR | fieldFights.js:1255 | number | CELLGATE wave floor, default 4 (needs CELLGATE) |
| LAUNCHCENSUS | win-plan.js:1203 | `=1` turns it on | record-only launch census |
| TELEMETRY_FULL | game.js:52501 | `=1` turns it on | full event stream (browser keeps a 300-event ring) |
| W5BLOODED_DMG | standing.js:297 | number | sizing override; browser uses the landed 1.5 |
| W5BLOODED_IN | standing.js:299 | number | sizing override; browser uses the landed 0.75 |
| WAVE_EXTRA_CAP | waveLedger.js:58 | number | extra wave cap, default 0 (legacy) |
