# Journey succession r306 — Lane B, leg 7 (succession) ADOPTION-FINISH — EVIDENCE

Run lineage: original worker cancelled after committing prereg + driver
(`790627ebd`); adopted 2026-12-05T0355Z by this worker. Coordinator owns
lock, merge, rotation, tracker, closeout. Stale-lock/adoption note: no
lock handling by this worker (coordinator-owned); worktree index clobber
had already been repaired by the coordinator before adoption, tree
verified clean at start. The safe-commit index clobber struck again
after every commit this run (staged-deleted / MM variants); repaired
each time via `git ls-tree -r HEAD -- <paths> | git update-index --add
--index-info`, verified with completed `git status --short` + `git diff
HEAD` (both empty after repair). Commits themselves were always correct.

- Prereg: `journey-succession-r306-prereg.md` (frozen; fresh band
  118101–118108, probe 118109 reserved not run, EARLY_KILL_DAY=40,
  POST_DAYS=70, r291 driver/analyzer rename-only clones).
- Seed freshness: deeper check before panel — `grep -rlw '11810[1-9]'`
  over evidence/ + docs/ markdown = 0 hits outside r306 files. Band
  accepted as fresh.
- Pilot 118101–118104 first: 4/4 exit 0, census rows present,
  anomalies 0 — clean, expanded to full 8. Full panel 8/8 exit 0.
  Death-aware horizons: driver regime as preregistered; no dead
  village ticked (all 8 villages alive at horizon end, day ~110).

## Verdict vs frozen bars

**Q1 INTERESTING (not quiet) — via Q2.** Mantle integrity itself is
clean: MANTLE-FINE binding PASS, 18 bearer deaths observed across the
band (scripted + organic + chain), every one flipped same-day to a
living successor, 0 skipped days, 0 double-mantle, 0 unexplained
latency. Successors playable through d+64 sittings on every seed.
No new blocker class in the successor's life. But smiling-closer-
after-grief reproduced far past the ≥2 bar (below), so Q1's
interesting condition fires.

**Q2 REPRODUCED — 30 of 31 grief-live sittings served a smiling
closer** (bar ≥2). Census: `scripts/census-journey-succession-r306-
smiling-closers-20261204.js`, output `journey-succession-r306-smiling-
census.txt`. 130 driven sittings total; warm mood-goodbye pool served
123 times, plain pool 6, close-tier shorthand `"Good talk."` 0.
Grief-live sittings (fresh person death ≤3d by absolute sitting day,
WIT staging, or mourning served = village grief live): 31, of which
30 closed smiling — warm 27 servings, plain 3. The want-close variant
`"Good talk. I feel like I know you a little better now."` also served
in 16 grief-live sittings (descriptive; outside fix scope). Mechanism
confirmed by code read + proof: `convoMoodGoodbye` (convo-mood.js)
read only the conversation mood band, no grief check — while the exit
pool in endConvo already keys grieving/scared. Driver trust is high
(90), so sittings run warm and the smiling pool is near-automatic.

**Q3 guards PASS / reported.** Mourning-by-name: 37 servings, 0
same-speaker repeats, 0 village-window repeats (MOURN-TEMPLATE PASS),
0 exhausted-line servings. LATELY-DISPLACER 0/2 fired WIT sittings
(both named the staged dead, kind=mourning; r295 mourning-above-naming
fix holds; witness-variant servings 0/2, descriptive per prereg).
Newcomer bonding: CAP-NC INSUFFICIENT-DATA — 0 eligible seeds (6/8 no
newcomer arrival; Adaeze 118105 and Onni 118108 arrived and bondedEver
= true, but deadlines unobserved due to second handoff / village end).
Not a fail; the channel simply didn't supply eligible draws.
Double-goodbye (known nit): 92/130 sittings end with ≥2 farewell lines
in the last 4 NPC lines; 27/31 grief-live sittings. The stack is
exit line + want-close + mood goodbye — a person says goodbye three
times. Reported, not fixed (one blank only); filed as next blank.

## The blank filled (exactly one)

Fix in `src/js/convo-mood.js`: `convoMoodGoodbye` gates the warm/plain
pools on live grief — speaker npcMood grieving (village grief weather)
OR a fresh person death inside the mourning block's own 3-day acute
window (same corpse read as convoTopics t2LatelyEvent) — and serves a
quiet parting instead ("They nod, quiet. Nothing more needs saying." /
'"Take care." It comes out soft.' / "They squeeze your arm once, and
let you go."). Tense/cool partings already read quiet; unchanged.
No gate/threshold/price change, no tuning.

Proof `scripts/test-journey-succession-r306-grief-goodbye-20261204.js`,
6 cases, each own process:
- RED on old code (`journey-succession-r306-proof-red.log`, exit 1):
  grief-warm, fresh-death-only, grief-plain, grief-endconvo FAIL with
  the smiling/plain pools served; controls no-grief-warm and
  grief-cold PASS.
- GREEN on new code (`journey-succession-r306-proof-green.log`,
  exit 0): ALL PASS 6/6 — grief-live sittings close quiet, non-grief
  warm goodbye unchanged, cold parting unchanged, endConvo transcript
  carries no smiling closer.
Commit carries [needs-eyes] (conversation feel; Steve should see the
quiet partings on his phone).

## Village assessment (plain words)

Eight villages, all still standing at day ~110 with 8–10 people alive
and 2–9 fallen; integration stage 3 everywhere. The mantle passed
18 times in total: Ella→Kate→Ashanti (contest death d107);
Leroy→Ramón→Diana→Elif (both successors lost to the wild);
Soo→Blanca early (organic, d8 — Blanca then held the mantle the whole
run); Benjamin→Wyatt; Maya→Ruby→Clarence→Theo→Priya (two bearers
killed by a stranger — the harshest village, 9 fallen, still 8 alive);
Larry→Erich (gentlest, 2 fallen, 10 alive); Owen→Noah;
Greta→Amelia→Tariq→Elijah→Jesse→Regina (five bearers, arena + wild).
Successors arrive purpose-made, not blank: full ability kits (6 slots
filled on most), codex knowledge carried (35–61 plants known), bonds
dense (39–79 bond pairs at end). The exception proves the rule:
Regina (118108), inheriting at d104 as the fifth bearer, ends with
3 abilities and thin XP — late succession into a battered village
feels thinner, which reads honest rather than broken. Week-2
dead-bearer mentions 4–10 per village: the dead stay in conversation.
Who leads: the successor is recognized immediately (funeral INCALL
beat fired on the panel; pick-time rank 1). Who is miserable: the
freshly bereaved — mourning named the dead in sitting after sitting
(Ella, Leroy, Paloma, Ruby…), and until this fix the game then smiled
them out the door. What's missing: newcomers almost never arrive
(2/8 villages), so the newcomer-bonding channel is starved of supply;
and farewells stack three deep (above).

## People check (full transcripts, sense not counts)

Read in full: 118101 d+3 Ashanti, d+3 Adriano (NV), WIT Kate;
118102 d+3 Aurora; 118103 stranger-probe Zoltan; 118105 newcomer
Adaeze; 118108 d+3 Regina. Grief is named and specific: "Since Ella
died... I keep expecting to see Ella at the fire. Stupid." / "I keep
turning over the last thing Ella said to me." / "The fire feels
smaller without Leroy." Wants engage and resolve: Zoltan's secret
("I don't actually want to belong somewhere... Please don't tell the
others") lands as a real confidence; Adaeze the shy newcomer warms,
theorizes, learns a plant, then mourns Ruby by name; Regina's secret
and warning both resolve, and her deflects under driver confront-spam
stay in character ("I confessed that already. I'm not confessing it
twice for dramatic effect."). Successors feel purpose-made (above).
The sense break was the closer, every time: mourning lines, then
"Oh — okay. Later, then." + "Good talk. I feel like I know you a
little better now." + "This was good." They mean it. Three goodbyes,
the last one smiling, three days after the bearer died. Adriano's
sitting adds a language wrinkle: an Arabic-only speaker (NV sitting)
closes with English "They're smiling as you go. \"Come back
anytime.\"" — the grief gate now quiets that case when grief is live;
the non-grief NV English closer is a separate filed nit. Minor:
118108 Regina transcript has a nested-quote glitch (`"They're already
drifting away. "Later.""`). Mourning shapes repeat across villages
(expect-fire 8 servings panel-wide) — within-sitting discipline holds,
cross-village variety is the filed r295 blank (3), untouched here.

## Reachable / fun / winnable (succession leg)

Reachable: yes — death and succession happen organically on this band
without scripting (chain deaths on 5/8 seeds; one organic first death
at d8), and the successor's life is immediately playable with people
who know them. Fun: the mourning and inheritance beats land; the
smiling closer was actively breaking the best scenes, now fixed.
Winnable: succession itself is no longer a wall — no handoff defects,
villages absorb repeated bearer loss and keep standing at stage 3.
This leg does not judge the win chain beyond that.

## Telemetry

`telemetry-check.js` vs succession.json baseline, metrics deaths.bearer,
census.alive, census.fallen, census.integrationStage,
week2.deadBearerMentions: 2 LOUD lines (deaths.bearer 7.6→18,
census.fallen 14.3→36). Verdict: the known SUM-vs-MEAN artifact —
the checker sums per-seed files (18 = sum of bearer deaths over 8
seeds; 36 = sum fallen) against baseline values that are per-seed
means. Per-seed means this band: bearer deaths 2.25, alive 8.5,
fallen 4.5, stage 3.0, mentions 5.1. Baseline NOT rolled, per prereg.

## Tests

check.js --quick (pre-rebase, on 78e4f23e7 base): 336 passed, 8 failed in 1079s
(`journey-succession-r306-check-quick.log`). Failures: 3 godpath 120s
timeouts (living-garden, occupation-panels, one-person-army), 3
measurement-infra (proof-update, workflow, cache-flags), phone-frame-proof,
repay-broken-live-need 16/17 — none conversation/succession, none
introduced by this change (convo-mood.js goodbye pool only).
Adoption-finish 2026-12-05T0700Z: rebased clean onto master 95c7da498
(over r308 one-goodbye + r309 landing), grief-goodbye proof re-run
post-rebase ALL PASS 6/6.

## Metric review

- Smiling-closer bar ≥2 was, if anything, conservative: the mechanism
  fires in ~97% of grief-live sittings under driver trust conditions.
  Future census should also count the want-close variant and the
  farewell stack as first-class (double-goodbye 92/130 is now the
  loudest conversation-shape nit on this leg).
- Grief-live classification by absolute sitting day vs known death
  days + mourning-served proxy worked; filename dplus must never
  classify (stranger-probe d+3 can be day 11, pre-death — caught and
  fixed in the census script before judging).
- CAP-NC supplied 0 eligible draws again; newcomer arrival rate (2/8
  villages) is the binding constraint, not bonding. Next succession
  run should either widen the band or judge arrival supply directly.
- REL-WITNESS split + WITNESS-CENSUS wording (r295 proposals) still
  owed; witness servings 0/2 descriptive here, not re-scored.
- Next blanks filed: (1) farewell stack / double-goodbye (exit +
  want-close + mood goodbye); (2) want-close "Good talk..." variant
  under live grief; (3) NV-sitting English mood-goodbye for
  no-shared-language speakers (non-grief case); (4) mourning-template
  cross-village repetition (r295 blank 3, still open).

## Commits

- fbf772b96 prereg + driver/analyzer clone (rebased from 790627ebd)
- aee46ccfc pilot corpus + census + proof (red)
- 94944bb5b full band corpus + census
- bcbdf6837 fix: no smiling closer while grief is live [needs-eyes]
- this evidence commit (adoption-finish)
