# Scholar-perceived Producer sign + first-person voice — PREREG (arm sim-signscholar-a, FROZEN)

Run fleshout-20261211T2115Z Loop A, axis scale-onramp, base
effbccba9, branch sim-signscholar-a. Predecessor
sim-meetsupply-a NO-GO pooled 16: faced 29 vs 25 (+4) but
deed-met flat 7=7; residuals 1 (scholar-perceived sign +
Haven-tile sign quality) and 3 (first-person voice when
source == speaker) are this arm. Canon read: docs/CANON.md,
docs/MONSTER-WAVES.md (wave 5 Producers, deed bars),
docs/PERCEPTION.md, docs/CONVERSATIONS.md,
docs/MEASUREMENT.md §§9-15, predecessor evidence + prereg.
No canon doc covers Producer sign/tracks, scholar sign
telling, or hunt ranging direction; none invented as canon
— the lever is a measured design proposal, env-gated opt-in.
MEETSUPPLY stays opt-in regardless of this arm's verdict.

## Code audit (why scholar contacts leave no sign)

- meetSignNote (src/js/win-plan.js) is reached only via
  winPlanNoteSighting, whose call sites are villager paths:
  fieldFight evade + fight-end (src/js/fieldFights.js, vid =
  field lead, allies = field allies) and expedition gate
  gave-room (src/js/villager-agency.js, vid = expedition
  leader). The scholar's own Producer contacts are tactical
  fights entered via startCombat (deed feed in
  src/js/progression.js records wavesFaced there); no call
  site passes the scholar (Game.villagerId), so scholar
  perception never enters village.meetSigns.
- Even if passed, meetSignNote would misplace it: alive()
  reads personOf(vid), and place reads npcNode(vid), which
  defaults an unplaced id to the Haven tile (game.js
  npcNode) — the scholar's perceived node is Game.map.px/py,
  not nodePos[villagerId]. A scholar sign noted that way
  would be a Haven-tile sign: captured, never usable
  (meetAimSign skips Haven), and worse, eligible as the
  {stale} voice pick, which would call a fresh Haven sign
  "gone cold" — untruthful.
- Haven-tile sign quality (brief): villager signs noted at
  Haven (predecessor 181102 three timeslot signs at 4,4;
  181105/181110/181116 similar) carry no direction and are
  correctly skipped for ranging, but they can shadow the
  stale voice as above and they inflate signs-noted as a
  supply measure. This arm counts Haven-tile scholar signs
  separately and, armed only, excludes Haven-tile signs
  from the stale pick (no direction is not cold sign).
  Villager Haven signs keep old capture; only the stale
  pick changes, and only under SIGNSCHOLAR=1.
- Scholar contact pool (§14b): predecessor corpus deed
  fights show scholar tactical Producer contacts on seeds
  with no villager field contact at all (e.g. 181101 editor
  d86/d90, 181111 cancellation+editor d100) — contact
  exists; place quality (Haven vs out) is the open pool
  question the pilot measures via scholarHavenSigns.

## Build (smallest honest lever)

Env SIGNSCHOLAR opt-in =1 only, layered on MEETSUPPLY=1 +
W5SEEK=1 (inert unless both). Unset/=0 exact old: no
scholar capture, no first-person voice, no stale-pick
change, no extra RNG, no new stats. File:
src/js/win-plan.js only (sign capture, voice, stats,
startCombat/tbEnd pass-through wraps). No policy files.
No win-price, deed-gate, ladder, threshold, fight-gate
changes. [needs-eyes] in build commit.

1. SCHOLAR CAPTURE. At startCombat (armed only), stash a
   pending contact {mid, x, y, day, scholarId} where x,y =
   Game.map.px/py, the node the scholar perceived the
   Producer on — never worldMonsters or unperceived coords.
   At tbEnd, note the sign into village.meetSigns (same
   store/cap/dedupe) ONLY if the scholar survived and
   returned to tell: result is not 'lost', villagerId is
   still the pending scholar, and that person is not dead.
   A scholar who dies tells nobody; succession inherits no
   sign. Sign carries scholar:true, source=scholarId,
   kind='met'. Haven-tile scholar signs are noted and
   counted (scholarHavenSigns) but remain unusable for
   ranging, exactly like villager Haven signs. Also, a
   fieldFight/gave-room contact whose vid IS the scholar
   notes with map place under the same flag.
2. FIRST-PERSON VOICE. In directed and stale meet voice,
   when source == speaker (holder) and SIGNSCHOLAR=1, the
   line is first person ("I met/saw/slipped past ...",
   "My sign of ..."), truthful against the sign store,
   sharing the existing <=1/day village stamp with
   directed/stale/empty lines. Source != speaker keeps the
   predecessor lines verbatim. No RNG (hash pick as before).
3. STALE PICK. Armed only: Haven-tile signs are excluded
   from the {stale} pick; if every sign is Haven-tile or
   fresh-but-Haven, no stale line is spoken (ranging is
   old, silence is honest). Fresh usable sign selection
   unchanged.
4. STATS (armed only): scholarSignsNoted,
   scholarHavenSigns, meetDirectedScholarSign (directed
   launch ranged on a scholar-sourced sign),
   meetDirectedDeedUnmet (directed launch while distinct
   wave-5 faced < 2, read from deed state at launch),
   meetFirstPersonVoices.

## Measurement

Paired legs identical seeds, fresh band 185101-185116
(whole-token freshness verified before corpus: git grep
-lw each seed over tracked evidence/scripts/docs
*.md/*.js = 0 hits all 16; claim fleshout-20261211T2115Z
names this band). Substrate
exactly meetsupply: DOORCHOICE=1 DOORPERSON=1,
DOORVOICE/DOORREACT unset default ON asserted,
WAITFULL/CAPFIRST unset OFF asserted, pinned
talk/partystart/tierstrike/counter/court, W5SEEK=1 both
legs, MEETSUPPLY=1 both legs, DEEDPARTY=0 both legs,
control SIGNSCHOLAR=0, armed SIGNSCHOLAR=1. 120d
death-aware win-truncated (same horizon rationale as
predecessor: contains the deed window). Driver/analyzer
cloned from meetsupply lineage
(scripts/signscholar-{driver,analyze}-20261211.js) +
scholar-sign census/stats; rowSeq: meetsupply lineage
carries none, nothing resurrected.
Pilot 8 paired (185101-185108) first; extend to confirm
8 (185109-185116), judged pooled 16, iff ALL: errors 0
both legs; control sat >=4/8; eligible >=4/8 (eligible =
w5 unlocked before sit/end AND lesser priced, either
leg); armed scholarSignsNoted >=1; armed directed
launches >=1; armed faced pooled >= control-1; pilot
guardrails sat >= control, lost <= control. Else judge
pilot only (scaled bars).
§15 panel: balance-panel competent, judged seeds, 120d,
substrate env, before SIGNSCHOLAR=0 after SIGNSCHOLAR=1
(MEETSUPPLY=1, W5SEEK=1, DEEDPARTY=0 both), intervention
declared; attach compare md/json + panel gz; never commit
cases/. Telemetry-check vs scale-wall baseline attempted
on armed glob; recorder refusal known; baseline NOT
rolled on LOUD/refusal.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

Judged pooled 16 if extended, else pilot 8 scaled.
- GATE: corpus complete, errors 0 both legs, control
  sat >=8/16 (pilot 4/8), eligible >=8/16 (pilot 4/8).
  Eligible < bar = INSUFFICIENT-DATA (not NO-GO).
- PRIMARY deed-met: deed-slot met (faced >=2 at sit,
  sat) armed >= control+2 seeds (pilot +1). Faced pooled
  is secondary only (predecessor lesson: faced alone
  false-GOs on overshoot meetings).
- MECHANISM: armed meetDirectedDeedUnmet >=2 (pilot >=1)
  AND directed-seed share >=3/16 seeds (pilot >=2/8) AND
  armed scholarSignsNoted >=1 AND control scholar stats
  all 0. (Predecessor metric review: directed>=1 was too
  weak; this bars directed launches where the deed is
  still unmet, on more than one seed.)
- VOICE: control first-person voices 0; armed lines
  <=1/day/seed by construction (shared stamp); every
  sampled directed/stale line truthful (named
  source/species/age/direction match the sign census)
  100%; no sampled line speaks of its own speaker in the
  third person (self-source regex audit); proof fixture
  shows first-person construction for source == speaker
  and old third-person under SIGNSCHOLAR=0.
- IDENTITY: control scholarSignsNoted/scholarHavenSigns/
  meetDirectedScholarSign/meetFirstPersonVoices all 0;
  proof fixture SIGNSCHOLAR=0 exact old incl. planted
  scholar/self-source sign broken controls, unset/=0
  byte-identical target/duration, SIGNSCHOLAR=1 with
  MEETSUPPLY=0 or W5SEEK=0 inert.
- GUARDRAILS: sat armed >= control; wins >= control;
  lost <= control; starvation pooled <= control+4
  (pilot +2); vp deaths pooled <= control+16 (pilot +8).
GO = gate+primary+mechanism+voice+identity+guardrails.
Enablement FROZEN: GO judged pooled 16 flips SIGNSCHOLAR
default ON within MEETSUPPLY+W5SEEK (unset = on, =0 off;
still inert without both) in a follow-up commit on this
branch with proof re-run. MEETSUPPLY default is NOT
flipped by this arm under any verdict. Pilot-only GO,
NO-GO, or INSUFFICIENT: SIGNSCHOLAR stays opt-in =1,
said plainly. W5SEEK and DEEDPARTY defaults untouched.
Wall numbers both legs every report: national/table/
full/lesser/sat/wins, wave4/5-unlocked, faced, deed-met,
median survival, lost, death causes.
Sense-test: read directed/stale/empty lines verbatim.
Village assessment 2 seeds. Metric review mandatory.
Convergence line mandatory.
