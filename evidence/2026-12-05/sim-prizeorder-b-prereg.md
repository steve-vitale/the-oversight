# sim-prizeorder-b — prereg (broadcast/show prize voice ordering + sender)

Loop B run fleshout-loop-b-20261205T2030Z, arm 1. Takes the
sim-scholarprize-b open finding: broadcast recipient voice fires
BEFORE the prize announcement, and opener "They sent me the X"
mismatches the announcement's named sender. Sense law: a person
reacts AFTER being handed the thing, and names the sender the
announcement named. Voice/order only — NO gate/cast/pool/roll
tuning, NO fusion_pellet pool change (residual stays filed).

Canon read first: docs/CANON.md, docs/CONTESTS.md (shows
lower-stakes/higher-embarrassment; prizes every lane; fan gifts
wacky never dinner; summons prize is the care package singular),
docs/MEASUREMENT.md §§9–15, evidence sim-scholarprize-b +
sim-broadcastgrant-b + sim-grantvoice-b.

## Census (code, before any sims)

Voice fires inside the grant helpers (`alienLootGrant` /
`apGrantItem` → `_gearVoice('grant')`); announcements at call
sites therefore land after the recipient speaks wherever the
call site announces after granting:

| Path | Grant → announcement today | Order |
|---|---|---|
| scholar show prize | `_showEnd`: apGrantItem 'broadcast' → sysSay "📺 The System presses something humming into your hands: X" | voice FIRST (defect) |
| villager show gift | `_showVillagerEnd`: alienLootGrant voice=broadcast → sysSay "📺 A viewer sends X a gift: Y" | voice FIRST (defect); sender named = a viewer, not the System |
| contest prize | `_cxItemPrize`: alienLootGrant voice=contest → sysSay "📺 The System presses something humming into X's hands: Y" | voice FIRST (same defect — scoped IN) |
| arena weapon | contestChoose grantWeapon: _gearVoice arena inside block → d.note sysSay after block ("You take the spear…"; all 4 grantWeapon choices carry a note, none carries maw/arena/dmg) | voice FIRST (same defect — scoped IN) |
| fan package/boon/persona | alienPlayers.js: "Inside: X" / package lines say() BEFORE apGrantItem 'fan' | announcement-first already — pin in proof, no change |
| villager kill loot | game.js villagerKillLoot: voice only, no announcement line at the grant site (deed narrates elsewhere) | nothing to invert — pin in proof, no change |

Sender truthfulness: scholar announcement names the System;
villager announcement names a viewer. A single "The System
sent me" opener on both paths would be FALSE for the villager
path, so the broadcast opener branches on the sender the
announcement named: scholar "The System sent me the X.",
villager "A viewer sent me the X." (sender passed explicitly
in the voice ctx; tails/registers unchanged). This refines the
arm brief's example opener under its own truthful-join rule.

## Build (small, voice/order only)

- PRIZEORDER default ON; PRIZEORDER=0 = exact old behavior
  (old order + old "They sent me" opener) on every path.
- Scholar/villager/contest: announcement sysSay emits BEFORE
  the grant call (gift/loot def known pre-grant; contest
  pre-checks def exists so a shy vault never announces a
  phantom), voice then fires inside the grant as today.
  Tele/bundle/cap/gates untouched; no RNG draws added or
  reordered (sysSay is display-only; _gearVoice hash stream).
- Arena: voice deferred until after the d.note sysSay
  (pending-voice local in contestChoose; no-note path already
  announces first, unchanged).
- Broadcast opener sender-grounded as above.
- Inherited proofs asserting the old opener/ordering
  (test-broadcastgrant-b 51, test-grantvoice-b 62,
  test-scholarprize-b 41) get minimal regex updates to the new
  default (same counts, same intent); old behavior pinned
  under PRIZEORDER=0 in the new proof. Disclosed, not silent.
- If NO-GO: src reverts to opt-in (PRIZEORDER=1 enables) or
  comment-only per prior arm convention, stated in evidence.

## Design

- Band 124701–124716. Freshness re-verified before naming:
  grepped `12470[1-9]|12471[0-6]` across evidence/ + scripts/
  — only hit is a data value (124715) inside a standing199
  per-seed JSON, not a seed band; coordinator verified unused
  2026-12-05. Pilot 124701–124708 paired; confirm
  124709–124716 paired ONLY on pilot GO, judged pooled 16.
- Paired identical seeds, competent verbatim, 120d
  death-aware win-truncated horizon (§10; scholarprize/
  broadcastgrant precedent — wins ~d90 truncate, noted).
- Legs: before PRIZEORDER=0 (exact old), after PRIZEORDER
  unset (default on). Sole leg variable. Substrate both legs
  (scholarprize/broadcastgrant pin): TIERSTRIKE=1 GEARACCESS=1
  HOLDERLAUNCH=1 LEADSHIELD=0 PARTYSTART=1 SENSEEXPED=1
  SPEARGATE=1 BOWOPEN=1 VETREENGAGE=1 PARTYSIZE4=1
  FLEEREPAIR2=1 FIGHTALLY2=1; FLEESTAY=0; CORPSEGEAR/
  GRANTVOICE/BROADCASTGRANT/GEARVOICE unset (defaults ON);
  unset REALARMOR, COURT_ANSWER, COUNTER_ANSWER, SITVERB,
  STAYVOICE, CHAMPRESTRAINT, HYPOFLOOR, PINQUAD, ALLYSLOT3,
  DMGPIN, FLEEGUARD, FLEEREPAIR3, DOORFLEE2, FIELDCAPDMG,
  RAGEFREE, FREESTRIKE.
- Instruments: scripts/prizeorder-field-driver-b.js
  (broadcastgrant driver + scholarprize sysSay capture +
  ordered voice/announcement event stream; recorders pure,
  no RNG, no state writes), analyze-prizeorder-b.js,
  build-prizeorder-b-panels.js, test-prizeorder-b.js.
  Balanced panel §15 compare .md attached; telemetry vs
  scale-wall baseline (recorder-refusal expected, as-is,
  baseline never re-seeded).

## Frozen bars (metric binding §14 — miss = NO-GO)

Primary metric: ordering of voiced scoped grants (broadcast +
contest + arena) vs their announcement, paired identical
seeds/ledger. Pool sizing (§14b): scholar prizes 6/8 seeds +
villager gifts ~0.9/seed prior corpora (bimodal cast share),
contest voiced 15/8, arena voiced 4/8 — scoped voiced pool
expected >20/8 seeds; floors below are honest minima, not
targets.

Pilot GO requires ALL of A–F on 8 seeds; confirm then runs
and final verdict re-judges A–F pooled 16 with pooled floors
(broadcast voiced ≥4, scoped voiced ≥16, scoped on ≥10/16).

- A mechanism: voiced scoped grants ≥8 on ≥4/8 seeds, incl.
  broadcast voiced ≥2 (opener sample); staged scoped ledger
  grants counted; unvoiced scoped grants cap/gate-explained
  (contest tier gate or ≥2 grant lines that seed-day).
- B ordering: after leg 100% of voiced scoped grants have
  their announcement BEFORE the voice (same seed/day/item;
  arena paired by seed-day note); before leg 0% (voice
  before announcement on every voiced scoped grant — the
  defect reproduced, not assumed).
- C truthful: every grant line joins ledger multiset
  (seed/day/speaker/item/source); after-leg broadcast opener
  sender = announcement sender (System scholar / viewer
  villager) on 100% of broadcast lines; before-leg broadcast
  opener is the old "They sent me" on 100%; no tier/stat/
  effect claim; announcement present for every scoped ledger
  grant both legs.
- D identity: paired deaths/standing/peakWave/maxWave/
  scaleRank/villageLost/gameDays/won/endReason/pinDaily/
  takeLines/grantLedger byte-identical; gearLines identical
  after filtering arena-opener capture overlap (broadcastgrant
  instrument correction); sayCount + sysSayCount identical
  (sayDiff = 0 — same lines, opener text + order only);
  grantLines identical after opener normalization + sort;
  tvLines identical as multiset.
- E panel: balanced-panel communityLost delta = 0 exactly.
- F sense-read: prize moments read whole — announcement then
  a named person reacting, sender matching; no system
  narration in recipient voice, no effect claims.

Wall numbers both legs (national/table/wins, wave4/5,
median survival, lost, max standing) reported regardless.
Convergence state reported. Residuals listed for coordinator
to append to sim-findings (worker does not edit hidden_files);
fusion_pellet pool residual stays filed, untouched.
