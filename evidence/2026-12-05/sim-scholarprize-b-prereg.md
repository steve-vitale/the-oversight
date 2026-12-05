# sim-scholarprize-b — prereg (broadcast scholar-prize staging census)

Loop B run fleshout-loop-b-20261205T1930Z, axis winnability-chain,
arm 2. Takes the 1830Z next blank #2 / sim-findings open item:
scholar show prize (contests.js `_showEnd` apGrantItem
'broadcast') staged 0/16 seeds across grantvoice + broadcastgrant
corpora while villager show gifts stage ~0.9/seed; fixture-proven
only. Question: is player-show-won + 35% gate reachable under
competent policy, or decoration — and if zero, which gate eats it?

Canon read first: docs/CANON.md, docs/CONTESTS.md (shows are
lower-stakes/higher-embarrassment, not about winning; prizes every
lane, fan gifts wacky never dinner; casting notability-weighted,
player surest star taken first when castable for contests,
show casting notability-first + 30% fresh-face + 10% whim +
recency repel; 2/week combined budget; ratings summons prize is
the care package, singular), evidence sim-broadcastgrant-b +
prereg, sim-grantvoice-b.

## Census (code, before any sims)

Path end-to-end:

1. Scheduling `contestTick` (contests.js): day 14+, 2/week combined
   budget, base 0.25/day clamped 0.05–0.60, contest share 0.60
   (0.75 dipping); dipping slot 20% becomes ratings summons
   (player-only, prize = care package, NO curio — double-dip
   removed); pilot guarantee is always a contest.
2. Casting `showCastPull`: milestone (+5 viewership) → together;
   nobody notable → scholar debut; 10% whim among notables; 30%
   fresh-face never-pulled villager; else highest
   notabilityWeight with recency repel (player included in repel
   ledger). Scholar eligibility: alive, health>0, not exiled.
3. Play: scholar show = 1 phase, 3 choices (SHOW_BEATS, all 30
   pool shows authored). Competent policy has NO contest override,
   so sim-harness `driveContests` picks choice 0 always. Static
   census: choice-0 ends won 22/30, mixed 8/30, lost 0/30;
   prize-flag on choice-0 in 3/30 (tiny_door, mystery_smell
   won+prize; lost_found mixed+prize); any-choice prize 4/30
   (+infomercial mixed+prize at choice 2). So under choice-0,
   P(prize | scholar show) ≈ 3/30 + (19/30)×0.35 ≈ 0.32 if shows
   were uniform — the win gate is NOT the choke on paper; scholar
   cast share is the suspect. Villager watch choice-0 = cheer
   (+0.05 → +2 score). Together choice-0 = snacks WIN, but
   participant 'together' is not player → no prize roll.
4. `_showEnd(ac, outcome, prize)`: earnedGift = prize ||
   (isPlayer && !isSummons && outcome==='won' &&
   Math.random() < showGiftChance 0.35, reward-economy.json).
   Prize flag bypasses the 35% AND the won requirement (mixed+
   prize grants; LOSE/REFUSE pass prize=false in contestChoose).
   Grant = apWackyGift(broadcastRewardTier('player')) →
   apGrantItem(gift.id, 'broadcast') → scholar inventory +
   `_gearVoice('grant', speaker=villagerId, source='broadcast')`.
   Broadcastgrant widening covers the scholar (any known def);
   voice can still be eaten by the ≤2 grant-lines/day cap or
   GRANTVOICE/GEARVOICE=0. Ordering note: apGrantItem voices
   BEFORE the sysSay "The System presses something humming into
   your hands" — recipient line precedes announcement (same on
   villager path). Shy-vault line if gift null.
5. Villager contrast `_showVillagerEnd`: outcome fans (score≥7)
   only, same 35%, alienLootGrant voice=broadcast, sysSay
   "A viewer sends X a gift". Staged 17/16 seeds prior corpora.

No dead condition found statically. Hypotheses for 0/16:
(a) scholar cast share tiny (fresh-face + villager stars +
repel; debut only if first show precedes any notability);
(b) show slots scarce (contest share + budget + win-truncation
~d90); (c) ordinary binomial rarity at low share. Census must
decompose, not recount zero.

## Design

- Band 124601–124616. Freshness re-verified before naming:
  grepped `12460[1-9]|12461[0-6]` across ALL
  evidence/*/sim-*-prereg.md — 0 files; convergence-tracker +
  sim-findings — 0 hits for 124601. Pilot 124601–124608;
  confirm 124609–124616 pooled IF pilot stages 0 scholar prizes
  OR gate counts thin (scholar shows entered <8 pooled pilot);
  rule frozen here. If pilot stages ≥1 prize and ≥8 scholar
  shows, pilot alone judges.
- Paired identical seeds, competent verbatim, 120d death-aware
  win-truncated horizon (§10; broadcastgrant precedent).
  Legs: plain (minimal capture) vs instrumented (record-only
  gate wrappers), SAME env both legs — identity proves the
  instrument is neutral. Substrate pins from broadcastgrant
  prereg both legs: TIERSTRIKE=1 GEARACCESS=1 HOLDERLAUNCH=1
  LEADSHIELD=0 PARTYSTART=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1
  VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1;
  FLEESTAY=0; CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/GEARVOICE
  unset (defaults ON); unset REALARMOR, COURT_ANSWER,
  COUNTER_ANSWER, SITVERB, STAYVOICE, CHAMPRESTRAINT,
  HYPOFLOOR, PINQUAD, ALLYSLOT3, DMGPIN, FLEEGUARD,
  FLEEREPAIR3, DOORFLEE2, FIELDCAPDMG, RAGEFREE, FREESTRIKE.
- Instruments: scripts/scholarprize-field-driver-b.js
  (broadcastgrant driver adapted; wrappers record-only, no RNG
  draws, no state writes: contestTick, showCastPull, fireShow,
  fireRatingsSummons, contestChoose, _showEnd,
  _showVillagerEnd, showResolveVillager, apWackyGift,
  apGrantItem, alienLootGrant, _gearVoice; say capture incl.
  all 📺 lines), analyze-scholarprize-b.js,
  build-scholarprize-b-panels.js, test-scholarprize-b.js.
  Gate roll attribution is logical, not RNG-peeking: prize-flag
  path vs 35%-roll path distinguished by apWackyGift call
  presence inside _showEnd/_showVillagerEnd context.
  Balanced panel §15 compare .md attached; telemetry vs
  scale-wall baseline (recorder-refusal expected, as-is).

## Frozen bars (metric binding §14 — miss = DIAG-NO-GO)

Primary metric: scholar prizes staged per seed + full gate
decomposition (scheduled → cast who/why → entered → choice →
outcome → prize-flag / 35% roll eligible/pass/fail → gift pool
→ granted item → voiced/reacted), villager + together +
summons contrasts counted identically.

- A census completeness: every gate counted on every seed;
  decomposition sums reconcile (entered = outcomes sum;
  eligible rolls = pass+fail; grants = prize-flag + roll-pass
  − pool-null; voiced + cap/other-explained = grants);
  0 instrument errors. Verdict staged-or-decomposed: either
  ≥1 scholar prize staged in corpus, or zero fully attributed
  to named gates with counts (cast share / outcome / roll).
- B identity (instrument-only): paired deaths/standing/
  peakWave/maxWave/scaleRank/villageLost/gameDays/won/
  endReason/sayCount/grantLines/grantLedger byte-identical
  plain vs instrumented, every seed.
- C truthfulness: every scholar/villager broadcast grant joins
  ledger (day/speaker/item/source); voiced lines name the
  granted item, no tier/stat/effect claim; announcement sysSay
  present for every grant (or shy-vault line for pool-null).
- D panel: balanced-panel communityLost delta = 0 exactly.
- E sense-read: show/prize narration read whole; scholar prize
  moment (corpus if staged, fixture otherwise, labeled) reads
  as a person receiving a televised gift, not silent inventory;
  ordering/idiom weaknesses named verbatim.

Conditional build leg (frozen): ONLY if census proves a
reachable-but-broken defect — grant fires but recipient silent
for a non-cap reason, prize granted to wrong person/inventory,
announcement missing, or scholar castable-but-never-castable
by a code contradiction (not mere rarity) — then minimal
voice/truthfulness fix, env opt-out exact old, [needs-eyes],
identity + voice bars as B/C. No contest balance / win price /
gate % / cast-share tuning on census evidence — that is a
Steve call, filed steve-call residual. Policy choice-0 is a
harness fact, documented, not patched here.

Wall numbers (national/table/wins, wave4/5 unlocks, median
survival, lost, max standing) reported regardless.
Convergence state reported. Residuals listed for coordinator
to append to sim-findings (worker does not edit hidden_files).
