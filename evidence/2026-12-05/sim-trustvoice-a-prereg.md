# Trust-window voice truthfulness — PREREG (arm sim-trustvoice-a)

Run: fleshout-20261205T2215Z (Loop A), arm 2 of 2. Axis:
scale-onramp. Base: master `1aaccb6f6` (arm 1 sim-doorperson2-a
merged, NO-GO no flip). Branch sim-trustvoice-a reset to master
after verifying clean status + ancestor state (ad7c66bcd, 0 unique
commits). Voice-only: NO mechanics, bar, price, or gate change.
Seasoning bar frozen (age>=30 AND trust>=40, conquered age-only).

## Question / blank (2115Z blank 3; seasoning finding 1)
Seasoning census (sim-seasoning-a, DIAG-GO): both non-stagers
were trust-window misses. Voice sense-test found the player is
misled twice:
(a) Formation line (hierarchy.js ~858, fires when 3rd+ subordinate
forms with no polity): "These bonds are young; tend them, keep
the trust, and the court will come" — fired when binding links
were old and trust-short (151114 d145: village_3 age118/trust19;
151109 d65: age35/trust~28). Retend arm: line fired 15x control /
16x armed over 8 seeds incl. late formations with older cold
bonds. The line names youth when trust is the binding term.
(b) Drift watch (hierarchy.js ~280 `_trustDriftWatch`): skips
links age<30 entirely (`continue`), so a young link that rose
>=40 then crossed below 40 before age 30 initializes the watch
silent — exactly the window-miss pattern (151114 village_3
crossed at age23, heard nothing ever; 151109 crossed age25).
Links formed at trust30 decaying never cross down from above.
Shortfall silence ran 57–86 days after the last formation line.
Does a truthful formation line (names the binding term from
actual link ages/trusts) + young-link drift watch (once >=40,
crossing below 40 fires once per crossing) fix the voice with
zero outcome delta?

## Canon / code read before prereg (verified in-tree)
- docs/CANON.md; docs/SCALE.md (seasoned = 30+ days AND trust
  40+, links form at trust 30 "tending required", LEAD = >=3
  seasoned subordinates, one rung per season); docs/TABLE.md
  grepped — no seasoning/trust-voice coverage. docs/ONTOLOGY.md
  `polity_links_must_be_seasoned` + `trust_drift_is_voiced`
  (seasoned-age 30+ crossing below 40, once per crossing,
  re-arm above bar, no numbers, conquered skip). No canon doc
  covers formation-line wording or young-link drift — stated,
  not invented; design follows ontology voice rules (no meter
  numbers in drift copy; formation surface already states
  "starts at trust 30" and link rows show trust, but copy stays
  qualitative + named fires).
- docs/MEASUREMENT.md §§9–12, 14–15. evidence sim-seasoning-a
  (voice section + finding 1) and sim-retend-a (voice residual:
  misnamed line persists both legs; drift control 3 / armed 0).
- Code: formation block hierarchy.js ~847–861 (fires on new
  subordinate link, subs>=3, no polity, link._seasonSaid once
  per link); `_trustDriftWatch` ~280–310 (lead/peer Haven links,
  conquered skip, age<30 skip, `_trustDriftAbove` init-silent /
  once-per-crossing / re-arm above 40, `_linkNote` + ledger).
  Env pattern: PRIZEORDER/STAYREPEAT default ON, `=0` exact old
  (contests.js:234 etc.) — TRUSTVOICE follows it exactly.
- Not touched: launch-voice, flip-proof tests, competent.js
  door code. File scope: src/js/hierarchy.js + own
  scripts/evidence/proof.

## Design (frozen)
- TRUSTVOICE default ON; TRUSTVOICE=0 restores exact old
  formation string and exact old drift behavior (age<30 skip).
  Env read at call time (PRIZEORDER pattern); browser (no
  process) = ON.
- Formation line classifies active Haven-primary subordinates
  at fire time: old-cold (age>=30, trust<40, not conquered),
  young (age<30), seasoned (engine `_linkSeasoned` sense:
  age>=30 and (trust>=40 or conquered)). Copy variants:
  old-cold present (names up to two such fires; trust, not
  youth, is binding; tending, not waiting, is the verb);
  mixed (young bonds exist but named old-cold fire binds);
  young-only (youth honestly named, warm-trust verb);
  seasoned>=3 (bonds have done their part; court in its
  season — no young/cold claim). In-voice varied shapes,
  deterministic rotation by day (no RNG, no new state).
  No new daily nag: same fire moment, same once-per-link
  `_seasonSaid` dedup. Periodic shortfall reminder: only if a
  natural existing moment exists — none found in recon
  (formation + drift are the moments); documented, not built.
- Drift: when ON, age<30 links enter the watch. Init-silent
  first observation preserved (formed-at-30 links never fire
  without first rising >=40); crossing below 40 after being
  observed >=40 fires once, re-arms only above 40 (existing
  `_trustDriftAbove` dedup; no cooldown exists today, none
  added). Young crossings get young-bond copy variants
  (lead/peer); seasoned-age lines byte-identical to today.
  `_linkNote`/ledger entries same as existing drift fires.
- No RNG consumed by either change (deterministic copy pick);
  identity bar below tests that claim.

## Substrate / horizon / seeds (§§9–10, 14b pool sizing)
- Substrate: 150d SITVERB=0 census substrate, as seasoning —
  NOT the 120d sit-verb substrate. Why: the phenomenon is
  late-formation misnaming + young-crossing silence over the
  full seasoning window; sitting/winning truncates exactly the
  late formations (d93–145 in seasoning) that misname, and
  SITVERB=0 keeps both legs outcome-identical by construction
  so identity is judgeable. Wall reported both legs
  (national/table-offered/wave5/median; sat/wins 0 by pin).
- Pool sizing (§14b): retend control 15 formation lines / 8
  seeds (~1.9/seed) incl. late misnamed firings; seasoning
  2/16 seeds had the young window-miss crossing, formation
  lines 2–3 on each non-stager. Pool is same order as bars
  below; pilot 8 should show both phenomena. Frozen fallback
  covers pool absence (below) — no mid-run re-score.
- Seeds: pilot 161101–161108, confirm extension 161109–161116
  (16 total, both legs identical seeds). Freshness: whole-token
  grep of each seed across ALL evidence/*/sim-*-prereg.md
  (1,267 files) — zero hits (only substring inside a float in
  sim-cousinevade2-b-prereg). Named = used; 158/159/160101 A
  bands and B 125xxx untouched.
- Policy: competent only (voice incidence under the census
  policy; panel §15 is the second instrument). Env pins both
  legs, asserted in driver flags record: SITVERB=0,
  COMPETENT_TALK=1, PARTYSTART=1, TIERSTRIKE=1,
  COUNTER_ANSWER=1, COURT_ANSWER=1, COURT_SHAPE=host;
  RAISER_SEAT/ANSWERMAIL_DRIVE/RETEND/RETEND2/DOORCHOICE/
  DOORTIE/DOORPERSON/CAPFIRST unset. Control TRUSTVOICE=0;
  armed TRUSTVOICE unset (default ON — substrate assertion).

## Metrics / GO bars (frozen, §14 binding)
Driver captures every formation/drift say line WITH link-state
snapshot at fire time (other id+name, kind, primary, age,
trust, conquered, seasoned) + daily census (seasoning pattern)
for pool counting. Audit definitions frozen:
- Misnamed formation line: contains "These bonds are young"
  while snapshot holds >=1 active Haven-primary non-conquered
  link age>=30 trust<40.
- Truthful armed formation line: if old-cold present, line
  does not claim all-young and names >=1 old-cold fire; if
  young-only, youth claim allowed; if seasoned>=3, no
  young/cold claim. Every armed formation line audited.
- Young drift warning: drift/cooling line whose named fire's
  snapshot age<30. Old drift warning: age>=30.
PRIMARY (confirm 16, both legs): armed misnamed == 0 AND
control misnamed >= 1.
DRIFT COVERAGE (confirm 16): armed young drift warnings >= 1
AND armed young > control young (control structurally 0;
exact counts reported both legs, old warnings reported too).
IDENTITY guardrail: per-seed outcomes identical both legs —
gameDays, won, villageLost, maxWave, deaths (count + cause
multiset), stageNationalBeat/answerNationalChoice call counts,
national-ever, end scaleRank/living — zero differing seeds.
Say bucket may differ only in formation/drift lines.
TRUTHFULNESS guardrail: 100% of armed formation lines
truthful per audit; every armed young drift line's named fire
snapshot trust<40 and age<30 (crossing state honest).
PILOT GATE (8 seeds both legs): instrument errors 0, identity
holds, armed misnamed 0, armed formation lines >= 4 (pool
present). Pilot GO -> confirm extension 161109–161116.
Pilot identity break or armed misnamed >0 -> stop, fix or
kill; no confirm spend.
FROZEN FALLBACK (pool incidence): if control misnamed == 0
over confirm 16 (pool absent on this band), primary judged on
fixture+corpus bar instead: proof fixtures pass (young vs
old-trust-short vs mixed vs seasoned formation; young crossing
once-per-crossing; opt-out exact old; identity; broken
control) AND armed corpus formation lines >= 8 with 100%
truthful audit. Same fallback shape for drift if armed young
crossing pool == 0 in daily census both legs (no link ever
>=40 then <40 before age30): fixture bar judges drift.
Fallback use must be declared in evidence verdict; it is
pre-registered here, not a re-score.
GO = primary (or declared fallback) + drift coverage (or its
fallback) + identity + truthfulness, all at confirm.
Any guardrail breach = NO-GO regardless of primary.

## Proof / panel / telemetry
- scripts/test-sim-trustvoice-a.js: fixtures young-only,
  old-trust-short, mixed, seasoned>=3 formation copy;
  young link >=40 crossing below 40 fires once, no repeat,
  re-arm above 40 refires; formed-at-30 decaying silent;
  TRUSTVOICE=0 exact old formation string + young crossing
  silent + old crossing exact old line; identity (same fixture
  outcomes both legs except say); broken control (audit
  classifier flags a planted misnamed line). Run pre-corpus,
  post-corpus, post-rebase. Inherited: test-trustdrift-voice
  proofs + hierarchy/seasoning proofs if present, run and
  reported. No concurrent jest.
- Panel §15: balance-panel competent, seeds 161101–161116,
  150d, before TRUSTVOICE=0 / after default ON, compare with
  --intervention-flags TRUSTVOICE; compare .md attached.
  Zero-delta expected (voice-only); panel is instrument,
  frozen bars judge.
- Telemetry-check vs scale-wall baseline attempted on armed
  glob; recorder-corpus refusal expected (seasoning/retend
  precedent); baseline NOT rolled. LOUD lines, if any,
  investigated same-run.
- Sense-read every distinct armed line shape; village
  assessment; wall numbers both legs; metric review section.
- Commit via this tree's scripts/safe-commit.sh only;
  completed git status after each commit; [needs-eyes] on
  build commit (new player-facing copy). No push/bump/live/
  merge/release/tracker/claim/lock/rotation/findings edits.
