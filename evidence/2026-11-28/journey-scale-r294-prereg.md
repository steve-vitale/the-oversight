# journey-scale r294 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `playtest-20261128T0835Z` (lock run_id).
**Run:** scheduled Sat 2026-11-28 01:45 CST (2026-11-28 07:45Z; coordinator
started 08:35Z).
**Rotation read 3 → leg 3 SCALE.** Rotation 3→0 written at closeout
with read-back (next run gets leg 0 landing).
**Base:** local master `9b7393772` at registration (09:37Z). The run
started on `aa3860792` (08:35Z); master moved during the cap wait
(4 commits, ZERO `src/js` changes — sim-cousinevade-b classifier +
evidence and journey-endgame r296 prereg/probe only), so the game
base is identical to the analysis below; only the base hash changes.
**Pre-flight:** main tree clean (0 dirty), disk 53%. `git pull` —
already up to date. No lock existed; lock created 08:36:02Z (run_id
above) before any work. `worktree-reap.sh` ran; SKIP (registry lock
held by another reaper run, consecutive skips: 2) — no cleanup this run.
**Registration — EIGHT attempts (infrastructure, recorded LOUDLY):**
(1) 08:38–08:49Z, ~10.5 min under registry-lock contention with two
other registrations (sim-cousinevade-b Loop B 08:41Z, sim-onelink-a
Loop A 08:45Z), then `FAIL: worktree cap hit (16/16 active)`.
(2) ~08:51Z, FAIL 16/16. (3) 08:59:57Z, FAIL 16/16. (4) 09:01:45Z,
FAIL 16/16. (5) ~09:13Z, FAIL 16/16. (6) 09:16:50Z, FAIL 16/16 (a
retry-loop bug printed a false REGISTERED — pipe exit code, not the
script's; the loop was corrected and re-run). (7) 09:18:34Z, FAIL
16/16 (rc=1, correctly captured). (8) 09:28:24Z — the cap had opened
to 13/16 (siblings released); checkout ran 09:29–09:37Z;
**REGISTERED 09:37:22Z**, heartbeat 09:37:40Z. Structural cause of
the jam: 9 of the 16 active slots were held by DEAD dirty trees with
2026-11-23T16:08Z heartbeats (journey-scale-attr, sim-inffight-ab,
sim-redactor-a, sim-saycap-a, sim-secondlink-a, sim-siegedialog-a,
sim-homebody-a, sim-dawnchoke-a, sim-departsafe-a — owners unknown or
dead Nov-22 runs); the reaper never removes dirty trees, so they jam
the cap until their owners release them. The other 7 slots were live
(Loop B rejudge-b + baseline, journey2-endgame, linkdrive-a,
sitpolicy-a, cousinevade-b, emptybow-b hb 05:22Z). Sibling
sim-onelink-a (the scalerank arm #1 second-link diagnostic) ALSO
failed on the cap — no tree. The cap jam is a LOUD infrastructure
finding for the next loop, not this run's to fix by touching others'
trees. Heartbeat loop runs as a tracked background exec (9-min
ticks) for the whole run.
**Gating freeze (2026-10-27 16:53) stands** — no threshold, bar, price, nor
gate change in this run. **Perception law (2026-10-28) stands.**
**Combat-play gate (Steve 2026-11-10 17:52 CST):** no toughness/gear/ability
tuning in this run. The muster + march steps are POLICY (the competent
player drives existing game verbs), zero `src/js` change unless the
one blank this run fills needs it — and then only that blank's fix.
**TEST WITH ENCOUNTER GEAR (Steve 2026-11-13):** the policy fights with
the party and gear the competent player has by the leg — the muster/march
steps are that policy, not a fresh-solo fixture.
**DELIVER OVER MEASURE (2026-11-01) + ROOT-CAUSE FIRST (2026-10-16):**
this is a PLAYTEST leg, not a lever round. This run plays the leg on
current master and judges reachable/fun/winnable.
**Time-box (stated up front):** soft stop ~11:35Z (3h from run start).
Single arm: 8 fresh seeds × 140d; each sim ~2.5 min. The `--quick`
gate runs right after the build commit.

## Standing context (read before scoring)

- **r288 scale (landed 2026-11-25, tip 546a06ca5 → rebased 2b2982af0):**
  QUIET — national 2/8 (r283: 2/8; r279: 0/8), lesser priced 8/8, full
  seat 0/8, wave-4 fights 109 / kills 20, wave-5 faced 1/8 binding,
  killed 0/8, stall 3/8 seeds (52d), survival 5/8. **Both national
  seeds reached GLOBAL again** (106338 national d127, global voiced;
  106344 national d81, global voiced — earliest national on a scale
  band in the r-series). Both through the trade road again
  (tradeSeasoned3of3=2/8, nationalViaTrade=2/2). **Muster MOVED:**
  called 8, fought 4, slain 3 titans. **March MOVED:** a
  march-completed fight slew 2 titans; the stand-down fix fired
  band-wide for the first time (3 fruitless-standdowns + 52
  fruitless-cooldown days; 106344's 24-blade coalition stood ON the
  herald's tile 7 days with no fight — the non-engagement underneath
  is an open lever-arm question, not a defect). **Wave-5 kill wall:**
  106342 fought the editor 46 times, wore it to 72/1500 HP, never
  finished it. **WINPLAN: 157 departures, trios=0, quads=0** — tenth
  run running. **Departname GO** (157 beats, 0 descriptors).
  **Holdspeak GO** (banded day-count wording present in the wild).
  People check PASS-with-flat-spots; orphaned invite lines 7/19
  (was 5/19) — the run's one open dialogue blank, third straight
  scale band. Guns: 1 searcaster in 8 villages (on a corpse).
  Telemetry: 1 LOUD line (maxGameDay, r251-regime artifact);
  baseline NOT rolled.
- **r293 deepening (landed 2026-11-28, adopted):** wave-5 unlocked
  2/8, faced 0, killed 0 — UNLOCKED-NEVER-FACED; wave-4 30 fights /
  6 kills; PLANWAKE 8/8, parties stay pairs; standing-199 end-deed
  snapshot 6/8; Q1 UNTESTED-in-the-wild (ninth straight run).
  Holder-death strand NEW (cancel path assumes a living holder).
- **sim-scalerank-a (DIAG-GO, landed 2026-11-28, band 113301–113308,
  competent verbatim, NO linkraise):** the scale wall named at its
  first step — every village forms **exactly one link in 150 days**
  and never another; diplomacy standing 0 on all 8 seeds; stage 0
  on 8/8; no polity ever qualifies. Next arms named: (1) second-link
  diagnostic, (2) linkdrive policy variant (lever, own prereg),
  (3) capstone-readiness recorder, (4) waiting-talk variety (content,
  [needs-eyes]), (5) link-trust drift diagnostic. **This run's
  comparison point:** the r-series control policy HAS linkraise
  (the r244–r251 policy) and reached national 2/8 on r283/r288 —
  does linkraise break the one-link ceiling scalerank measured
  without it? The link-count watch (Q2) answers it on this band.
- **sim-seatvoice-a (GO, landed 2026-11-28, 8ea0b727e
  [needs-eyes]):** capstone 'seat is open' line now gates on
  `deedGateReady().ok` at delivery; honest mercy line. Frozen bars
  4/4 PASS; proof 52/52. NEW sub-question (Steve-call): the seat
  clause gates on the deed half only; a village with the deed gate
  met but ladder peak < 3 hears "The seat is open" while the FULL
  seat waits on peak. Watch: do this band's delivery lines read
  honest on the seeds that deliver?
- **sim-capstoneready-a leg2 (2026-11-28):** capstone-readiness
  recorder — DIAG-GO; the deed gate still fails on scale (national
  0/8 on its band).
- **sim-scalecensus-a (2026-11-28, band 113101–113108):** scale
  census; waiting-talk pool ~4 lines over a 100-day wait (census §7
  arm 3, still open); death-cause recorder gap closed on the
  scalerank band (103/103 named).

## Base delta vs r288's base `d1d61f517` (src/js, 9 commits)

Live behavior changes (from `git log d1d61f517..9b7393772 -- src/js`):
- `table.js` — **sim-seatvoice-a: gate capstone 'seat is open' line
  on the deed gate; honest mercy line [needs-eyes].** LIVE: delivery
  announcements tell the truth about the deed gate. Q4 watch: do
  delivery lines on this band read honest (deed-gate snapshot)?
- `convo-dialogue.js`, `convo-mood.js`, `convo-wants.js`,
  `villager-agency.js` — **journey-succession r291: mourning above
  the naming debate [needs-eyes]** — t2LatelyEvent grief+mantle
  blocks move above the naming debate (r291 panel: 3/3 staged
  witness sittings served 'naming', 0 named the dead). Q4 watch:
  do mourning sittings in the scale window name the dead?
- `fieldFights.js` +65 — **sim-reunionwild2-b: Eulogy doom bypasses
  armor** (bypassArmor flag; scholar still dies, cheat path intact).
  No scale-window behavior expected; watch the death census for
  eulogy-shaped deaths.
- `convo-dialogue.js` — **journey-deepening r287: bearer-end
  requirements fix + driver cancel-press rule** (offer reached wild,
  close failed on contradictory 'not your promise' line; fix
  display-only + 25/25 bearer-end proof). Q3 GONE-BEARER watch
  continues.
- `game.js`, `journal.js` — **journey-establishment r286: bearer-end
  cancel offered from any sitting** (Q1 NO-GO -> GO on re-panel).
- `fieldFights.js` — **sim-fleeguard-b: live-numbers guard on the
  hopeless flee read (FLEEGUARD=1, default OFF).** OFF on this
  driver; no behavior change.
- `game.js` / departure path — **sim-departfit-b: departure-fitness
  check (arm + load before launch, ammo-first, no HP gate) + proof
  14/14.** LIVE: departures now check fitness before launch. Q2
  watch: does the departure count / trio shape move vs r288's 157
  departures, 0 trios? A drop in departures with no other cause is
  attributed to departfit first.
- Two version bumps (build churn only).
- No src/js in the scalerank / scalecensus / capstoneready
  instruments — evidence only. No src/js in the four commits
  `aa3860792..9b7393772` (cousinevade classifier + endgame r296
  prereg/probe only).

## Seed-band freshness

- **Band: FRESH 106346–106353. Probe seed: 106354 (fresh, reserved;
  run as an unscored extra only if time allows — the scale analyzer
  scores the 8 panel seeds).**
- Searched (read-only): repo `evidence/**/*.md`, `docs/`,
  `scripts/**/*.js`, goal `hidden_files/**/*.md` + perseed corpus
  filenames — **0 seed-namings** for any of 106346–106354 in every
  scope. (Two content greps hit the digit strings as *calorie
  values*, not seeds — `pantryFreshAfter: 106351` in
  hidden_files/evidence/2026-10-16/crumbdefault-sweep/...-s3107-census.json
  and `kcal: 106348` in .../2026-11-08/journey-crisis-r156-delayed-seed13904.json —
  disposition: not seed uses, band stands fresh. The other hits are
  longer numbers containing the digit strings, e.g. 10634648.)
- **Live sibling (not a collision):** `sim-onelink-a` (Loop A
  fleshout, registered 08:45Z this morning) is the scalerank arm #1
  second-link diagnostic on its own band/slug; it also failed on the
  cap (no tree at last check). This run does not duplicate it: the
  journey leg plays the r-series control policy (WITH linkraise) on
  a fresh band and reports the link count descriptively (Q2 watch).
- **Collision record (do not reuse):** 103801–103808 and 103811–103818
  reserved (r242); 103821–103828 and 103831–103838 spent (r239);
  103841–103848 spent (r242); 103851–103858 spent (r243); 103861–
  103868 spent (r244); 103871–103878 spent (r245); 103881–103888 spent
  (r246); 103891–103898 spent (r247); 103901–103908 spent
  (launchparty band, Nov 18); 103911–103918 spent (r248); 103921–
  103928 spent (r249); 106001–106008 spent (sim-rage-setup-a pilot,
  Nov 18); 106259–106267 spent (r250); 106268–106276 spent (r251);
  106277–106285 spent (r273); 106301–106308 SPENT by
  sim-reseedexpiry-b (Nov 20 prereg); 106310–106318 SPENT by r276;
  106319–106327 SPENT by r279 (panel 106319–106326 + probe 106327);
  **106328–106336 SPENT by r283** (panel 106328–106335 + probe
  106336); **106337–106345 SPENT by r288** (panel 106337–106344;
  probe 106345 NOT run); 106346–106354 is the next clean 9-block
  (panel 106346–106353 + probe 106354). **113301–113308 SPENT by
  sim-scalerank-a + sim-capstoneready-a (Nov 28, same block named
  twice independently); 113101–113108 SPENT by sim-scalecensus-a;
  113201–113208 SPENT by sim-capstoneready-a.**

## Pre-registered questions

- **Q1 — THE PLAYTEST QUESTION (decides the leg verdict).** Can a
  competent village reach national standing / the table approach in
  days 80–140 on current master, and what blocks it? Single arm: the
  r244–r251 control policy verbatim (below), 8 fresh seeds 106346–
  106353, DAYCAP 140.
  Binding metrics (§14): national reached /8, table offered (lesser
  seat priced) /8, full seat /8, wave-4 kills (killAttr w4total),
  wave-5 faced (seeds with fightsByWave['5'] > 0), standing-199 stall
  (**phantomDays5** — days the readiness gate holds the village at
  the t5−1 cap; the stall finding rests on this measure ONLY, judged
  on the per-day split — stalled-while-ready vs stalled-while-not-ready),
  survival to 140d.
  **Interesting iff** ≥3/8 national, OR a new blocker class (outside
  the r288-observed set {COLLAPSE, FORMATION-FEW, FORMATION-LATE,
  NATIONAL} plus the carried set {TRUST-LOW, SNAP, RUNG,
  RUNG-HORIZON}), OR a taxonomy miss (UNKNOWN), OR a fixable defect
  in the table-approach path. Else QUIET — the wall stands as
  measured and the finding is the blocker taxonomy.
  RUNG was first observed in r251 (where it fired INTERESTING as a new
  class); RUNG-HORIZON is the named r251 horizon artifact (106273) —
  a rung completed on the final recorded day, whose national flip had
  no day to land on. Neither fires INTERESTING again by itself.
- **Q2 — BLOCKER TAXONOMY (measurement, NOT a gate) + wave-5/party
  sizes (descriptive) + THE STAND-DOWN MEASUREMENT + LINK-COUNT
  WATCH:** per seed, the blocker class for the 3rd seasoned link on
  the closest road (FORMATION-LATE / TRUST-LOW / SNAP / COLLAPSE /
  FORMATION-FEW / NATIONAL / RUNG / RUNG-HORIZON / UNKNOWN), from the
  analyzer's carried section. Wave-5 in the scale window: faced/killed
  per seed, party sizes on wave-5 fights; **win-plan departure sizes
  (pairs vs trios vs quads vs 5+) from the winPlanEnd snapshot** — does
  the eleventh run running produce a trio (r288: 157 departures, 0
  trios)? **Stand-down band-wide (descriptive, the fix is already
  proven — this asks whether it HOLDS):** muster-hunger events per
  national seed vs r273's unfixed 251 on its one national seed;
  national days held per national seed (r273 unfixed: 45, lapsed d115);
  any national lost to a fruitless march (stand-downs fired / re-call
  cooldowns held / fruitless march days per seed). **Departname watch
  (bar 0):** the analyzer counts stranger descriptors in depart beats
  across the panel band (r288: 0/157). **LINK-COUNT WATCH (NEW —
  scalerank comparison):** total links formed per seed and max
  simultaneous links; does the linkraise policy break scalerank's
  one-link ceiling (exactly one link per village on competent
  verbatim)? A seed forming a SECOND link is reported per seed with
  day + road; the count is descriptive, not a gate. **Departfit
  watch (NEW):** departure totals vs r288 (157) — a sharp drop with
  no collapse cause is attributed to the departfit live change
  first, and judged in the run note.
  **Departteach is NOT watched:** the teach is a post-System no-op
  (see r283 prereg correction), so no teach count is printed on this
  driver. The re-arm and CELLGATE watches are NOT added: both
  mechanisms are env-gated off on this driver (see r279 prereg
  correction), so their panel counts would be 0 by construction.
- **Q3 — REGRESSION GUARDS (fail the run):** r134 spoken-raise (0
  not-offered-spoken, ≥1 properly answered), vetbar 0 disagreements,
  trap-line 0 defect sittings, betrayal-sibling 0 defects, nod-loop 0
  breaches, lived-days per-seed mean within ±25% of the control **123**
  (r233's 8-seed mean), lesser seat priced ≥4/8. March-flee watch:
  march fights fled at full HP counted; the wave-4 fight slide watch
  (231 → 168 → 101 → 62 → 82 → 85 → 52 → 47 → 99 → 76 → **109**
  across r246–r288): r288 stayed above the 60 line; **if this band is
  also <60 WITH no early collapses, the next run asks whether
  spawn/engagement changed on master**. Coalition-reach (9-blade shape)
  reported descriptively. DOWNEDTWICE watch (no recurrence in
  r273/r276/r279/r283/r288 — keep watching). GONE-BEARER watch (r272
  fix — a dead bearer's joint run urged as finishable in a scale
  transcript is a recurrence). TABLE-DRY watch (r268 fix — a dry table
  beat in a scale transcript is a recurrence).
- **Q4 — PEOPLE CHECK:** read 2–3 full transcripts from convo days
  90/110/130 in full, PLUS the nonverbal sittings AND all raise talks.
  Judge sense, not counts. Quote one specific transcript moment in the
  run note. Watch: closing-line duplication (count 6 so far — count
  up), tell-me-more echo, searcaster-volley narration, departbeat
  (now with TRUE NAMES — the departname fix's fourth scale-window
  read), warn_you heed (r277 latch reset: does a FRESH sitting's
  first heed warn again?). **Holdspeak watch (third read):** held-
  departure lines must speak the real reason AND vary by day band —
  a generic or frozen hold line is a recurrence to note.
  **Menu-priority watch:** a favor-cancel sitting must show the cancel
  first (the live r280 behavior). **Variety watch:** do sittings draw
  wider variety (fewer repeated lines across days)? **Calledname
  watch:** drift lines / journal entries must use the use-name when
  one exists. **Seatvoice watch (NEW):** capstone delivery lines on
  this band must read honest against the deed-gate snapshot
  (seatvoice-a live). **Mourning watch (NEW):** mourning sittings in
  the scale window must name the dead (succession r291 live).
  Carried items: orphaned invite LINES in raise talks (r288: 7 lines
  / 19 talks — the run's one open dialogue blank), 90% modal raise
  opener, NV 3-nod flat spot. NEW: debt-label anchor — a repay sitting
  labeled 'that debt' must anchor on the ledger favor (a closer
  declaring a broken favor settled is a recurrence of the r274 wild
  case).
- **Q5 — CENSUS + spotter d90 + W5-INSTANCE.** Carried: w4
  fights/kills, banked veterans (2+), w5 unlocked/faced/killed,
  tribute states, survival. The wave-5 door question: did any village
  FACE the door (not just fight roaming wave-5 beasts)? **Worngun-
  reseat descriptive:** village gun totals at panel end (r288: 1).
  **Contest-end telemetry watch:** no r155-duel-defect recurrence
  (contest_end emitted, ledger closes).
- **Q6 — DIALOGUE WATCH (carried):** the r250-recorded flat spots —
  the NV 3-nod cycle (My ×3; Somchai/Tariq walk-then-nod), the "come
  see what I found" payoff shrug (orphaned), orphaned invite lines in
  raise talks, the r239 "tell me more" echo, closing-line duplication
  count 6. A dialogue-content fix belongs to this run only if it is a
  blank this run finds.

## Policy (frozen)

CONTROL (single arm): `scalecourt-traderoad-r113-linkraise-sit` + muster
ON + march ON (r244–r251 control verbatim) + `MUSTER_HOLD=sitting` +
`STAGE_CAPSTONE=off` + ANSWERMAIL off. Sortie INERT. SIT false.
`COMPETENT_ROUTE_AROUND=1` for the march walk only, restored after.
**The r273 fruitless-march stand-down is IN the driver (7 fruitless
march days → stand down + 30-day re-call cooldown) — it is the r273
blank fix being measured band-wide, not a new lever.** No gate,
threshold, price, or bar changed — the march is policy, the competent
player driving existing game verbs.
DAYCAP=140, death-aware stop (+10d tail max). Seeds FRESH 106346–106353.
Pilot: seeds 106346–106348 first. Pilot gates: driver clean, no census
errors > 0, census rows present, reconciliation residual 0, teleOnly 0,
trustset rows by d60, national-gate rows present, vetbar rows by d60 —
else STOP and diagnose (INCOMPLETE, not a verdict). **Pilot gate
addition (r279, from the r276 deviation): the pilot's muster JSON must read
`musterHold: sitting` — if it reads `active`, the run was invoked
without the env var; STOP, fix the invocation, re-run the pilot.**
**Panel note (disclosed deviation from §9 pilot economy):** the full
8-seed panel runs even if the pilot shows nothing interesting. The
leg's blocker taxonomy needs 8 seeds, the standing-199 question is
live, the homebody-handoff party-size question needs 8 seeds, the
stand-down fix needs 8 seeds, and the panel costs ~20 min. The pilot's
interestingness gates nothing except the instrument gates above.
**Position-dependence (r278 finding):** the panel runs the 8 seeds in
ascending order in one process, same policy, same driver shape as
r288 (r279 order shape) so the panel stays comparable to r288; do not
reorder seeds or split the panel across configs mid-run.

## Fix scope (pre-registered — the build is not scope creep)

- Driver (`scripts/journey-scale-r294-20261128.js`, cloned from r288):
  seeds 106346–106353, corpus tags r294, EVIDIR 2026-11-28, single arm
  B only. No behavior change from the r288 control (stand-down carried).
- Analyzer (`scripts/analyze-journey-scale-r294-20261128.js`): cloned
  from r288; single-arm (arm B only); PLAYTEST panel verdict carried
  (Q1 rule above, with the r288-observed set). Q2/Q3/Q4/Q5 carried
  verbatim (paths r294) + the stand-down section (muster-hunger events,
  national days held, stand-downs fired, fruitless march days) + the
  departname watch (stranger descriptors in depart beats, bar 0;
  r288: 0/157) + the worngun-reseat descriptive (village gun totals,
  from the driver's end-of-seed gun census) + the LINK-COUNT section
  (total links formed per seed, max simultaneous links, second-link
  day + road when one forms).
  The re-arm / CELLGATE watches are NOT in the analyzer: both
  mechanisms are env-gated off on this driver (see r279 prereg
  correction), so the analyzer states the gate state rather than
  counting zeros.
- Proof test (`scripts/test-journey-scale-r294-analyzer-20261128.js`):
  cloned from r288's; panel cases carried (58/70/71 as written).
  **Run BEFORE the panel.** Proof result on this base, before the
  panel: **190/190** (178 carried + 12 new link-count cases 78–81).
- **One blank:** this run fills exactly one blank it finds (missing
  content / dead end / unfireable beat / senseless dialogue), with a
  proof test, or documents precisely why it cannot be fixed. No other
  `src/js` change. No lever, no gate change, no tuning.

## Metric review (carried)

- Q1's interesting-bar (≥3/8 national) is set against the r288
  control prior (2/8) and the r283 control prior (2/8): a single flip
  is noise; three is a movement.
- The lived-days control stays **123** (r233's 8-seed mean).
- The standing-199 stall metric is carried from r251: phantomDays5
  (vetbar shadow5 > readiness5 days) is the instrument's own record
  of the hold, read as stall days per seed — PLUS the per-day split
  adopted in r251 (stalled-while-ready = that day's own r5 ≥ 2). The
  stall finding rests on phantomDays5 ONLY, judged on the per-day
  split; the seed-level peak split is invalid as written and is kept
  in the analyzer only for continuity, labeled invalid.
- The vetbar duplicate-day quirk (r247: every seed records some days
  twice; stall total overcounts by ~1 day band-wide) is carried as a
  known instrument quirk; the metric is judged as written.
- Q2 is deliberately gate-free: the taxonomy is the finding.
- The wave-4 fight slide (231 → 168 → 101 → 62 → 82 → 85 → 52 → 47
  → 99 → 76 → 109) is the carried watch item: r288 stayed above the
  60 line. If r294 is also <60 WITH no early collapses, the next run
  asks whether spawn/engagement changed.
- Orphaned invitations are counted as invite LINES per raise talk
  (r288: 7 lines / 19 talks; r283: 5 / 19; r279: 1 / 15).
- **Stand-down measurement (carried):** the fix is proven on one seed
  (r273: hunger 251→52, national 45→70 days); r288 measured it
  band-wide (3 firings + 52 fruitless-cooldown days). This panel
  measures it band-wide descriptively again. A national seed losing
  national to a fruitless march on the FIXED driver would be a fix
  failure, not a QUIET data point — judge it in the run note, not by
  the Q1 bar.
- **Tribute-delivery stall (watch, from r273):** the stall
  starting on the tribute-delivery day (veterans leave, readiness
  drops below the bar) — watch whether tribute delivery
  systematically stalls readiness this band (fired r273 and r279;
  did NOT fire r283 or r288 — 0 deliveries both bands).
- **Departname watch:** the analyzer counts stranger descriptors in
  depart beats; the bar is 0 (the staged proof showed 21→0; r288
  held 0/157). A non-zero count is a regression of the fix, not a
  descriptive note.
- **Departteach watch (correction):** the teach is a post-System
  no-op (revealName guard), so no teach count is printed on this
  driver — the analyzer states the gate state. The fix's read is its
  own staged panel + pre-System legs.
- **Position-dependence (from r278):** panels stay comparable only
  with identical seed order/config. This run's seed order is the r288
  order shape (ascending band order, single process, same policy). Any
  mid-run re-run that changes seed position must be recorded as a new
  config, not folded into the panel.
- **Link-count watch (NEW):** scalerank-a measured exactly one link
  per village on competent verbatim WITHOUT linkraise. This run's
  policy HAS linkraise. The watch is descriptive: if this band also
  shows max 1 link per seed, the ceiling survives the linkraise
  policy and the second-link diagnostic (scalerank arm #1) owns the
  why; if a second link forms, the day + road + mechanism are
  reported per seed.
