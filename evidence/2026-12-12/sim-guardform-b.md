# sim-guardform-b — evidence (browser-default guard-form audit sweep)

**Verdict: CLEAN — zero defects, zero fixes.** Prereg
`sim-guardform-b-prereg.md` committed d25a21b8e before any
fix consideration. Enumerated every process.env gate in
src/js/*.js from source: **155 sites, 112 unique gates**
(6 comment-only lines excluded), all src/js files shipped
via index.html, no process shim in index.html. Classified:
**(a) 41 intended default-ON — every one reads ON with
process undefined; (b) 56 opt-in; (c) 6 kill-switches;
(d) 9 layered/param/retired.** The ROLETRIM defect class
(positive `typeof process && X !== '0'` = browser-OFF)
occurs **nowhere else**: the only `!== '0'` sites are
PLENTYDEPRI/DEPOSITGATE, both behind an explicit
`typeof process === 'undefined') return true` guard
(game.js:32010/32055) with catch-true — browser ON, as
their comments claim ('Browser (no process): always ON').
Proof `scripts/test-guardform-b.js` **947/947**: source
enumeration, classification set-equality (future
unclassified gate fails), per-site form+polarity,
browser/node semantics table per (a) gate (browser ON,
node unset/=1 ON, =0 OFF exact old), (b) browser OFF
intended, (c) kill not engaged in browser, broken control
pre-fix ROLETRIM expression evaluates browser-OFF under
the same evaluation (audit catches the original bug).
No src change, so no corpus: node semantics untouched by
construction and the audit verdict stands on enumeration +
proof (prereg rule). Wall context, labeled as such, from
sim-defaulteq-b pooled 16 (band 210101-210116, shaped
risk-aware, both legs identical): national 14/16, table
16/16 sat (4 full/12 lesser), wins 16/16, wave-4 16/16,
wave-5 10/16, median 92d, lost 0/16 — not this arm's
measurement, no organic-convergence claim.

## Classification evidence (spot citations)

(a) flips/default-ON in source comments or evidence:
ROLETRIM party-formal:748-763 (pooled GO, coordinator
house fix 6741bfe70); RAISEVOICE/BONDVOICE2/ACCEPTVOICE
bond-initiation:93/116/137 (bondflip/acceptvoice GO flips,
house form); CAPVOICE/DOORVOICE/DOORREACT/DOORBEAT/
DOORFINAL table:458/1460/1529/1617/1703; SHOWENDVOICE
broadcast:142+contests:1585; SUMMONSVOICE contests:1825;
PRIZEORDER contests:235 etc (house pattern origin);
TRUSTVOICE hierarchy:271-275; CHARTERVOICE hierarchy:3021;
COURTVOICE hierarchy:2911; FUNERALMEND hierarchy:443-446;
CORPSEGEAR villager-build:1416-1425 ('unset/1/browser =
on'); GEARVOICE/GRANTVOICE/BROADCASTGRANT
villager-build:907/916/930; PITKNOWLEDGE game:20420-20423
('Default ON everywhere (browser: no process -> on)');
PHANTOMFOOD_FIX game:31527 / MERGEREVAL game:31593 (same
wording, off-flag polarity); FOCUSGROUP_CLOSE/WHIFFGUARD/
BEAM_FATIGUE game:42808/42817/44019; DEPARTBEAT
win-plan:527-536 ('browser process undefined, beat is
on'); PLENTYDEPRI/DEPOSITGATE game:31956/32011/32056.
Remaining (a) gates are ==='0' off-flag/early-return
forms whose feature is on unless =0 (EXPOSURE,
TIERSTRIKE, PARTYSTART, TRADE_POOL_GROWTH, RETARGET_GATE,
VETVOICE, DEFERVOICE, FOODVOICE2_GATE, CISTERNCHECK_GATE,
RACKSVOICE_*, NOTHINGEDIBLE_VOICEGATE) — polarity checked
per site in proof.
(b) opt-ins carry env-gated/OFF-by-default comments
(e.g. REALARMOR fieldFights:684-688, TRICKOPEN
fieldFights:780-785, WILDAVOID game:8467, TIER4POOL
game:47776 'default flip is a Steve/design call',
TRUSTREMIND hierarchy:337-341 flipped opt-in after pilot
NO-GO, LAUNCHREPEAT win-plan:469-489 NO-GO opt-in stands,
W5SEEK win-plan:545-548 enablement not yet flipped).
No (b) gate has a flip/default-ON claim in src comments,
Dec 10-12 evidence, or git log since 2026-11-20 (searched
default/flip; hits are the (a) gates above + policy gates
out of scope).
(c) FINISHLOG_OFF finishLog:39-43, CISTERNCHECK_OFF
game:7176, VETKILLTALE_OFF/TALETELL_OFF game:24130/24155,
TRICKTAG_OFF game:41004, MECHANIC sigW3a/b/c/W4/W5
==='off' — feature on in browser, kill only in node.
(d) INITSTAMP win-plan:957-960 default-ON *under W5SEEK*
(opt-in parent; GO pooled 492cd52d9 flipped the layered
default, not W5SEEK); STAYVOICE/STAYSEVERITY/STAYREPEAT
fieldFights:733/744/755 default-ON inside FLEESTAY=narrow
only; CELLGATE_FLOOR/W5BLOODED_DMG/W5BLOODED_IN/
WAVE_EXTRA_CAP numeric params (browser = code default
4 / unset-default / 0); PLANFIX win-plan:380-385 retired
no-op guard. Layered gates are filed, not flipped: their
parents (W5SEEK, FLEESTAY) are enablement decisions
(stackflip sibling owns the role stack; W5SEEK flip is
its own arm), and flipping a child alone would change
nothing for players.

## Full classification table (112 gates, 155 sites)

| gate | file:line | form | class | browser | verdict |
|---|---|---|---|---|---|
| ACCEPTVOICE | bond-initiation:137 | ==='0' | a default-ON | ON | ok |
| ALLYSLOT3 | fieldFights:1547, fieldFights:1596, game:21552, party-wiring:195 | ==='1' | b opt-in | OFF | ok |
| ANSWERMAIL_DRIVE | hierarchy:4375 | ==='1' | b opt-in | OFF | ok |
| BEAM_FATIGUE | game:44023 | ==='0' | a default-ON | ON | ok |
| BONDVOICE2 | bond-initiation:116 | ==='0' | a default-ON | ON | ok |
| BOWKNOW | villager-build:1838 | ==='1' | b opt-in | OFF | ok |
| BOWOPEN | game:7874 | ==='1' | b opt-in | OFF | ok |
| BROADCASTGRANT | villager-build:941 | ==='0' | a default-ON | ON | ok |
| CAPDOOR | game:32730 | ==='1' | b opt-in | OFF | ok |
| CAPDRAW2 | betrayal:5825, game:31101 | ==='1' | b opt-in | OFF | ok |
| CAPVOICE | table:462 | ==='0' | a default-ON | ON | ok |
| CELLGATE | fieldFights:1232 | ==='1' | b opt-in | OFF | ok |
| CELLGATE_FLOOR | fieldFights:1230 | param | d layered/param | code default | ok |
| CHAMPRESTRAINT | villager-agency:1060 | ==='1' | b opt-in | OFF | ok |
| CHARTERVOICE | hierarchy:3026 | ==='0' | a default-ON | ON | ok |
| CISTERNCHECK_GATE | game:7192 | ==='0' | a default-ON | ON | ok |
| CISTERNCHECK_OFF | game:7185 | ==='1' | c kill-switch | ON (kill off) | ok |
| COMPWIDE | win-plan:1269 | ==='1' | b opt-in | OFF | ok |
| CORPSEGEAR | villager-build:1425 | ==='0' | a default-ON | ON | ok |
| COURTVOICE | hierarchy:2911 | ==='0' | a default-ON | ON | ok |
| DEEDPARTY | win-plan:1069 | ==='1' | b opt-in | OFF | ok |
| DEFERVOICE | standing:795, standing:886 | ==='0' | a default-ON | ON | ok |
| DEPARTBEAT | win-plan:536 | ==='0' | a default-ON | ON | ok |
| DEPOSITGATE | game:32056 | !=='0' | a default-ON | ON | ok |
| DMGPIN | fieldFights:1791 | ==='1' | b opt-in | OFF | ok |
| DOORBEAT | table:1621 | ==='0' | a default-ON | ON | ok |
| DOORFINAL | table:1707 | ==='0' | a default-ON | ON | ok |
| DOORFLEE2 | fieldFights:1822 | ==='1' | b opt-in | OFF | ok |
| DOORREACT | table:1533 | ==='0' | a default-ON | ON | ok |
| DOORVOICE | table:1464 | ==='0' | a default-ON | ON | ok |
| EXPOSURE | exposure:17 | ==='0' | a default-ON | ON | ok |
| FIGHTALLY2 | fieldFights:1585 | ==='1' | b opt-in | OFF | ok |
| FIGHTOPEN | fieldFights:186 | ==='1' | b opt-in | OFF | ok |
| FINISHLOG_OFF | finishLog:43 | ==='1' | c kill-switch | ON (kill off) | ok |
| FIRSTCONTACT | win-plan:1674 | ==='1' | b opt-in | OFF | ok |
| FLEEGUARD | fieldFights:1847 | ==='1' | b opt-in | OFF | ok |
| FLEEREPAIR2 | win-plan:393 | ==='1' | b opt-in | OFF | ok |
| FLEEREPAIR3 | fieldFights:2665 | ==='1' | b opt-in | OFF | ok |
| FLEESTAY | fieldFights:729, fieldFights:729, fieldFights:731 | ==='1'/==='narrow' | b opt-in | OFF | ok |
| FOCUSGROUP_CLOSE | game:42812 | ==='0' | a default-ON | ON | ok |
| FOODLEVER_R5 | game:7398 | ==='1' | b opt-in | OFF | ok |
| FOODVOICE2_GATE | game:6949, villager-objectives:1407 | ==='0' | a default-ON | ON | ok |
| FUNERALMEND | hierarchy:446 | ==='0' | a default-ON | ON | ok |
| GEARACCESS | villager-build:1197 | ==='1' | b opt-in | OFF | ok |
| GEARVOICE | villager-build:934 | ==='0' | a default-ON | ON | ok |
| GRANTVOICE | villager-build:935 | ==='0' | a default-ON | ON | ok |
| GUNRATE | contests:219, game:47752 | ==='1' | b opt-in | OFF | ok |
| HOLDERLAUNCH | companion-score:47, villager-agency:362, villager-brain:217, win-plan:442 | ==='1' | b opt-in | OFF | ok |
| HOLDERSUCC | win-plan:806 | ==='1' | b opt-in | OFF | ok |
| HPGATE | villager-agency:895 | ==='1' | b opt-in | OFF | ok |
| HYPOFLOOR | fieldFights:1875 | ==='1' | b opt-in | OFF | ok |
| INITSTAMP | win-plan:960 | ==='0' | d layered/param | expr ON, parent OFF | ok |
| KILLBUNDLE | game:8212 | ==='1' | b opt-in | OFF | ok |
| LAUNCHREPEAT | win-plan:489 | ==='1' | b opt-in | OFF | ok |
| LEADERHPGATE | villager-agency:962 | ==='1' | b opt-in | OFF | ok |
| LEADERPROJ | villager-agency:1015 | ==='1' | b opt-in | OFF | ok |
| LEADSHIELD | fieldFights:706 | ==='1' | b opt-in | OFF | ok |
| LEND | game:21277 | ==='1' | b opt-in | OFF | ok |
| MECHANIC | sigW3a:66, sigW3b:74, sigW3c:63, sigW4:70, sigW5:110 | ==='off' | c kill-switch | ON (kill off) | ok |
| MEETSUPPLY | villager-agency:747, win-plan:1249 | ==='1' | b opt-in | OFF | ok |
| MERGEREVAL | game:31598 | ==='0' | a default-ON | ON | ok |
| NODEWITNESS | fieldFights:4075 | ==='1' | b opt-in | OFF | ok |
| NOTHINGEDIBLE_VOICEGATE | game:29392 | ==='0' | a default-ON | ON | ok |
| PARTYSIZE4 | villager-brain:379, villager-brain:1567, villager-brain:1665, win-plan:405 | ==='1' | b opt-in | OFF | ok |
| PARTYSTART | villager-agency:867 | ==='0' | a default-ON | ON | ok |
| PHANTOMFOOD_FIX | game:31529 | ==='0' | a default-ON | ON | ok |
| PINQUAD | villager-agency:628, villager-agency:652, villager-agency:844 | ==='1' | b opt-in | OFF | ok |
| PITKNOWLEDGE | game:20423 | ==='0' | a default-ON | ON | ok |
| PLANFIX | win-plan:385 | ==='1' | d layered/param | code default | ok |
| PLANRESEED | win-plan:524 | ==='1' | b opt-in | OFF | ok |
| PLENTYDEPRI | game:32011, game:32031 | !=='0'/!=='2' | a default-ON | ON | ok |
| PRIZEORDER | contests:235, contests:1467, contests:1738, contests:4715, villager-build:1067 | ==='0' | a default-ON | ON | ok |
| PROFILEGATE4 | villager-brain:192, win-plan:416 | ==='1' | b opt-in | OFF | ok |
| RACKSVOICE_GATE | game:7513 | ==='0' | a default-ON | ON | ok |
| RACKSVOICE_REMINDER | game:7514 | ==='0' | a default-ON | ON | ok |
| RAISEVOICE | bond-initiation:93 | ==='0' | a default-ON | ON | ok |
| REALARMOR | fieldFights:688 | ==='1' | b opt-in | OFF | ok |
| REARM_CELLS | corpses:1082 | ==='1' | b opt-in | OFF | ok |
| RETARGET_GATE | npc-triggers:228 | ==='0' | a default-ON | ON | ok |
| ROLETRIM | party-formal:763 | ==='0' | a default-ON | ON | ok |
| SENSEEXPED | party-wiring:103 | ==='1' | b opt-in | OFF | ok |
| SHOWENDVOICE | broadcast:142, contests:1585 | ==='0' | a default-ON | ON | ok |
| SIGNLAUNCH | win-plan:1261 | ==='1' | b opt-in | OFF | ok |
| SIGNSCHOLAR | win-plan:1255 | ==='1' | b opt-in | OFF | ok |
| SPEARGATE | game:7897 | ==='1' | b opt-in | OFF | ok |
| STAYREPEAT | fieldFights:771 | ==='0' | d layered/param | expr ON, parent OFF | ok |
| STAYSEVERITY | fieldFights:753 | ==='0' | d layered/param | expr ON, parent OFF | ok |
| STAYVOICE | fieldFights:742 | ==='0' | d layered/param | expr ON, parent OFF | ok |
| SUCCGRACE | hierarchy:438 | ==='1' | b opt-in | OFF | ok |
| SUCCPOLITY | hierarchy:429 | ==='1' | b opt-in | OFF | ok |
| SUMMONSVOICE | contests:1825 | ==='0' | a default-ON | ON | ok |
| TALETELL_OFF | game:24159 | ==='1' | c kill-switch | ON (kill off) | ok |
| TELEMETRY_FULL | game:49747 | ==='1' | b opt-in | OFF | ok |
| TIER4POOL | game:47780 | ==='1' | b opt-in | OFF | ok |
| TIERSTRIKE | fieldFights:677 | ==='0' | a default-ON | ON | ok |
| TRADE_POOL_GROWTH | game:20069 | ==='0' | a default-ON | ON | ok |
| TRICKOPEN | fieldFights:785 | ==='1' | b opt-in | OFF | ok |
| TRICKTAG_OFF | game:41009, game:48222 | ==='1' | c kill-switch | ON (kill off) | ok |
| TRUSTREMIND | hierarchy:341 | ==='1' | b opt-in | OFF | ok |
| TRUSTVOICE | hierarchy:275 | ==='0' | a default-ON | ON | ok |
| VETKILLTALE_OFF | game:24137 | ==='1' | c kill-switch | ON (kill off) | ok |
| VETREENGAGE | game:21668, villager-brain:359, villager-brain:1563, villager-brain:1646, win-plan:369 | ==='1' | b opt-in | OFF | ok |
| VETSEEK | villager-agency:777, villager-brain:363, villager-brain:1566, villager-brain:1649, win-plan:651 | ==='1' | b opt-in | OFF | ok |
| VETSHAPE | standing:241 | param | b opt-in | OFF | ok |
| VETTRICK | villager-agency:777, win-plan:660 | ==='1' | b opt-in | OFF | ok |
| VETVOICE | standing:754 | ==='0' | a default-ON | ON | ok |
| W5BLOODED_DMG | standing:365 | param | d layered/param | code default | ok |
| W5BLOODED_IN | standing:367 | param | d layered/param | code default | ok |
| W5SEEK | villager-agency:747, win-plan:548 | ==='1' | b opt-in | OFF | ok |
| WAVE_EXTRA_CAP | waveLedger:38, waveLedger:39 | !=/param | d layered/param | code default | ok |
| WHIFFGUARD | game:42822 | ==='0' | a default-ON | ON | ok |
| WILDAVOID | game:8472, game:21591, win-plan:377 | ==='1' | b opt-in | OFF | ok |

## Sense check

Nothing player-facing is being withheld by guard form:
every feature the code/evidence says is default-ON
actually reaches a browser player (voice pools, prize
order, corpse gear, plenty/deposit easing, pit knowledge,
phantom-food and merge fixes, depart beat, role-trim
protection post-6741bfe70). What players do NOT get is
the 56 opt-in levers (party-size/ally-slot expansions,
holder-launch/W5SEEK stack, real-armor/lead-shield fight
levers, etc.) — that is the recorded enablement state,
not a wiring defect, and this arm does not re-judge it.
One fragile shape filed: SIGNSCHOLAR/SIGNLAUNCH/COMPWIDE
(win-plan:1255/1261/1269) read bare `process.env`
without typeof guard — safe today only because parent
meetsupplyOn() reads false first in browser and
short-circuits; if MEETSUPPLY/W5SEEK ever flip default-ON
via house pattern, these would throw ReferenceError,
caught by their try/catch returning false — silently OFF,
the ROLETRIM class in latent form. Fix at parent-flip
time (add typeof guard); untouched here per frozen rule
(opt-in gates not flipped/edited).

## Metric review (§14)

Enumeration + expression evaluation measured exactly the
claim: guard form vs intended default, per gate, with a
broken control proving the instrument catches the known
defect. A corpus would have measured nothing (no src
change; node semantics identical by construction).
Scope limit, honest: intent classification for (b) gates
rests on src comments + Dec evidence + git log search,
not an exhaustive all-history evidence read; a flip
recorded only in an older evidence file with no src
comment update would be missed — mitigated by the fact
that every known flip updated its src comment/guard.
Convergence: **converged** for guard-form correctness on
current master; player-default enablement of opt-in
stacks remains the open winnability work, unchanged.

## Findings (for coordinator to append)

- [open] 2026-12-12 — win-plan layered gates — SIGNSCHOLAR/
  SIGNLAUNCH/COMPWIDE (win-plan.js:1255/1261/1269) read
  bare process.env without typeof guard; safe only via
  parent short-circuit. If MEETSUPPLY/W5SEEK flip
  default-ON, they throw (caught, return false) and stay
  silently OFF for players — latent ROLETRIM class. Add
  typeof guard in the parent-flip arm. (sim-guardform-b:
  full sweep 155 sites/112 gates CLEAN, proof 947/947.)

## Files

Prereg sim-guardform-b-prereg.md (d25a21b8e); proof
scripts/test-guardform-b.js 947/947; this evidence. Zero
src/js change, competent.js untouched (sibling-owned),
no corpus/panel/telemetry (no fix landed, prereg rule).
No push/bump/merge — coordinator merges.
