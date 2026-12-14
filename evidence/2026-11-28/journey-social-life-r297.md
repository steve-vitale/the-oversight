# Journey — social life r297 (Lane B, leg 5)

Run ID `playtest-loop-2-20261128T1304Z` — ADOPTION closeout of the dead
r297 run (`playtest-loop-2-20261128T0955Z`, leg 5). Rotation-b read 5 at
run start (social life); this run plays 5 and writes 6 at closeout.
Base at r297 run start: master `9b7393772`. Rebased onto master
`9d0eff29c` at adoption (see Adoption below). Prior Lane B social runs:
r256, r260, r261, r265, r266, r268, r277, r283 (NO-GO: TRAIL max
recurrence 5 > 4, M12-native max 2 / 1 sitting 2+; F6 dry 0, F5W 1,
M4 9, OUTING 38 kept 15 — all GO).

## Adoption / stale-lock recovery

- Lock `playtest-loop-2.lock` held `playtest2-20261128T1157Z` (created
  11:57:30Z) from the dead 1157Z adoption attempt, which timed out at
  ~12:55Z (VM restart in the mix; ~42m uptime at 11:56Z). Liveness
  check (AGENTS.md stale-lock lesson): the lock's run has NO
  registered tree and NO heartbeat; the `journey2-5` tree's heartbeat
  was 12:27:24Z — 33+ min stale at check (~13:00Z); no live
  coordinator process (ps: only fleshout loops + a foreign reaper);
  no live agent owned by oversight-playtest-loop-2; last file write
  12:45Z (panel JSON, 15+ min quiet). The 1157Z run is DEAD. Lock
  deleted in the same call that verified its run_id; new lock
  `playtest2-20261128T1304Z` written 13:04:18Z.
- Registry lock jam at adoption start: the foreign reaper (pid 73964,
  another loop's `worktree-reap.sh` from 12:59Z) held the flock ~13
  min; heartbeat attempts at 13:04 and ~13:10 failed with "registry
  lock held > 120s". Reaper exited by 13:12Z; heartbeat landed
  13:13:05Z and the r297 hbloop script restarted (setsid, pid 83084,
  9-min cycle, hb 2 landed 13:22:05Z).
- Recovered state, verified independently (not taken from the dead
  run's word): worktree `~/workspace/worktrees/journey2-5`, branch
  `journey2-5` at `9b7393772`, 5 files modified (+106/−23) and 11
  untracked files (4 panel JSONs, prereg, driver, analyzer, 3 proof
  tests) — exactly the r297 prereg's file list. Diff reviewed line by
  line against the prereg: Arms A/B/C as specified, no extra changes.
- Still owed at adoption (per the main-session recovery note): living-
  garden standalone confirmation, measurement-proof attribution base
  test (stash/pop verify), people check reading full transcripts,
  run note, telemetry check vs r283 baseline, safe-commit, rebase,
  merge, rotation write, lock deletion, memory append. No commit, no
  merge, no lock deletion had occurred. Main tree clean throughout.

## Pre-registration (see journey-social-life-r297-prereg.md)

Leg question (carried from r238 + r283): does social life hold up
across a full run — invitations sometimes taken, bonds proposed/
answered by character, moots firing, conversations reading as people,
wants surviving across sittings without drying — and do the r283
NO-GO items get FIXED: TRAIL max recurrence (5) and M12-native
(1 sitting with 2 "three times now" serves)?

Seeds **45869–45872**, DAYCAP 140, same M1–M12, B5 split, B6 rows,
F5 counter, F6 dry hold, outing-chain tallies as r283. Determinism:
seed 45869 re-run to `~/workspace/r297-determinism`, JSONs compared
before judging (see Determinism).

## Verdict: NO-GO (5 of 6 binding bars GO)

| Metric | Bar | Result | Verdict |
|---|---|---|---|
| OUTING attempts | ≥ 4 | **51** (kept 5, 2,380 kcal) | GO |
| TRAIL distinct / max recurrence | ≥ 6 / ≤ 4 | **16 / 2** | GO |
| F6 dry | 0 | **0** | GO |
| F5W total | ≥ 1 | **0** | NO-GO |
| M4-SPLIT conversational | ≤ 12 | **8** (r283: 9) | GO |
| M12-NATIVE | max ≤ 1, 0 sittings 2+, exits ≥ 1 | **max 1, 0 sittings 2+, 72 exits** | GO |

The two r283 NO-GOs are both FIXED in the wild — TRAIL max
recurrence 5 → 2, M12-native max 2 / 1 sitting 2+ → max 1 / 0
sittings 2+ — and F6 holds at 0, M4 conversational 9 → 8. The one
miss is F5W: no settled favor served this panel (r283 had exactly
1), and the funnel still says 0 settled at last sight in 9,270
dawns. The F5W bar (≥1) is a one-serving coin flip on a mechanism
whose funnel shows the serving never gets the chance — the
seed-lifetime design question from the r283 metric review stands,
unchanged.

## Panel

- 45869: d96 village-lost (scattered, 1 alive), 86 full convs, 73
  natural ends, 13 feasts, 1 moot.
- 45870: d111 village-lost (scattered, 1 alive), 82 full convs, 70
  natural ends, 15 feasts, 4 moots.
- 45871: d118 village-lost (scattered, 1 alive), 94 full convs, 81
  natural ends, 16 feasts, 0 moots.
- 45872: d117 village-lost (scattered, 4 alive), 111 full convs, 91
  natural ends, 16 feasts, 0 moots.
- Panel: 373 conversations, 359 transcripts, 72 near-dup flags (64
  instructional, 8 conversational), 399 want-resolutions, 16
  funerals (12 full), 84 bond proposals (28 accepted), 13 plots
  (11 sprung, 8 escaped / 2 hurt / 1 killed).

## Arm A — verdict in the wild: trail persistence works

TRAIL presses 27, distinct 16 (bar ≥ 6), max recurrence per seed 2
(bar ≤ 4) — GO. Per seed: 45869 9 presses / 7 distinct / max 2;
45870 3 / 3 / 1; 45871 9 / 7 / 2; 45872 6 / 6 / 1. The two r283
offenders ("Two pairs of eyes…" and "The pantry is counting on
us…") still lead the counts at 2× each — they are pool[0] and
pool[2] of the fallback pool, served first on fresh favors — but
the per-outing restart is gone: 2× across a whole seed, not 5×.
The pool now walks continuously across outings of the same favor
and the 8-line pools hold: first 8 talks of a favor are all
distinct (proof 14/14). Proof test
`test-journey-social-life-r297-trail-persist-20261128.js` 14/14
(RED on base: first-8-distinct + max-recurrence discriminators
fail, 12/14).

## Arm B — verdict in the wild: per-line reframe works

M12-native threeTimes total 9, maxPerSitting 1, sittings2plus 0,
exits 72 — GO. The M12-SPLIT (new in this run) lists all 9
sittings: each holds exactly ONE "three times now" line, each a
single distinct line — the r283 cross-path recount shape (a forage
press inheriting the requirements count, n3=2) is gone. The 9:
45869 miguel_santos (forage-action "nothing left" line),
elijah_scott (wound-care requirements); 45871 meera_reddy ×2
(0-kcal requirements; forage-action), ingrid_vik (water-haul
meeting); 45872 olivia_bennett ×3 + dmitri_sokolov (water-haul
meeting / 0-of-2L lines). Same-line sequences still climb the
ladder exactly as designed (proof control: 5 presses serve 5
lines). Proof test
`test-journey-social-life-r297-reframe-perline-20261128.js` 17/17
(RED on base: the per-line discriminators fail, 14/17).
M12 door-req flags 49 of 72 (13.65% of 359 conversations; r189
anchor 86/143). Worst sitting: 45872 olivia_bennett D-talk-request,
10 turns, 8 door serves, 26 total — a favor-requirements sitting,
not a reframe defect.

## Arm C — verdict in the wild: heed deepen is fixed

F6 dry 0 panel-wide (bar 0, GO). warn_you engaged 29 times and
committed 14 times in the wild (B6) with zero dry servings — the
deepen branch (heeds ≥ 4) never dried. Proof test
`test-journey-social-life-r297-heed-deepen-20261128.js` 22/22
(RED on base: 4th heed dries, 20/22). The r283 metric review's
next suspect after deepen — the `dlg:stay` deepen or the
favor-action empty-press escalation — did not fire this panel.

## F5W — NO-GO, the funnel still says why

F5W total 0 (V1=0 V2=0 V3=0 on all four seeds; binding bar ≥ 1).
Legacy F5 total 0 by design. The F5-REASK funnel: scanned 9,270
dawns, askFavorSeeds 3,527 (138 distinct), settled-at-last-sight
0, attempted 0, reasks 0. No settled favor ever survived to a
position where the re-ask could fire — same as r268/r277/r283.
The r283 serve (exactly 1, seed 45854 V2) came through the ordinary
favor flow, not the re-ask path, and this panel drew 0 the same
way. The seed-lifetime design (a favor seed surviving sittings
until the favor settles, or a settlement-triggered re-ask) is still
owed; this panel is its evidence, unchanged. Per the prereg, the
bar stays ≥ 1 — not lowered.

## M4 — GO (see Arm A)

M4-SPLIT conversational 8 (bar ≤ 12), instructional 64. The 8
conversational flags are honest near-dups, not pool cycling: 2
same-opening forage "nothing left" pairs (the picked-clean patch
line vs its "ask me something else" variant), 2 "Every person I
help/patch up is a vote for the world…" pairs, 2 grief hum-lines
about Eita, 1 "All right. Thank you for telling/asking me" pair,
1 "Huh. Let me think about that" pair. No teach-frame pair
appears. The instructional 64 are dominated by the Haven-door
helper family, as in r283.

## OUTING — GO on attempts, conversion watch still red

Attempts 51 (bar ≥ 4), kept 5, delivered 2,380 kcal, conversion
9.8% (watch ≥ 25%). Blockers: forage 33, positioning 8, depart 0,
deliver-readiness 1; delivered-promise-kept 5, delivered-promise-
NOT-kept 3, `unexpected-action:?` 1 (recurs: r283 had 2, r277 had
1 — the dawn arm meeting a villager state with no action). The
conversion watch has now missed on r268/r277/r283/r297; the
blockers are forage-heavy this panel (33 vs r283's 6) — the next
question stays the forage blocker, not the commit step.

## Village assessment (plain words)

Four villages, seven people left between them. Seed 45869 lived to
day 96 with Ayse the vintner alone — the mantle passed eight times
(Frieda → Miguel → Jesse → Jacob → Eita → Nikos → Ming → Caleb →
Ayse). Noah led a grievance plot against Nikos four times over
(d6–d19, all four sprung as ambushes, all four acquitted); Caleb,
Jacob and Amina proposed links and bonds steadily through the
churn. Seed 45870 lasted 111 days ending with Gadiel the
programmer alone — twelve scholars in all (Brendan → Olivia →
Mervat → Ella → Cole → Santino → Omar → Nathan → Aisha → Dale →
Gadiel); Hazel plotted twice against Tanisha after an ambush on
day 11. Seed 45871 went 118 days, James the carpenter last —
Elijah → Meera → Imani → Luis → Olivia → Diana → Happy → Ingrid →
James; Olivia proposed ten bonds, the most social villager on the
panel. Seed 45872 held out to day 117 with four still alive (Nina
the mechanic among them) — Gilberto → Elif → Esteban → Milo →
Liam → Tebogo → Dmitri → Olivia → Nina; Elif plotted twice against
Gilberto. Every village scattered rather than dying out: hungry
days only 3–5 per village at the end, one to four people left
standing. The pattern is the same as every social run: the village
talks, bonds, grieves and feasts while the wild steadily takes
people, and the ones left at the end are whoever the mantle
happened to land on. Moots fired on two seeds (1 + 4); the other
two held none in 118 and 117 days.

## People check (sense-testing)

Q5 reader agent read all 373 transcripts end to end (7,998 lines),
plus scripted counts. Read-only; no files touched.

**Fix-test verdicts.** (1) Trail-talk persistence: the analyzer
says GO (TRAIL 16 distinct / max 2) and the talkLine pool walks
correctly. The reader's "opener repeats across outings" is a
different mechanism, not Arm A: "Keep together. We still have the
outing to finish." is the outing opener (`forageFavorOpening`,
favor-forage.js:144), served once per outing start — repeating it
at each outing is the greeting doing its job, though verbatim every
outing is flat. Same for Olivia's cistern ask repeated 4× unchanged
(d46/d57/d66/d69): that is the favor-request text, not a talk line —
favor asks carry no memory of prior asks. Both are real variety
gaps, neither is an Arm A failure. (2) Per-line reframe: M12 GO and
the M12-SPLIT proves no cross-line inheritance — BUT the reader
found a real dilution, verified in code (see below). (3) Heed
deepen: no blocked-line symptom in 373 transcripts.

**1. Orphaned invite lines — 0 orphaned at issue; 10 of 13
invite-days never followed through.** 44 servings of "Meet at
Haven at dawn on day N" across 13 distinct invite-days; every one
issued in a sitting where the favor is live, inviteDay =
sittingDay+1, none in the past, none for a resolved favor. Only 3
of 13 invite-days ever saw an outing on the invited day (miguel
d3, Happy/gen_75oqnu3 d31, ingrid d54). Missed promises are
sometimes tracked — *"We missed the promise. We still need to get
home and unload what we have."* (Olivia, 45872, d81); *"The pantry
run — still open. The promise died, not the need."* (Nikos, 45869,
d30) — but most go unacknowledged (Nina invited for d50, re-asked
d66 for d67, no outing either time, no memory of the first miss).
Mitigation: the honest can't-promise branch is used (Nia, 45872:
*"A dawn meet's not something I can promise while I'm out…"*).

**2. "Three times now" — 9 sittings, 9 hits, one per sitting.**
All 9 ladders are clean single-line sequences (raw → "As I said"
→ "Like I said" → "Still the same thing" → "three times now"),
each rung once. Systematic off-by-one (minor, pre-existing r21/r35
ladder design, not introduced here): the label is served on the
5th hearing in clean sittings, so it always understates the count
by ~1. Two of the 9 are the patch line whose raw serving was an
outing press-result, not a conversation line (miguel 45869,
meera 45871) — defensible only if the player saw that press
result. **Bigger finding — Haven-door variant cycling (Arm B
dilution, VERIFIED in code).** The Haven-door requirement has 4
variant phrasings (`convo-wants.js:2209-2218`, all reasonKey
`favorpartner`, served via `convoFavorPartnerBlockLineCycle`).
The per-raw-line counter fragments the rung across variants:
Elijah 45869 d66 serves 4 variants raw, then "As I said" ×4 (one
per variant); d68–d69 repeat the pattern and never get past
"Like I said" after 7+ presses; same shape for meera 45871,
liam_davis 45872, olivia_bennett 45871/45872. The NPC's impatience
resets each sitting (r262 design) while the words claim
continuity. The correct key is per-`reasonKey`, not per-raw-line:
variants of one requirement share a rung, different requirements
do not inherit — that fixes both the r283 defect AND this
dilution. It is the next run's fix (named here, not built here:
changing the key mid-run after judging would invalidate the
judged panel). Arm B as landed fixes the r283 lie for
single-line requirements; it dilutes escalation 4× for
multi-variant ones, and the door-block family is the most common
blocked requirement (M12 door-req 49/72).

**3. Wait-variety — PASS.** 721 wait-type presses; 187
sitting+wait combos with ≥2 presses; 0 cases of the same NPC
reply repeating within a sitting after the same wait line.
Running-dry lines (*"That's... pretty much all of it, honestly."*)
are honest, not looping.

**4. Dry lines.** Exact "Sorry, lost my train of thought": 0.
Closest thing, 10× identical, always the reply to "Can I ask you
something else?" right after a "We're going in circles" line:
*"Never mind. You had something to say?"* — a content-free
redirect, the driest repeated serving in the corpus. Related
stock deflects recur after subject-change requests (*"It's
nothing, really. What were you saying?"*, *"Forget I said
anything. What did you want?"*). Not dry: the favor-resolved
*"Never mind the food/sickness/wound … we got it handled. Thanks
anyway."* (16×) is legitimate.

**5. Fabricated history / filler loops / static menus.**
Fabricated history: none ("remember when" 0, "we used to" 0, etc.).
Filler loops: none beyond the reframe ladder by design. Static
menus: mostly not — identical choice sets repeat 3–5× within
sittings but NPC replies vary. Two genuine static-stock lines:
*"You asked me that before. It's a different question now."*
(Nina 45872, Olivia 45872, verbatim to "What's new with you?");
repeated identical refusals (Elif *"I don't do parties…"* ×2;
Zoltan *"You want me to follow you into the dark? Earn that
first."* ×2). Contrast Jesse/Olivia/Nina, who escalate (*"I
can't. Not today."* ×2 → *"…Fine. This had better be worth it."*).

**Other defects found while reading.** Tautological recaps, 4
cases ("We started on X, then got onto X", X==Y: Nikos 45869,
Ingrid 45871, Elijah 45869, Olivia 45872). Resume-stub sittings,
12 of 373 (turns==1): NPC opens *"We never finished talking about
X — we got cut off"* and the sitting ends immediately with no
engagement. Placeholder leak — Aisha 45870 d60: *"…somewhere is a
direction, not a plan"* (lowercase "somewhere" where the other
three servings name a city). Garbled teach line — Ming 45869 d66
(Network Note text cuts off mid-quote). Spliced line — Happy
45871 d87 (*"I greet everyone by name each morning when it gets
loud in my head…"*). Template reuse (noted, not a fail):
"I'm not from Denver" confession frame ×4 with different cities;
first-memory and buried-cache templates shared across NPCs with
identical words.

**6. Two full transcripts, read end-to-end.**
(a) Grief/belonging — 45871, olivia_bennett, d51, 12 turns: the
grief opening is real, the party-naming choice is consequential
(System broadcast, Codex entry, *"It has a name, which means it
can be lost"*), roles follow with mechanical weight. Blemishes:
the "Never mind. You had something to say?" dry redirect
mid-transcript, and the roles setup dangles (forcedClose, no role
ever picked). Sense verdict: strong — the best belonging moment
in the panel. (b) Deflect/negotiation — 45871, james_okonkwo,
d108, 9 turns, naturalEnd: the doubt-press chain escalates
honestly (careful → choosing words → rattled → *"I've said what
I've said"*), the confrontation produces a genuine confession
with a real motive, and the re-press gets a refusal that
*remembers* (*"I confessed that already. I'm not confessing it
twice for dramatic effect."*). Sense verdict: excellent — the
best negotiation in the panel.

**7. Plain-words village assessment (reader).** All four villages
died; three dwindled to a single survivor (Ayse d96, Gadiel
d111, James d118), the fourth held four to d117 (Nina, Nia trust
90, Caitlin 82, Intan 58). Mantle passed 8–10 times per village.
Deaths from everywhere: monsters, the wild, strangers, contests
and the arena, wounds, starvation (Elijah d9), thirst (Henry
d43), lockjaw (Gilberto d27), betrayal (Nikos d91), the Gavel
(Liam d60). Pantry 0 kcal at the end in the three single-survivor
villages. And yet the social fabric kept functioning: feasts
13–16 per village, bonds at end 68–104, grief by name, debts
tracked and sometimes paid, a party named in 45871. No-shared-
language conversations work (Omar/Arabic-only, Diana/Twi-only,
Weidong/Mandarin-only) through gestures and one-word English.
The ambush/murder investigation chain with moot votes gives the
dying villages something to argue about besides the dying.

**Overall sense-testing verdict: the social life holds up as
people talking.** Grief, debts, missed promises, party-naming,
confessions, and trust consequences all land as human behavior
across 373 transcripts. No fabricated shared history, no filler
loops, wait-variety passes clean, and the two richest transcripts
are genuinely good writing with real escalation and memory. The
failures are mechanical and cluster in three places: (1) invite
follow-through — 10 of 13 dawn meets never happen and mostly go
unmentioned; (2) the reframe counter — the per-raw-line fix
dilutes escalation for multi-variant requirements (Haven-door
cycling; next fix is per-reasonKey); (3) a handful of template
leaks and stock lines (the "somewhere" placeholder, the garbled
Network Note teach, the Happy splice, 4 tautological recaps, 12
resume-stub sittings, the 10× identical redirect, the verbatim
outing opener).

## Determinism

Seed 45869 re-run to `~/workspace/r297-determinism` by the dead
r297 run; re-verified at adoption: the re-run JSON is identical to
the panel JSON except the wall-clock `"ms"` field (75s vs 132s —
load-dependent runtime, not game state). After normalizing that
one field the files are byte-identical (622,546 vs 622,547 bytes;
tails equal). Determinism HOLDS modulo the runtime field. (r283's
byte-identical claim presumably had matching runtimes by luck;
the `ms` field is not game state and should be excluded from
future determinism diffs — noted for the next run's prereg.)

## Standing proofs (re-run on the rebased tip, fixed code)

- M4-split (r250): 49 passed, 0 failed
- F5 harness (r238): 50 passed, 0 failed
- F6 proof (r226): 49 passed, 0 failed
- TRAILTALK (r236, updated 6→8): 30 passed, 0 failed
- repay-fallback (r238): 36 passed, 0 failed
- gossip-dry (r256): 9 passed, 0 failed
- resume-fallthrough (r268): 36 passed, 0 failed
- driver-commit (r277): 9/9
- variety-pools (r283): 33 passed, 0 failed
- heed-dry (r283): 33 passed, 0 failed
- New proofs (r297): trail-persist 14/14, reframe-perline 17/17,
  heed-deepen 22/22 — all RED-verified on base via stash/pop
  (trail 12/14, reframe 14/17, heed 20/22 with the src/js changes
  stashed; src/js diff md5 identical before/after the pop).

## Telemetry

No canonical baseline exists for the current metric set. Ad-hoc
comparison, r283 precedent: baseline built from the r283 panel
JSONs (45853–45856) into `~/workspace/r297-social-baseline.json`
(NOT committed, NOT rolled), r297 checked against it with
`telemetry-check.js` on the real-signal metrics
(`social.moots`, `social.fullConvs`, `social.transcripts`,
`bondProposed`, `confrontEvents`, `outingArm`, `mootNotes`,
`funeralMendStats.funerals`). Baseline: moots 4, fullConvs 368,
transcripts 368, bondProposed 112, confrontEvents 29, outingArm
38, mootNotes 4, funerals 13 — matches the r283 note's recorded
aggregates exactly. r297 aggregates: moots 5, fullConvs 373,
transcripts 359, bondProposed 84, confrontEvents 11, outingArm
51, mootNotes 5, funerals 16.
**One LOUD line — confrontEvents swung −62% (29 → 11),
adjudicated EXPLAINED, not a bug (see below). Baseline NOT
rolled.**
- Investigation: `confrontEvents` is the confession-track list
  (all method `confrontDoubt`). r283's 29 was concentrated: one
  villager, amina_diallo on 45853, contributed 9 events (one secret
  hammered across sittings d9–d19). Without her, r283 is 20.
  r297's 11 spread evenly (4/2/2/3 per seed) with no equivalent
  concentration; outcomes are healthy (confessed 5,
  already-confessed 3, cleared 3; CONFESS panel total 11,
  sittingsWithConfession 5, doubleSittings 0). The mechanism fires
  and resolves correctly. None of the r297 changes touch the
  confront path (conversation.js change is one init line;
  convo-dialogue.js changes are reframe + heed-deepen;
  favor-forage.js is trail talk). The swing is seed variance in
  secret-bearing villagers plus the r283 concentration artifact —
  not a defect, no action. The `ms`-style note: a single-villager
  concentration can swing this metric by a third; a future
  baseline should probably use a median across panels, not one
  panel's total.

## Gate

`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest2`
on the rebased tip (`7cbb4ac26`), 13:22–13:41Z: **339 passed, 5
failed in 916s.** Log: `evidence/2026-11-28/journey-social-life-r297-gate.log`.
All 5 identified, none attributable to this branch:
1. test-measurement-proof-update.js (exit 1, 1.7s) — "Proof source
   inputs are not current". Verified failing IDENTICALLY on master
   (same throw, same line) — pre-existing staleness. The proof
   inputs are the observer files (balance-panel.js,
   gear-usage-audit.js, lib/balance-scorecard.js,
   lib/simulation-flags.js, lib/balance-cohorts.js,
   lib/source-text.js, lib/luck-instrument.js) + balance-metrics.json
   — none touched by this branch. Refresh is owed to a
   measurement-proof run, not this adoption.
2. test-measurement-workflow.js (exit 1, 2.0s) — "retained
   neutrality proof covers the current Game/controller/harness
   inputs" (8 passed, 1 failed). Same single FAIL on master.
   Pre-existing, same owner as (1).
3. test-living-garden-deed-attainment.js (gate TIMEOUT 120s) —
   standalone confirmation on the rebased tip:
   **8 passed, 0 failed** (`journey-social-life-r297-living-garden-standalone.log`,
   ~2 min). Load flake, not attributable.
4. test-phone-frame-proof.js (exit 1, 3.4s) — failing inputs are
   index.html + src/data files (alienPlayers, build-notes,
   foreignSpeech, regions, statusEffects.js), all last touched by
   ship-loop version bumps; this branch touches none of them.
   Standing staleness; refresh needs the MOBILE-PLAYTEST.md browser
   recipe (fresh receipts 390x736/390x844) — owed to a phone-frame
   run, not this adoption.
5. test-one-person-army-deed-attainment.js (gate TIMEOUT 120s) —
   standalone confirmation on the rebased tip:
   **7 passed, 0 failed** (`journey-social-life-r297-one-person-army-standalone.log`,
   ~3 min). Load flake, not attributable.
Gate of record: 339/5, 0 attributable. (r283's gate was 335/9;
capable-bot and trust-observer-neutrality pass this time.)

## Metric review (for the NEXT run, §14 — bars never re-scored)

- If TRAIL still reads > 4 after persistence + widening, the next
  question is whether outings per seed grew (more outings = more
  presses against the same 8-line pool) — a per-villager (not
  per-favor) carry or a driver-press cap — not more lines.
  (This run: max 2, GO — the question is parked, not closed. The
  two pool[0]/pool[2] fallback lines still lead at 2×; if a future
  panel pushes them back over 4, the per-villager carry is next.)
- If M12 still reads > 1, name the exact sitting and lines from
  the M12-SPLIT: same-line loop (game) vs cross-path recount
  (analyzer taxonomy) vs driver hammer (probe design). (This run:
  max 1, GO — the split shows 9 sittings × 1 distinct line each;
  the cross-path recount is fixed.)
- M12 can now read too LOW: the per-raw-line counter dilutes
  escalation 4× for multi-variant requirements (Haven-door family,
  reasonKey `favorpartner`) — the NPC never gets past "Like I
  said" in a sitting. The next fix is per-`reasonKey` counting
  (variants of one requirement share a rung; different requirements
  do not inherit). Do NOT re-open the per-line question — replace
  the key, don't revert it.
- If F6 still reads > 0, name the exact site (heed generic branch
  is fixed in r283; deepen is fixed here; the next suspect is the
  `dlg:stay` deepen or the favor-action empty-press escalation).
  (This run: 0, GO — neither suspect fired.)
- If F5W still reads 0 with promises flowing, the seed-lifetime
  design is next (funnel from this panel is its evidence).
  (This run: 0, NO-GO — the funnel still reads 0 settled at last
  sight in 9,270 dawns. The design is now the binding next step
  for this leg, not another measurement.)
- If outing conversion stays < 25%, the next question stays the
  depart/forage blockers, not the commit step. (This run: 9.8% —
  forage blockers dominate at 33. The forage blocker is the next
  question.)
- Cross-path escalation recount is FIXED as a side effect of Arm
  B's per-line counter; if a residual case appears via a different
  shared counter, name it — do not re-open the per-line question.
  (This run: no residual case; the split proves it.)
- Determinism diffs should exclude the `"ms"` runtime field —
  wall-clock, not game state (this run: 75s vs 132s, everything
  else identical).
- Telemetry: `confrontEvents` is concentration-sensitive (one
  villager was 9/29 in r283); consider a median-across-panels
  baseline before treating a swing as a defect.

## Adoption closeout

- Stale-lock recovery (see top): dead 1157Z adoption, lock
  replaced 13:04:18Z.
- Commit 1 `7cbb4ac26` (after rebase onto master `9d0eff29c`):
  prereg + driver + analyzer + 3 proof tests + helpers/trailtk
  updates + 3 src/js fixes + 4 panel JSONs + analyzer log.
  safe-commit index clobber struck (staged-deletes on all new
  files, MM on the 5 modified); repaired via the ls-tree pipe,
  blobs verified, `git diff HEAD` empty.
- Rebase onto `9d0eff29c` clean (no conflicts, no stop-at-pick
  quirk); master had moved by 6 evidence/scripts commits from
  other loops, zero overlap with this branch's files. Proofs
  re-run green on the rebased tip (4/4 new + 9/9 standing).
- Gate adjudicated on the rebased tip (see Gate): 339 passed, 5
  failed in 916s, 0 attributable — 2 measurement-staleness
  failures identical on master, phone-frame staleness from
  ship-bump inputs, living-garden 8/8 + one-person-army 7/7
  standalone. Commit 2 (this run note + gate log + both
  standalone logs) follows; merge, release, rotation 5 → 6, and
  lock deletion are recorded in the memory append and the run's
  final report.
