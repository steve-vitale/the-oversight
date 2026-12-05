# Door tie-break by scholar temperament (DOORPERSON) — PREREG (arm sim-doorperson-a)

Run: fleshout-20261205T2115Z (Loop A), arm 2 of 2.
Axis: scale-onramp. Base: master d9bc79218 (branch
sim-doorperson-a in reused tree
~/workspace/worktrees/sim-capfirst-a; arm 1
sim-retendflip-a merged at base). Policy-side only:
scripts/policies/competent.js gains an env-gated
per-scholar tie-break inside the existing DOORCHOICE
take-seat door drain. DOORCHOICE=1 both legs; control
DOORTIE=1 (last judged signal), armed DOORPERSON=1
DOORTIE unset; DOORPERSON default OFF. No src/js
change, no win price / deed gate / bar touched,
standing computation untouched. Canon read:
docs/CANON.md, docs/TABLE.md (seven paths, earned
prereqs, per-path minimum seat, audit/why lines),
docs/MEASUREMENT.md §§9-15 (incl §13 playstyle
balance), evidence sim-doorchoice-a + sim-doortie-a
(preregs + evidence). TABLE.md covers the target;
no canon invention.

## Question
Printed door standing saturates (prereq strengths cap
100): tied-max pool in 15/16 doortie sittings.
Presentation order crowns Feared 16/16 (doorchoice);
why-count tie-break crowns Beloved 15/16, distinct
2 < bar 3, NO-GO (doortie). Lesson: any deterministic
GLOBAL ranking crowns its own door. Does a PER-SCHOLAR
signal — among tied-max doors only, the sitting
scholar's temperament decides, doors equally earned,
the person chooses — produce real door variety
(distinct >=3, max single-door share <=60%) without
losing sittings/wins? §13: multiple table paths
reachable, no degenerate single route.

## Investigation before prereg (what identity is readable)
At sitting time sitVerbPickOption(tc, Game, ctx) holds
Game; doorChoicePick currently receives only tc/opts/
ctx (Game will be threaded through, read ONLY when
DOORPERSON=1). Scholar identity legitimately readable
in policy (competent already reads Game.getPerson(id)
elsewhere): Game.getPerson(Game.villagerId) returns the
person record (src/js/game.js getPerson: data.villagers
find, unified lookup) carrying name, formerOccupation,
and personality {temperament, sharing, curiosity,
quirk, habit, hope, dark} (genCharacter, game.js;
temperaments/sharingStyles/curiosities in
src/data/characterGen.json: 16 temperaments — steady,
bold, cautious, warm, prickly, restless, dry, gentle,
intense, withdrawn, anxious, sardonic, earnest,
fidgety, stoic, mischievous). Game.npcTemper(id) reads
the same personality.temperament but masks absence as
'steady', so the policy reads getPerson directly and
treats a missing/unknown temperament as an honest
fallback (presented order, counted), never a silent
'steady'. The seat-taker is the player character
(seat:* picks Game.villagerId), so the temperament
read is the person who will walk the door. Sharing/
curiosity/occupation/name are recorded for the
sense-test; the pick itself is temperament-rank only
(one legible signal, no stacked weights). NO seed/name
hash: variety must come from who the scholar is.
Named risk, frozen before sims (§14b pool sizing):
tied-max pool on doortie substrate was feared+beloved
(+witness at cap 4/16); indispensable is full-seat
only (full 0/16) and defiant/relay/assimilated
standings sat far below cap, so distinct >=3 in
practice needs a witness-leaning scholar in a
witness-tied sitting AND both feared- and
beloved-leaning scholars elsewhere. Temperament rank
split head-to-head feared-vs-beloved is 7 feared-lean
/ 9 beloved-lean of 16 (table below), so max share
<=60% (<=9/16 if all sit) is a real bar, not a
formality. That is the experiment; no tuning to the
band (band scholar temperaments NOT probed).

## The rule (frozen before sims)
Precedence: DOORCHOICE off (unset/!=1) => tc.prompt
never read, no doorchoice*/doortie*/doorperson* ctx,
first-option drain byte-identical to pre-doorchoice,
regardless of DOORTIE/DOORPERSON. DOORCHOICE=1 +
DOORPERSON off (unset/!=1, incl =0) => byte-identical
to current behavior (doorchoice, plus doortie when
DOORTIE=1), no doorperson* ctx, scholar identity never
read, proof-pinned. DOORPERSON=1 takes effect only
inside DOORCHOICE=1 door picks, and takes precedence
over DOORTIE if both are =1 (person over why-count;
neither judged leg sets both).
Armed (DOORCHOICE=1 DOORPERSON=1), at a
path:*/downgrade:* offer:
- Printed standings parsed exactly as doorchoice.
  Tied-max pool = offered doors whose parsed standing
  equals the max parsed standing. The chosen door MUST
  come from this pool — never overrides a
  strictly-highest door.
- Scholar temperament read once per offer via
  Game.getPerson(Game.villagerId).personality.
  temperament (lowercased). Pick the tied-max door
  ranked highest in that temperament's affinity order
  (full 7-door ranking per temperament, fiction-
  grounded in TABLE.md path characters + the game's
  own temperament assessment lines, game.js):
  steady: indispensable>beloved>witness>feared>
    assimilated>relay>defiant (even keel, load-bearing;
    people lean on them — mutual need, then loved)
  bold: feared>defiant>beloved>witness>indispensable>
    relay>assimilated (says the thing, walks in like
    it was waiting — protective terror, then walk away)
  cautious: witness>assimilated>indispensable>beloved>
    relay>feared>defiant (checks twice, trusts slowly
    — kept the receipts; then safety)
  warm: beloved>indispensable>witness>assimilated>
    relay>feared>defiant (remembers names, makes room
    at the fire — loved, then needed)
  prickly: defiant>feared>witness>relay>
    indispensable>assimilated>beloved (edges unsanded,
    won't perform friendliness — walk, or be feared)
  restless: defiant>relay>feared>beloved>witness>
    indispensable>assimilated (won't sit still in the
    light — freedom, then the new thing)
  dry: witness>defiant>feared>relay>indispensable>
    beloved>assimilated (nothing goes uncommented —
    the list, read aloud dry)
  gentle: beloved>indispensable>assimilated>witness>
    relay>defiant>feared (handles people like fragile
    things — loved; terror last)
  intense: feared>relay>witness>defiant>beloved>
    indispensable>assimilated (doesn't do halfway —
    terror, or all the way into the machine)
  withdrawn: relay>witness>assimilated>indispensable>
    defiant>feared>beloved (present but elsewhere,
    watches from edges — voice in the machine, then
    the watching witness; audience last)
  anxious: assimilated>witness>indispensable>beloved>
    feared>relay>defiant (everything a worst case,
    checks perimeter twice — safety, then the list)
  sardonic: witness>defiant>beloved>feared>relay>
    indispensable>assimilated (says the quiet part
    out loud — testimony with teeth)
  earnest: beloved>witness>indispensable>defiant>
    feared>assimilated>relay (means every word —
    sincerity loved, then believed on the stand)
  fidgety: indispensable>relay>beloved>defiant>
    feared>witness>assimilated (hands always fixing —
    the needed pair of hands, then the switchboard)
  stoic: feared>indispensable>defiant>witness>
    assimilated>relay>beloved (stone, few words
    weighed — the shield people stand behind)
  mischievous: beloved>defiant>relay>feared>witness>
    indispensable>assimilated (glint in the eye,
    usually harmless — performer, then trouble)
- Missing person/personality/temperament, or a
  temperament outside the 16: presented-order pick
  inside tied-max pool (= doorchoice pick), counted
  doorpersonFallback; temperament recorded as read
  (or 'missing').
- Parse failure (no standing parsed): exact
  doorchoice fallback, doorchoiceParseFail counted,
  no doorperson pick recorded. A door never offered
  is never picked; unparsed doors not in tied pool.
- Conscript (conscript:no), seat:* (player character),
  beat:trial (never taken) unchanged, same precedence.
  All non-door beats keep first-option drain.
- ctx counters (scalars/strings, driver-recorded,
  armed initial offers unless noted):
  doorpersonEvaluated, doorpersonTiedPool (size),
  doorpersonTiedSet (comma ids), doorpersonTemperament,
  doorpersonSharing, doorpersonCuriosity,
  doorpersonOccupation, doorpersonName,
  doorpersonChosen, doorpersonRank (chosen door's
  index in temperament ranking, 0=first affinity),
  doorpersonChanged (1 if chosen != first presented
  tied-max door, i.e. != doorchoice pick),
  doorpersonFallback (1 if identity unreadable),
  doorpersonDowngradeEvaluated/TiedPool/Chosen/
  Temperament for downgrade offers. No Math.random.

## Design
- Two paired legs, identical seeds, isolating the
  signal: control DOORCHOICE=1 DOORTIE=1 DOORPERSON
  unset (last judged signal, Beloved-degenerate) vs
  armed DOORCHOICE=1 DOORPERSON=1 DOORTIE unset.
  BOTH legs pin COMPETENT_TALK=1 PARTYSTART=1
  TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
  COURT_SHAPE=host; SITVERB/CORPSEGEAR/GRANTVOICE/
  BROADCASTGRANT/PRIZEORDER unset (default ON,
  asserted); WAITFULL/CAPFIRST/RETEND/RETEND2/
  FLEESTAY/RAISER_SEAT/ANSWERMAIL_DRIVE unset
  (default OFF, asserted). Competent policy both legs.
- Fresh paired band 159101-159116. Freshness verified
  by this worker 2026-12-05 before prereg: whole-token
  grep (git grep -w '15910[1-9]|15911[0-6]') over all
  1,261 evidence/*/sim-*-prereg.md = 0 hits; grep for
  159101 over goal hidden_files/*.md = 0 hits. A named
  band is used even without corpus — none named.
- Horizon 120d death-aware, win-truncated stated
  explicitly (§10): table floor d90, doortie sittings
  d90-105, games end by win ~d90-120, so 120d contains
  sit + door beats for the modal village; a village
  unsat at d120 is reported as horizon truncation,
  named per seed. NOT a fixed-200d.
- Pilot §9: first 8 paired (159101-159108). Extend to
  16 iff ALL: 0 instrument errors both legs; armed
  sittings >=6/8 with tie-break evaluated on >=4 and
  tied-max pool present on >=4; distinct armed initial
  doors >=2 (tightened per doortie metric review —
  non-Feared count cannot distinguish variety from a
  swapped degenerate door); max single-door count
  <=6/8 armed sittings (pooled <=60% still reachable);
  armed wins >= control wins - 1. Else stop, judge
  pilot only (killed-at-pilot, scaled bars), still
  write evidence. No confirm spend on invisible effect.
- Instrument: clone-extend doortie driver/analyzer to
  doorperson-* names (pg census, record-only wraps,
  say bucket incl. door beats); flags asserted per
  leg; refuses overwrite. Per-seed door table:
  offered, standings, tied set, temperament/sharing/
  curiosity/occupation, chosen, both legs.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 120d, substrate env both
  legs, before DOORCHOICE=1 DOORTIE=1 DOORPERSON=0
  after DOORCHOICE=1 DOORTIE=0 DOORPERSON=1,
  --intervention-flags DOORTIE,DOORPERSON. Attach
  compare .md/.json + panel.json.gz under
  evidence/2026-12-05/doorperson-*; never commit cases/.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder-corpus refusal
  expected (known); baseline NOT rolled on unexplained
  deviation; LOUD lines reported.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses as written per bar). NO per-100d
death-rate bars — pooled paired counts only.
- GATE: control sat >=8/16 (pilot >=4/8) AND 0
  instrument errors both legs AND corpus complete for
  seeds run.
- MECHANISM: armed picks recorded >=12/16 (pilot
  >=6/8 sittings; doorchoicePicks +
  doorpersonEvaluated) AND tied-max pool present
  (size >=2) on >=50% of armed sittings AND standings
  parsed for >=90% of armed offers AND temperament
  recorded on 100% of evaluated offers (fallback
  counted separately, must be 0 for mechanism pass —
  identity unreadable = substrate finding) AND chosen
  door in tied-max pool on 100% of evaluated AND
  chosen standing = max printed standing on 100% of
  evaluated.
- PRIMARY (door variety at no win cost): distinct
  armed initial doors >=3 (pilot >=2) AND max
  single-door share <=60% of armed sittings (§13
  DEGENERATE line; pilot <=60% of pilot sittings) AND
  armed sat >= control sat - 1 AND armed wins >=
  control wins - 1.
- GUARDRAILS (pooled paired counts, absolute):
  starvation armed <= control + 2 AND per-seed armed
  <= control + 1 on >=14/16 (pilot >=6/8); vp (people)
  deaths pooled armed <= control + 10; villages lost
  armed <= control + 1. Any breach = NO-GO even if
  primary hits.
- Wall numbers every leg regardless: national/table/
  wins + door distribution, wave4/5 unlocked, median
  survival (gameDays), villages lost, vp deaths,
  starvation, full/lesser seats, offered/tied/
  temperament/chosen per sitting, downgrade offers/
  picks.
- Sense-test: read door beats/transcripts both legs;
  quote lines; does the chosen door match the scholar's
  character (temperament/occupation) and the village's
  story, any robotic/repeated voice flagged as findings.
- Classification if primary misses (§14a): one door
  still sweeps because tied pool rarely contains a
  third door or temperament distribution on the band
  is skewed = substrate/pool (named with counts);
  identity unreadable = substrate-missing; variety
  reachable but wins/sat lost = concept/price. Not
  CONCEPT-DEAD unless variety was reachable, scholars
  varied, and the pick still degenerated.
- Flip rule: NONE frozen. DOORPERSON stays opt-in
  instrument whatever the verdict; evidence states a
  recommendation, coordinator/Steve decide.
- Proof scripts/test-sim-doorperson-a.js BEFORE corpus:
  DOORPERSON off/=0 byte-identical to prior behavior
  (doorchoice and doortie paths, no doorperson ctx,
  identity never read), DOORCHOICE off prompt-never-
  read regardless of DOORPERSON, tied-pool-only pick,
  strictly-highest never overridden, affinity fixtures
  per door family (each of 7 doors wins a tied pool
  for its temperament), missing/unknown temperament
  fallback, both-on precedence, conscript/trial/seat
  intact, counters, analyzer fixtures per bar clause
  incl. pilot gate. Re-green post-corpus/post-rebase.
  Also re-run test-sim-doorchoice-a.js +
  test-sim-doortie-a.js.
