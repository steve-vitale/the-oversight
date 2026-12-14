# Seasoning / non-staging census — evidence (arm sim-seasoning-a)

Run: fleshout-20261205T0915Z (Loop A), adoption-finished under
fleshout-20261205T1215Z. Axis: scale-onramp. Prereg:
`sim-seasoning-a-prereg.md` (frozen, §14 binding). DIAGNOSTIC
census, no lever, no bar/price/gate change, no game-code change.

## Adoption disclosure
Original worker committed prereg `88733468a` + instruments
`7ab57a79b` atop master `4a5fc9025`, ran 13/16 seeds
(151101–151113, anchorCommit `7ab57a79b8ae` in every file),
timed out mid-sweep. Adoption verified the inherited corpus
before running anything: 13/13 parse, flags exactly as prereg
(SITVERB=0, COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=host,
RAISER_SEAT/ANSWERMAIL_DRIVE unset), 0 instrument errors.
Pilot extension rule was met: pilot 151101–151108 corpus 8/8,
0 errors, classifier named a gate for 100% of pilot
non-staged days, and the one silent-stall-candidate day per
pilot seed was the staging day itself (candidate day ==
stageNationalBeat day in all 14 stagers; census is end-of-day,
answer lands next dawn) — no unexplained stall blocking
extension. Adoption then ran ONLY the missing seeds
151114–151116, same driver/flags/150d horizon, on the
ORIGINAL base (no rebase before corpus completion; master had
moved — sitflip policy flip, gearvoice src/js, journey
evidence — mixing substrates would invalidate the band).
Corpus 16/16, all anchorCommit `7ab57a79b8ae`. Branch rebased
onto current master only after corpus+evidence commit;
corpus files unchanged by the rebase.

## Verdict vs frozen bar
**DIAG-GO.** Every non-staging seed (2/16) classified to a
named binding gate with day evidence, 0 instrument errors,
corpus 16/16. Both non-stagers are **(b) throughput
arithmetic**; zero (a) honest failure, zero (c) silent
stall/bug, zero residual. Voice flag (d): **false on both**
(shortfall-naming lines exist) — so the prereg's small-fix
clause does not apply and no voice fix was landed in-run;
the sense-test finding below is documented for coordinator.

## Wall numbers (16 seeds, competent, 150d death-aware, SITVERB=0)
- Staged 14/16, answered 14/16 (all `lead` shape, all `host`
  answer), national-ever 14/16.
- Table-offered (waiting+announced) 16/16 — including both
  non-stagers; seat preview `lesser` at horizon on all 16.
- Sat 0/16, wins 0/16 — expected under SITVERB=0 pin (census
  must not truncate at sit/win).
- Wave 4 unlocked 16/16, wave 5 unlocked 15/16 (151113
  maxWave 4 despite staging d118/national).
- Median survival (gameDays) 151 overall, 151 stagers,
  151 non-stagers. Village lost 1/16 (151102, d121, after
  staging d58/national). Deaths 1482 total, starvation 4.
- Staging days (stageNationalBeat): d58–d128 across stagers
  (58,63,63,65,67,71,73,77,84,86,103,112,118,128).
  networkLiveDay d27–d58. First polity day = staging day or
  earlier census day (54–128).
- End rank: national 12, regional 4 (151104/151107 staged +
  national-ever then dissolved back to regional by horizon;
  151109/151114 never staged). Standing at horizon 199–852.
- No exiled days, no scaleRefused days, no _natDefer days in
  any seed. Covenant/trade/belong roads: never used
  (maxSeasonedPeer 0/16, no subordinate-to-foreign link);
  every polity was LEAD. Foreign polities max 1 per seed.

## The two non-stagers

### 151109 — (b) throughput, voiceBlank=false
Survived to d151, regional, standing 325, living 3, pantry
400, wave 5. Gates: no-network 35d, rung-season 29d
(networkLiveDay 37), **no-polity:lead 85d (d67–d151)**.
Max 4 active subs, max 2 seasoned. Closest approach d106:
lead deficit 1, shortfall 44 — village_0 (age90/trust54,
seasoned), village_1 (75/46, seasoned), village_2 (76/28,
trust-short 12), village_spl_31_8367 (41/8, trust-short 32).
At horizon (d151): deficit 1, shortfall 53 — village_0
135/67 seasoned, village_1 120/49 seasoned, village_2
121/26 (short 14), spl 86/1 (short 39). Age was never the
binding term after d95; trust was, every day.
Mechanism: village_2's trust peaked 56 (≥40 from d35) but
fell below 40 by d55 (age 25) and was 33 at age-30 (d60) —
it missed the seasoning window: trust high while young,
decayed before the season completed, never recovered
(24–30 for the rest of the run). The spl link formed d65 at
trust 30 and only decayed (max 30, ended 1). tendLink calls:
8, all d32–d43 (early tending of the first three links);
no re-tend of the decaying village_2 or the new spl link
in 108 subsequent days.

### 151114 — (b) throughput, voiceBlank=false (adoption-run seed)
Survived to d150, regional, standing 625, living 3, pantry
5185, wave 5. Gates: no-network 45d, rung-season 29d
(networkLiveDay 47), **no-polity:lead 74d (d77–d150)**.
Max 5 active subs, max **1** seasoned. Closest approach d93:
lead deficit 2, shortfall 53 (village_0 67/54 seasoned,
village_3 66/27 trust-short 13, spl_36 age0/30). At horizon:
deficit 2, shortfall 126 — village_0 124/75 seasoned,
village_3 123/19 (short 21), spl_36 57/14 (short 26),
village_1 56/3 (short 37), spl_25 age5/23 (age-short 25,
trust-short 17). Five subordinate fires, one seasoned bond:
the realm had breadth and no depth.
Mechanism: same window-miss — village_3 trust peaked 48
(≥40 from d36), below 40 by d50 (age 23), 37 at age-30
(d57), then 17–19 forever. Links formed d93/d94/d145 at
trust 30 and decayed untouched. tendLink calls: 4, all
d30–d36 — the fewest on the band (stagers 7–17).

## Voice sense-test (what the player hears)
Frozen voice regex (`three fires bow|bonds aren't seasons|
isn't leverage|drifting from ours|bond with .* cooling|
tend them|keep the trust`) over the say bucket:
151109: 3 lines / 416 kept (16880 says total);
151114: 3 lines / 364 kept (17104 says). VoiceBlank=false
both, honestly per the frozen definition. But read as a
player, the voice misnames the blocker:
- Both hear only: *"Three fires bow to Haven. But a realm
  isn't leverage — it's seasons. These bonds are young;
  tend them, keep the trust, and the court will come."*
  (151109 d31 + d65; 151114 d93, d94, d145 — each time a
  new 3rd+ subordinate forms.) By the later firings the
  binding links are not young at all (151114 d145:
  village_3 age 118, trust 19; 151109 d65: village_2
  age 35, trust ~28). "These bonds are young" is false
  comfort; the true sentence is "these bonds are old and
  cold — trust, not time, is what's missing."
- Drift warning: 151109 hears it once (d65, *"Stonebridge's
  fire is drifting from ours…"* — village_1 crossing below
  40 at age 34). 151114 hears it **never** (0 drift, 0
  cooling lines): village_3 crossed below 40 at age 23,
  while still a young link, which initializes the drift
  watch silent (prereg-noted behavior), and the d93+ links
  never rose above 40 to cross down. So the exact
  window-miss pattern — trust decays below 40 before
  age 30 — is precisely the pattern no voice names.
- After the last formation line, silence on the shortfall
  for 86 days (151109) / 57 days at horizon-end (151114,
  d145 line aside, nothing naming trust). Tribute lines
  keep arriving (121 / 91 in bucket) — the bonds visibly
  pay, yet never season, and nothing says why the court
  doesn't come.
Villagers-as-people: the lines that exist are in-voice and
human; the blank is coverage/timing, not robotic dialogue.
No fix landed: flag (d) is false under the frozen
definition, and a correct fix (name trust-short old links;
drift-watch young links that were once above 40) is a
design-shaped voice change, not the prereg's small
default-ON opt-out clause. Documented as finding 1 below.

## Village assessment
Fourteen villages staged a First Court on the LEAD road and
answered host; national-ever 14/16 at 150d is the strongest
staging incidence on recent bands (courtconfirm 12/16,
courtshape 14/16 — this band matches the best). The two
that didn't were not dying villages: both survived the full
horizon, reached wave 5, held 4–5 subordinate fires, were
offered the lesser seat, and ended with 3 living villagers.
They failed on relationship depth, not survival or breadth:
one seasoned bond short (151109) or two (151114), because
early-tended trust decayed below 40 before the 30-day
season completed and nobody — policy or villager — ever
re-tended. Stagers differ mainly in tendLink count (7–17
vs 8/4) and in having a third link whose trust happened to
still be ≥40 at age 30. Blanks filled: the non-staging
incidence is now classified (throughput, trust-window),
not a stall/bug. Blanks documented, not filled: voice
misnaming + young-link drift silence; competent-policy
re-tend absence; covenant/trade/belong roads still
unexercised by competent play (0/16).

## Instruments / proof / panel / telemetry
- Analyzer: `scripts/seasoning-analyze-20261205.js` over
  `perseed-seasoning-a/` → `seasoning-summary.json`
  (summary + verdict diagGo=true, classified 2/2).
- Proof `scripts/test-sim-seasoning-a.js` re-run
  post-corpus: **PASS 16/16** (also re-run post-rebase).
- Panel §15: **no panel — diagnostic-only, no game-code
  change landed** (stated per prereg).
- Telemetry-check vs scale-wall baseline: attempted
  (`--metrics national,table,wins,exiled`, with and without
  `--sweep-rows`); tool refused recorder-corpus input
  (exit 2: rows carry anchorCommit, sweep recorder rows are
  not compared against a run baseline). Baseline NOT rolled
  by this arm, per prereg. No LOUD lines were produced to
  investigate; the refusal itself is the reported result.

## Metric review
Metrics held; DIAG-GO judged exactly as frozen. Two
instrument notes for the next run, not re-scores:
(1) The classifier's gate counts include post-dissolution
no-polity days for stagers (151104: 61 no-polity days,
151107: 40 — most after national dissolved), so gateCounts
must not be read as pre-staging binding time for stagers;
non-stager counts are unaffected. (2) `firstStagedDay`/
`stagedShape` in the summary are null on all 16 because the
end-of-day census never captures pendingNational (staged
dawn D, answered dawn D+1); staging day/shape live in
`calls.stageNationalBeat` — analyzer should read those.
(3) Voice flag (d) as frozen (any shortfall line ever)
cannot see misnamed/stale voice; a future prereg could
define voice-adequacy (line names the binding term within
the binding period) — proposed for next run only.

## Convergence state
Converging (diagnostic): scale-onramp staging incidence
14/16 with the residual 2/16 fully classified as
trust-window throughput; no silent stall exists on this
band. Axis not converged — national-ever 14/16 but sat/wins
unmeasured here by design (SITVERB=0), and the re-tend /
voice blanks are open.

## Findings for coordinator (goal hidden_files not edited)
1. [open] Voice misnames the seasoning blocker: formation
   line says "bonds are young" when binding links are old
   and trust-short; drift watch initializes silent for
   links crossing below 40 before age 30 — exactly the
   window-miss pattern that caused both non-stagers.
   Candidate small voice arm (name trust-short old links /
   watch once-above young links), default-ON opt-out +
   paired proof; [needs-eyes] if landed.
2. [open] Competent policy never re-tends: tendLink only in
   the first ~6 weeks (151109 d32–43, 151114 d30–36);
   decaying and newly-formed links are never re-tended.
   Policy-side re-tend arm (tend trust-short active subs
   when pantry allows) is the direct throughput lever —
   test on a fresh band, do not re-use 151101–151116.
3. [open] Trust-window arithmetic: links form at trust 30,
   early tending peaks 48–56, decay crosses 40 at age
   23–25 in both non-stagers, before the 30-day season
   completes. Whether decay-before-seasoning is intended
   difficulty or a tuning blank is a design question the
   census numbers now size (shortfall at horizon 14–39
   trust points on the binding links).
4. [open] Roads covenant/trade/belong remain unexercised
   under competent play (0/16 peer/subordinate-to-foreign);
   LEAD is the only road the sim ever takes.
5. [open] Analyzer nits: post-dissolution gate counts;
   firstStagedDay/stagedShape null (read calls instead).
