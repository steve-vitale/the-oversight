# journey-scale r294 — RUN NOTE (lane A, leg 3 SCALE)

**Run id:** `playtest-20261128T0835Z`. Scheduled Sat 2026-11-28 01:45 CST
(07:45Z); coordinator started 08:35Z. Soft stop ~11:35Z.
**Rotation read 3 → leg 3 SCALE.** Rotation 3→0 written at closeout with
read-back (next run gets leg 0 landing).
**Base:** local master `9b7393772` at registration (09:37Z). The run started
on `aa3860792` (08:35Z); master moved during the cap wait (4 commits, ZERO
`src/js` changes — sim-cousinevade-b classifier + evidence and
journey-endgame r296 prereg/probe only).
**Seeds:** FRESH band 106346–106353 (probe 106354 reserved, not run —
time). Policy: r244–r251 control verbatim
(`scalecourt-traderoad-r113-linkraise-sit` + muster ON + march ON,
`MUSTER_HOLD=sitting`, `STAGE_CAPSTONE=off`, ANSWERMAIL off, Sortie
INERT). DAYCAP 140, death-aware stop.
**Scripts:** cloned from r288 (`scripts/journey-scale-r294-20261128.js`,
`scripts/analyze-journey-scale-r294-20261128.js`,
`scripts/test-journey-scale-r294-analyzer-20261128.js` — sed r288→r294,
seeds 106337–106344→106346–106353, EVIDIR 2026-11-24→2026-11-28; 0
leftover r288/old-seed refs; all `node --check` clean).
**Proof test BEFORE the panel: 190/190** (178 carried + 12 new link-count
cases 78–81). **Pilot exit 0** (seeds 106346–106348, ~5.5 min): all gates
pass — musterHold `sitting` on all 3, trustset rows 64/81/62, vetbar rows
105/140/140 with 0 disagreements, census booksClose true, 0 FATALs,
natgate rows present. Pilot seeds reproduce exactly in the panel.
**Full panel exit 0** (~13 min, 8 seeds ascending, one process).
**Analyzer exit 0.** Logs + corpus (NOT committed, per r292/r293
precedent) in goal `hidden_files/evidence/2026-11-28/journey-scale-r294-*`.

## Corrections before the panel (what changed vs the prereg plan)

- **Registration took EIGHT attempts (09:37:22Z).** Attempts 1–7 all failed
  `FAIL: worktree cap hit (16/16 active)`. Structural cause: 9 of the 16
  active slots were held by DEAD dirty trees with 2026-11-23T16:08Z
  heartbeats (journey-scale-attr, sim-inffight-ab, sim-redactor-a,
  sim-saycap-a, sim-secondlink-a, sim-siegedialog-a, sim-homebody-a,
  sim-dawnchoke-a, sim-departsafe-a; owners unknown or dead Nov-22 runs).
  The reaper never removes dirty trees, so they jam the cap until their
  owners release them. Attempt 6 had a retry-loop bug (pipeline exit code
  made a failed register print a false "REGISTERED"; loop corrected, rc
  captured properly after). Cap opened to 13/16 before attempt 8; checkout
  ran 09:29–09:37Z. Sibling `sim-onelink-a` (scalerank arm #1 second-link
  diagnostic) also failed on the cap — no tree at last check. **LOUD
  infrastructure finding: the cap is jammed by dead dirty trees; never
  bypass the cap or prune another run's tree — but the next loop needs a
  reaper/owner rule for trees dead a week with no heartbeat.**
- **/tmp was wiped mid-run (~09:40Z)**, destroying the first /tmp clones
  and drafts — re-cloned directly in the worktree. Lesson restated: never
  keep durable work in /tmp.
- **Band-freshness nuance:** two content greps hit the digit strings as
  *calorie values* only (`pantryFreshAfter: 106351`, `kcal: 106348`) — not
  seed uses. Band stands fresh. Collision record in the prereg.
- Reaper skipped at start (registry lock held by another reaper run,
  consecutive skips: 2). Heartbeat loop runs as a tracked background exec
  (9-min ticks) for the whole run; last verified 09:57:29Z, re-heartbeat
  every <15 min.

## Q1 — PLAYTEST VERDICT: QUIET

National **1/8** (106353, national d77, global voiced), table offered
(lesser seat priced) **8/8**, full seat **0/8**, wave-4 fights 67 / kills
26, wave-5 faced **2/8** (binding scholar-fight count), stall **2/8
seeds (50d)**, survival **5/8**. The interesting bar (≥3/8 national) is
not met; no new blocker class; no UNKNOWN. The wall stands as measured
and the finding is the blocker taxonomy.

**Q1 NATIONAL: GO** — the on-ramp is open (1/8).

**Blocker taxonomy:** COLLAPSE 3 (106346 d105, 106349 d140, 106351 d136),
FORMATION-LATE 2 (106347, 106348 — both LEAD 3rd link formed d124, age
17), SNAP 1 (106350 — 3 LEAD formed, 2 active at end), FORMATION-FEW 1
(106352 — LEAD 2/3 ever formed), NATIONAL 1 (106353). Per-seed closest
roads: 106347 LEAD 1/3 seasoned (4 active, needs 2 more); 106348 LEAD
2/3 (3 active, needs 1 more); 106350 LEAD 2/3 (2 active, needs 1 more);
106352 LEAD 0/3 (2 active, needs 3 more).

**The national seed, 106353, in plain words:** a village of 8 that
reached national on day 77 and went global — through trade, not war.
Three trade links seasoned, the trade charter delivered on day 78, seven
links formed in all (second link day 26). It killed **zero** wave-4
beasts and fought **zero** wave-5 — no veterans at all, no blooded days.
Four deaths in 141 days (one ambush, three to a stranger). The full seat
stayed shut: the deed gate needs wave bars this village never fought.
Diplomacy alone opens the national door; the full seat still wants blood.

**Q1 MUSTER: MOVED** — called 7, readyDays 34, fought 3, slain 3 titans;
refused 15 (down from r288's 54); committed 15, committedDeaths 7;
living-veteran peak 7; titan days 412. Held reasons: short-by-3 veterans
59d, scholar absent 152d, fruitless-cooldown 63d, stood-down 1d. The
muster still kills titans; the price is 7 committed Haven blades dead
against 3 titans slain.

**Q1 MARCH: MOVED** — 34 march days, 34 arrived, 9 onTile, fought-on-march
3, slain-on-march 3. Fruitless-standdowns 4 (106347, 106349, 106353 ×2)
+ 63 fruitless-cooldown days. **No national seed lost national to a
fruitless march** — the stand-down fix holds band-wide (r288: 3 + 52d).
106353 marched 14 days, stood down twice, stayed global.

**Wave-4:** 67 fights / 26 kills — above the 60 watch line (r288: 109/20;
slide 231→…→109→67; trigger does not fire). Kills up, fights down.
**Wave-5:** faced 2/8 by the binding scholar-fight count (106346: 4
scholar fights, 0 kills; 106349: 1 scholar fight vs nielsen at full HP,
no kill). **But the binding count misses the real wave-5 story — see
Metric review.** 106348's villagers fought wave-5 beasts 14 times in the
field and **killed three of them** (rerun d123, finale_crew d129,
network_note d129 — all lingerers worn down over many fights). The
wave-5 kill wall, as the binding metric reads it, is a
scholar-participation wall, not a damage wall.

**Stall (standing-199): 2/8 seeds, 50d** — 106348 phantom 10d (d131–140)
and 106352 phantom 40d (d101–140), **ALL stalled-while-not-ready on the
per-day split** (ready 0d / not-ready 50d). Both stalls start ON the
military-tribute delivery day (106348 d131, 106352 d101). **The
tribute-delivery stall watch fires again, twice this band** (fired r273
and r279; did not fire r283/r288 — 0 deliveries both bands). The shape
is the known design tension: delivery spends the veterans the readiness
bar counts, and the village cannot re-bank two living veterans before the
leg ends. Not a defect — a measured cost, and it bites on both delivery
seeds this band.

## Q2 — LINKCOUNT: THE HEADLINE — THE ONE-LINK CEILING DOES NOT SURVIVE LINKRAISE

**seedsWithSecondLink 8/8, formedTotal 35, maxSimultaneousMax 7.**
Every village formed 3–7 links; second link on day 25–82; activeEnd
equals formed on all 8 seeds (no links broke). 106353 formed 7 links
(second d26, trade). The scalerank ceiling — exactly one link per
village in 150 days on competent verbatim WITHOUT linkraise — is a
policy artifact, not a game wall. With the linkraise policy this band
runs, villages form many links and keep them. The binding constraint
has moved downstream: links form but season too slowly (FORMATION-LATE
×2, SNAP ×1, FORMATION-FEW ×1) or the village collapses first (×3).
The second-link diagnostic (sim-onelink-a, cap-blocked) still owns the
"why does verbatim stop at one" question; this run answers the
comparison: **linkraise breaks the ceiling.**

**WINPLAN: 122 departures on 7 seeds, trios=0, quads=0** — eleventh run
running. 498 party fights. 106353: 42 plan-seeds, **0 departures, 0
fights** — plans ignite and nobody walks out (the r288 106340 shape,
now on the national seed). Departures down vs r288's 157 — attributed
to departfit first (live this base: arm + load before launch), per the
prereg watch; no collapse-only explanation (5/8 survived, same collapse
count as r288). **Departname: GO** — 122 beats, 122 depart, 0
descriptors (fourth straight clean band).

**Daily-play mime: RECORDED (read-only).** 20 daily-play mimes, 0 proven
daily accepts by capture lower bound. Lane decision owed, not a gate:
teach the shared chooser to take betrayal:accept + nv:accept when
offered, or keep proving fixes only where the driver looks.

**Departfit watch:** departures 122 vs r288's 157 (−22%). Attributed to
departfit (the live fitness check before launch) first — fewer unfit
departures is the lever working as designed, not a defect. Trios still
0/11 runs.

## Q3 — GUARDS: ALL GO/HOLD

- **VETBAR: GO** — 0 disagreements band-wide.
- **Lived-days: HOLD** — mean 135.8 (total 1086) vs control 123 (+10.4%,
  inside ±25%).
- **Lesser seat priced: HOLD** — 8/8.
- **SPOKEN-RAISE: GO** — 23 talks: 11 properly-answered, 1 counter, 0
  not-offered-spoken, 11 not-offered-unspoken (correct hold).
- **TRAP-LINE: HOLD** — 3 answered sittings, 0 defects; 23 mimes in
  capture.
- **BETRAYAL-SIBLING: HOLD** — 3 turn-0 offers, 0 defects, invite label
  present in the opening on all 3.
- **NOD-LOOP: HOLD** — 0 sittings with a ≥4 identical nv: react streak;
  worst 3× nod (the flat spot persists — see Q4).
- **March-flee:** 0 march fights fled at full HP (fought-on-march 3,
  slain 3, fled 0).
- **Subcap guard (control, lever OFF):** raises seen 227, answered 12,
  linked 11, skippedSubCap 199, fired seeds 1/8.
- **Answermail: 0 everywhere** (OFF, as preregistered). **Sortie: 0**
  (INERT, as preregistered).

## Q4 — PEOPLE CHECK (delegate read all 22 transcripts + all 23 raise talks in full)

**Orphaned invite lines: 7/23 — HOLD, same shape as r288's 7/19.** In 7
raise talks an invitation is spoken and never taken up: the player
answers the link proposal instead and no walk happens (e.g.
`raisetalk-106347-1.txt`, Yuki d12: *"Walk with me? I want another pair
of eyes on something."* — then "All right. Let's ask them." and the
walk never happens; same in 106347-3, 106347-4, 106348-2, 106350-1,
106353-5, plus George 106350-3 in a not-offered talk). By contrast, in
the day 90/120 transcripts every invite line IS taken up via
betrayal:accept and leads to a real walk. **Strict definition (invite
with no raise and no favor at all): 0 — every invite attaches to
something.** See "Fixes / the one blank" for why this is not an engine
defect.

**Closing-line duplication: 0 this band; running total stays 6.** Zero
exact-duplicate THEM lines within any single file (script-checked across
all 45 files). Near-miss: "I'll be around" twice in one talk (106347-2,
106350-4). Cross-conversation reuse is heavy: ~8 distinct closing lines
across 22 transcripts (NV wave-off 4×, NV final-nod 3×, "Later." 3×).

**Tell-me-more echo: GO.** Erin's day-90 sitting (106348) takes five
prompts and yields five new lines each time, no repeat.

**Departbeat true names: GO.** The walk lines all use true names (Jimena
106349; Giulia and Oliver 106353 — *"I want to see what's out there
too. Lead on."*). Tribute walk-outs name the departing pair ("Rojina
and Henrique walk out of Haven", "Stan and Ingrid walk out"). Caveat:
the 122 WINPLAN departures themselves have no spoken beat lines — they
are counted, not voiced; only 3 walk lines exist band-wide.

**warn_you heed: NOT OBSERVED.** "warn" appears in zero transcripts /
raise talks; "warn_you" zero times in the whole evidence dir. No
sitting-heed line was captured this band, so the fresh-sitting first-heed
question cannot be judged.

**Holdspeak band variation: GO.** Held-speech content varies across all
8 seeds: George's three distinct deflections, Omar's three distinct
Arabic utterances, Giulia's four distinct Italian utterances, Dmitri's
silent mime. Not one canned line.

**Menu-priority (favor-cancel): NOT OBSERVED.** "Cancel" appears zero
times in all captures. No favor-cancel flow was captured this band.

**Variety: HOLD.** The best voices are genuinely distinct — Erin the
aphorist, Anna ("I count meals, not days. Three meals since the rain.
Two since the alarm."), Daniyar ("I've been writing letters I'll never
send. I'm ashamed and I can't stop."), Emma the dreamer, Jan the
secret-keeper, Elena the star-namer. But the machinery repeats hard: the
raise-accept skeleton is identical across all 12 accepted talks (only the
village name swaps), NV rhythm identical 8/8, "Don't tell the others.
Everyone needs one place." verbatim 4×, the Calorie Run gossip template
3× in one sitting, fire chatter verbatim across seeds.

**Calledname: GO.** No `gen_` id leaks into any dialogue line
(grep-checked; ids appear only in file headers).

**Seatvoice delivery honesty: GO.** All four capstone deliveries have
honest spoken lines, each ending "The deed is done — the seat still
waits on the deeds.":
- 106347 feast_embassy: "◈ THE EMBASSY — the table is set, the bundle
  is served, and the galaxy ate from it."
- 106348 military_tribute: "◈ THE TRIBUTE — Rojina and Henrique walk
  out of Haven in the table's service, two fighters the galaxy asked for
  by name. The village is smaller tonight."
- 106352 military_tribute: "◈ THE TRIBUTE — Stan and Ingrid walk out
  of Haven in the table's service…"
- 106353 trade_charter: "◈ THE CHARTER — the seal is set. Haven trades
  as a nation now, and the table has the charter on its ring."
"The seat is open" fires **nowhere** — 0 occurrences across all 421
evidence files — correctly, since no seed met the deed gate for the full
seat. The Steve-call sub-question (deed-half-only gating) does not bite
this band: no seed met the deed gate at all.

**Mourning sittings naming the dead: GO.** Funeral feasts name the dead
specifically on all 8 seeds (Avery, Aaliyah, Ronaldo, Ursula, Yamato,
Saul, Blanca, Lamar, Addison, Ping, Jimena, Sofia, Min-hyuk, Ingrid,
Scarlett, Maya). Best detail: Yamato's funeral feast with an empty
pantry — "the pantry holds nothing to feed a shaken fire — Emberhold,
Thornfield go unmended. The village mourns together anyway; the links
stay shaken. (Trust -8 stands.)" — grief with an honest consequence
attached. The r291 mourning-above-naming change reads live.

**Debt-label anchor: NOT OBSERVED.** "that debt" appears zero times.
The only debt mention is the System's repeated bargain line, "What's a
little debt between friends?" (15+ occurrences, identical verbatim
across seeds) — a standing offer, not a ledger-favor anchor.

**NV 3-nod flat spot: HOLD, persists 8/8.** Every NV sitting is exactly
3 nod exchanges then wind-down (3 YOU-nods / 3 THEM-nods in the body).
The rhythm never varies; only the closing line and the one gesture
(cache spot / ridge / hollow / think-place) change.

**GONE-BEARER / TABLE-DRY: NOT OBSERVED, verified.** Zero hits across
all captures. The pellet pass IS voiced and working on 106348: "The
little star inside Addison goes quiet — and wakes up inside Ping.
Addison never got hungry while the village did, so the pellet moved to
hungrier hands."

**Best moment of the band:** Pascaline, seed 106347 day 90 NV — the
French-only villager notices the scholar is listening through the
translation in his head and calls it out:
> THEM: «Oui, je ressens la même chose.» → "Yes, I feel the same way."
> They nod back, a little quicker this time. They notice your eyes
> unfocus — listening to something behind their words. "Talk to ME,"
> they sign, irritated, "not through it."
A villager perceiving the player perceiving her — the game's thesis, in
one irritated gesture. Runner-up: Erin's "Peace isn't the absence of
fighting. It's the presence of dinner." (106348 day 90).

## Q5 — CENSUS, IN PLAIN WORDS

Five of eight villages survived to day 140; three collapsed (106346 day
105, 106349 day 140, 106351 day 136). End populations: 1, 8, 8, 1, 3, 1,
8, 8 — **38 people living** at the end of the leg, with 85 deaths
recorded in the window. The wild still dominates the death book (10, 1, 3, 8,
10, 8, 5, 0 across seeds — roughly half of all deaths); monsters,
ambushes, contests and strangers take the rest; **zero starvation
deaths** this band. Every village reached stage 3; every village was
offered the lesser seat (days 32–75). Capstones delivered: feast_embassy
106347 d43, military_tribute 106348 d131 and 106352 d101, trade_charter
106353 d78. Tribute: DELIVERED 2/8, READY-UNPAYABLE 2/8 (106346, 106351
— veterans-short ×8 attempts each), NEVER-READY 4/8. Wave-4 kills by
seed: 2, 3, 8, 3, 2, 5, 3, 0 (26 total). **Guns: 3 this band** (up from
r288's 1 — scholar-pack 1, corpse 1, scholar-equipped 1). **Spotter:
exactly 1 per village at d90 and at end on all 8 seeds** (same as r288
— one person per village ever learns to spot; the skill spreads no
further). Books close on all 8 seeds (0 unattributed deaths).

## Reachable / fun / winnable

- **Reachable:** the national door is open — 1/8 reached it, 8/8 were
  offered the lesser seat, and the trade road carried a village there
  with zero wave-4 kills. The table approach is reachable; the full
  seat is not yet (0/8 again this band).
- **Fun:** the villages that survived tell a story — 106353's
  bloodless climb to global, 106348's villagers grinding three wave-5
  beasts down in the field over weeks, 106349's 27 departures. The
  flat spots persist in conversation (3× nod, see Q4) but the sitting
  lines themselves read human (see Q4 moment).
- **Winnable:** not yet, on this leg. National 1/8, full seat 0/8, and
  the two villages that paid the military tribute both stalled their
  readiness for the rest of the leg. The chain's binding link this band
  is seasoning speed + collapse, not link formation anymore.

## Fixes / the one blank — NO src/js CHANGE; DOCUMENTED WHY

The people check's one candidate was the dangling invite in
raise-answer talks (7/23). It dissolves on inspection — it is **not an
engine defect**:

1. In a raise-answer talk both asks are spoken (the raise line at open
   plus the invite beat as its own THEM line) and **both choices are
   offered**. `conversation.js` `convoMenuPage`'s ASK UNION (R134)
   preserves `betrayal:accept`/`decline` alongside `link:accept`/`decline`
   whenever both `c.inviteSpoken` and `c.linkRaiseSpoken` are set
   (`convo-beats.js:172` sets `inviteSpoken` on the 'invitation' tag;
   the opener-carried skip still records the link beat). A human player
   CAN take the walk instead of the raise.
2. The bot's chooser (`competent-linkdrive-b.js`
   `answerRaiseInConversation`) picks `link:accept` first **by design**
   — its job is answering raises. The 7/23 count measures the driver's
   priority, not the game's defect. Strict-definition orphaned invites
   (no raise, no favor): **0/23**.
3. The pending invite survives the sitting and is re-spoken next sitting
   (r8 pattern) — nothing is lost; the walk is deferred, not destroyed.
4. Suppressing the beat (the delegate's proposed fix) would **hide a
   real, answerable choice from a human player** — the wrong fix.

Verifying (3) turned up a stale test expectation, not a game defect:
running the r132 proof test (`scripts/test-journey-scale-r132-raise-answer-20261111.js`)
on this base gives **29 passed, 2 failed** — §7 "per-sitting scope".
A scratch probe (deleted after use) showed sitting 2's transcript DOES
contain the raise line — the opener re-spoke the pending raise — so
`linkRaiseSpoken=true` and `link:accept` offered in sitting 2 are
**legitimate**: the ask was heard again, at open, by the documented
design ("re-spoken next sitting", r132 fix text). The §7 expectation
was written as if the raise is never re-spoken at open. The r132 test
is NOT in the green list, so this is not a gate failure. Fixing the §7
expectation is test hygiene, not a game blank, and editing a proof test
to match behavior is "loosening an assertion" territory — documented
here for the next run / the test's owner, not changed under time
pressure in a playtest run.

The other flat spots (NV 3-nod rhythm 8/8, ~8-line closing pool,
identical raise-accept skeleton) are content/variety work bigger than
one blank. The tribute-delivery stall is a design tension for a lever
round. **So this run lands with no `src/js` change and no new proof
test — the blank is documented, not filled.** The carried "orphaned
invite lines" blank (r283/r288) is re-read on this band as a
driver-chooser artifact, not a conversation-engine defect.

## Metric review

- **The binding wave-5 metric undercounts villager kills (NEW).**
  `fightsByWave['5']` counts scholar fights only. On 106348, villagers
  killed THREE wave-5 beasts in field fights (rerun d123 at 140/1200 HP
  after a 10-round fight; finale_crew d129 at 242/700; network_note d129
  at 1/1000 HP — the finisher on a lingerer worn down over 14 fights,
  750→608→272→193→1). Verified in the raw w5inst JSON
  (`journey-scale-r294-b-w5inst-106348.json`, 191 fights, 77 vKill
  outcomes across waves; the three wave-5 kills are field/vKill). The
  binding "wave-5 faced 2/8" and "killed 0/8" read as a kill wall; the
  truth is villagers DO kill wave-5 beasts in the field once they are
  worn down. Proposal for the NEXT run: a field-kill count for wave-5
  (w5 field kills /8) alongside the scholar-fight binding count. The
  Q1 verdict is unchanged (national 1/8 < 3/8) — this is a measurement
  correction, not a re-score.
- **Tribute-delivery stall:** fired on both delivery seeds this band
  (2/2), after two quiet bands. The stall is the designed cost of paying
  veterans away; the question for a lever round is whether the cost
  should stall readiness for the REST of the leg (40 days on 106352).
- **Departfit attribution:** departures −22% vs r288 with the same
  collapse count; attributed to departfit first per prereg. If the next
  band's departures stay ~120 with trios still 0, the trio question
  moves from "do parties leave" to "do parties ever grow past two".
- **Stall split:** the per-day split is authoritative (all 50d
  stalled-while-not-ready); the seed-level peak split is invalid as
  written (labeled so in the analyzer) and kept only for continuity.
- **Vetbar duplicate-day quirk (r247):** carried — stall total may
  overcount by ~1 day band-wide; judged as written.
- **Q1 interesting-bar (≥3/8 national):** stands — 1/8 is noise-level
  movement vs r288's 2/8, not a trend.
- Orphaned invitations counted as invite LINES per raise talk (r288:
  7 lines / 19 talks) — this band's count in Q4.

## Gate

[PLACEHOLDER — `node scripts/check.js --quick` result, after the build
commit.]

## Closeout record

**Telemetry check** (`node scripts/telemetry-check.js --baseline
.../telemetry-baselines/scale.json --current '.../2026-11-28/journey-scale-r294-b-trust-*.json'
--metrics fightsTotal,fightsByWave.4,maxGameDay`): 2 LOUD lines, both
explained, baseline NOT rolled.
- `fightsByWave.4 swung -62%: baseline 178 -> current 67` — the baseline
  predates the wave-4 fight slide (231→…→109→67 across r246–r294); 67
  sits inside the recent 47–109 range and above the 60 watch line, so
  no spawn/engagement question triggers. Stale baseline, not a
  deviation in the game.
- `maxGameDay swung 132%: baseline 468 -> current 1086` — the expected
  r251-regime artifact (the check sums lived-days; total 1086, mean
  135.8/seed). Known, carried, not rolled.

[PLACEHOLDER — merge, release, rotation, lock.]
