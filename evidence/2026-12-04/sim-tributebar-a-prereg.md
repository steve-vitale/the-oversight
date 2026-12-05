# Tribute-bar + national-road census — PREREG (arm sim-tributebar-a)

Run: fleshout-20261204T2315Z (Loop A). Axis: scale-onramp.
Base: master tip at worktree creation (3cffcf438). Diagnostic-first.
Frozen: win prices + deed gates untouched; feast-bundle buy-out
not re-proved. One small lever ONLY if a blank is clearly not a
frozen gate/price; otherwise diagnosis + sized proposal.

## Question
National (scaleRank national/global) is 0/16 on recent bands
(counterrejudge 150301-150316, pairconfirm2) while polities
12/16, regional 16/16, second links up to 16/16. Why, and how
far is each village from national, leg by leg?

## Gate map (code-read, before sims)
Canon: docs/CANON.md, docs/SCALE.md (national = polity moment,
one rung/season), docs/TABLE.md (full seat needs national).
1. Regional: first link + bond 21d -> networkLive automatic
   (hierarchy.js:911 _fireRegionalDawn, :937 _checkRegional).
   Accord gesture (answerAccord) is NOT required for the Dawn.
2. Rung gate: national beat stages only if networkLive and
   day-networkLiveDay >= 30 (hierarchy.js:2562 _checkNational).
3. Polity (any road, priority lead>belong>covenant>trade):
   - LEAD/CONQUEST: >=3 active Haven-primary subordinates,
     each seasoned: age>=30d AND trust>=40 (conquered: age
     only) (hierarchy.js:2331 polityOf, :234 _linkSeasoned).
   - BELONG: Haven subordinate, trust>=50, arrears=0, age>=14d,
     primary realm size>=4 incl. foreignPolities subs (:2331).
   - COVENANT/TRADE: >=3 seasoned peer links (:2399/:2410).
4. Beat: _checkNational stages pendingNational (:2683);
   nationalLive set ONLY in answerNationalChoice (:2735,
   :3063) — a player verb. No daily auto-answer exists.
   scaleRank reads flags only (:2302).
5. Links in sim: villager raise -> acceptLinkRaise ->
   proposeLink(villageId) default opts = Haven primary,
   tribute 4,000 kcal/wk, trust 30 at formation
   (bond-initiation.js:972, hierarchy.js:649/:780).
   judgeLink >=55 accept, 35-54 counter (counter flips Haven
   to subordinate at 5,000/wk), <35 decline (:649).
6. Tribute: Haven-primary subs pay automatically weekly in
   linkTick from their own pantry; shortfall -> arrears +
   trust loss; full pay trust +1 (hierarchy.js ~1276-1560).
   payTribute (:1085) is Haven-as-subordinate only.
   proposeCovenant/proposeTrade/raidVillage/bidForPrimacy/
   tendLink/payTribute/answerNationalChoice have NO caller in
   competent verbatim (app.js UI + variant policies only).
7. Separate "national" senses recorded, not conflated:
   ladder National Standing stage 3 = 40 counted pts
   (ladder.js:128); capstone military_tribute = 2 living
   wave-4 veterans (ladder.js ladderCapstoneReady);
   deedGateReady full seat incl. scale leg
   (progression.js:669, scale enforced in ok).

## Census design
Fresh band 150411-150418 (8 seeds pilot). Freshness: grep of
evidence preregs for 15041x = 0 hits (2026-12-04, this arm);
coordinator: 0 prereg hits 150401-150416; sibling arm
150401-150405, no overlap. 150d death-aware, competent
verbatim + COMPETENT_TALK=1, PARTYSTART=1, TIERSTRIKE=1
(current defaults pinned), COUNTER_ANSWER unset (default),
RAISER_SEAT unset, ANSWERMAIL_DRIVE unset.
Daily snapshot per seed: day, scaleRank, networkLive(+Day),
pendingNational shape/day, nationalLive, links (other, kind,
primary/subordinate, age, trust, tribute/wk, arrears,
seasoned), foreignPolities sizes, standing total, ladder
stage/points, deedGate legs, capstone readiness, wave
unlocked, living roster. Method wraps (record-only):
proposeLink, answerCounter, payTribute, tendLink,
answerNationalChoice, answerAccord, bidForPrimacy,
proposeCovenant, proposeTrade, raidVillage. Say capture:
tribute/national/polity/realm/court lines (own bucket).
End state: won/table, survival, deaths by cause.

## Primary metric + DIAG-GO (binding)
Per-leg shortfall distribution on the best day per seed.
Legs (first-fail order): L1 regional+rung (networkLive,
+30d), L2 polity count (best road seasoned count vs 3, or
belong realm size vs 4), L3 seasoning trust/age of the
marginal link, L4 beat staged, L5 beat answered ->
nationalLive. DIAG-GO = binding leg identified with numbers
on >=6/8 seeds, 0 unclassified. Also record: tribute
offered/paid/refused counts + kcal in/out + arrears peak;
any village within striking distance (polity formed or
1 leg short).
Counterfactual sizing (not landed): for each candidate
revision (answer-the-beat in policy; seasoned count 3->2;
trust bar 40->X; age 30->Y; tribute rate change), how many
of 8 seeds would reach national on observed distributions.

## Proof / panel / telemetry
Proof test before AND after corpus (never empty corpus):
gate-map assertions on staged miniatures + analyzer
classification fixtures. Balanced panel only if code
changes (diagnosis-only: panel vs itself vacuous, stated).
Telemetry vs scale-wall baseline; report LOUD, do not roll.
