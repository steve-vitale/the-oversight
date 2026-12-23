# Journey landing r383 — prereg (Lane A, leg 0)

Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon
d28, death-aware +10d tail max). Base master `269a33bde`.
Worktree `journey-landing` (branch journey-landing,
verified clean at claim). Run r383 assigned by coordinator.

Canon read: docs/CANON.md, docs/CONVERSATIONS.md (head),
docs/MEASUREMENT.md §§9–15, r379 prereg + run note in full
(last landing, seeds 280101–280110). Governing canon:
"No silent actions. Every action narrates honestly" and
conversations must have meaning (NPC wants something,
options engage/deflect, endings resolve/plant/owe).
No new canon invented. Convergence honesty: shaped vs
organic kept separate; this landing band claims no
convergence. Ordinary unshaped villages only.

What changed since r379 touching landing surfaces: base
moved f3b9cfbda -> 269a33bde (succession r379 mourning
variants, scale r382, sim arms; no landing-driver change).
All lever flags UNSET (shipped defaults).

## Seed band
**290101–290110**, fresh. Verified by worker before
pilot: `git grep -l -w -E '29010[0-9]|290110'` over
tracked evidence/**/*.md, scripts/*.js, docs/*.md: no
matches (exit 1); positive control 280101 found (r379
prereg/note and others).

## Why this run / what r379 left open (seeds 280101–280110)
- Q1 NOT GO on Q3 confession outcome-derail 1/3 + Q5
  closers. All stay-green watches PASS (scholar deaths 0,
  starvation 0, zero-DMG refused 0, R66 NOT-HUNGRY).
  Alive 10/10, System d8–9 10/10, deaths 6, M-PR1 0,
  M-PR2 0 scoped.
- Q2 PASS 0.0% (0/9, r371 denominator).
- Q3 supply 3/127, menu PASS, outcome FAIL 1/3: Greta
  (280110 d8) answered comfort "Thank you for trusting
  me" with "Why do you ask? Saying it out loud — I
  didn't think it would help…".
- Q4 NV literal bars PASS 0/10, speak_back leak 0,
  interpreter 1/1 present (Steve-call, measure only).
- Q5 double-goodbye FAIL 6/21 (eleventh band) + buried
  9/21. Finished-farewell Steve-call; measure only, do
  NOT fix.
- Q6-roster unexplained 0 PASS, silent 0 PASS (exile
  path walked). Grief mourned on screen 2/6 (mourning
  menu supply); away remedy 0/3 with refusal
  contradicting scene; case insertion 16/127 for 1
  pick; closing over-claim 57/127. People FAIL.

## Blank attacked this run (chosen after code read)
**Confession outcome-derail via voiceLine state opener.**
Code read before panel: the secret-answer handler
(src/js/conversation.js ~7883-7904) wraps every authored
secret reply (promise/comfort/offer/silence/deflect) in
`voiceLine`, which merges voice-state openers into the
pool — including states.betrayed openers "Why do you
ask? " / "What's this about? "
(src/data/characterGen.json voice.states.betrayed).
Greta's derail is exactly that opener stacked on the
comfort variant "Saying it out loud — I didn't think it
would help…": a suspicion question answering comfort.
voiceLine already has the precedent guard: ask_favor /
repay request lines return undecorated because random
mannerisms can contradict the act (conversation.js
~693-696). A confession answer is the same shape: the
authored reply IS the outcome; decoration must not
reverse its meaning.
Fix plan (contingent on proof red first): secret replies
speak plain (no voiceLine decoration), proof test
`scripts/test-landing-r383-secret-plain-20261219.js`
staged with a betrayed-state villager answering
secret:comfort under forced decoration RNG — FAILS on
old code (suspicion opener / any decoration on the
authored comfort line), PASSES on new (authored line
verbatim). Observable effect: the words the player hears
after comforting a confession. [needs-eyes] if landed
(player-visible dialogue feel).
If the proof does not reproduce or the lever proves
unclean, document root cause precisely and make no src
change. Finished-farewell / double-goodbye and
interpreter auto-translate are Steve-calls, measure
only. No toughness/gear/ability tuning.
Panel note: panel plays BEFORE the fix (shipped
defaults, pre-fix corpus = landing-r383-after); the fix
is then proven by the staged proof + same-seed
before/after only if confession supply fires on panel
seeds (supply-dependent; if no panel confession, the
staged proof is the before/after and that is stated).

## Questions (frozen before corpus; bars NOT loosened)
Carried from r379 verbatim (Q2 r371 denominator, binding
Q6-roster bars):
1. Q1 GO re-check on a fresh band: alive, System contact
   ≤d10, contests fire/close, M-PR1 terminated-open 0,
   M-PR2 nulls 0, stay-green watches incl. **resolved
   scholar deaths ≤2 PANEL-TOTAL binding** (per-seed max
   descriptive only).
2. Q2 COMMIT-OFFER **r371 denominator ≤15% binding**
   (r348 revised minus favor end=moot). Report r348
   revised + endMootExcluded + statedNever alongside.
3. Q3 CONFESSIONS: **menu-derailed 0, outcome-derailed 0
   binding if supply >0**; supply 0 = NO-OPPORTUNITY.
4. Q4 NV bars: **fluent staged-beat English 0, English
   party menu in commNone 0, English betrayal menu in
   commNone/nonverbal 0**; interpreter descriptive watch;
   speak_back fluent-English quotes descriptive (r368).
5. Q5 CLOSERS: **unambiguous double-goodbye 0**,
   **smiling/warm closer on live/owed grief 0**,
   **winddown-commit buried answers 0**.
6. Q6 carried watches, descriptive: ambush-line
   insertion, closing over-claim, away-guard remedy
   exercised, grief mourning scenes/deaths + census
   grief-line repetition, party invite supply/accepts,
   stale "Day one", fabricated settled claims, R66
   hungry, hunt practice, grant/prize voice.
   **Q6-roster BINDING: (a) unexplained roster
   departures = 0** (initial roster minus final roster
   fully explained by the removal log — every departed
   id has a logged removeVillager call); **(b) silent
   departures = 0** (every non-death removal — how not
   in killed/ambushed — has a narration-stream line
   naming the departed on the removal day).

Interesting finding = any binding bar flips vs r379,
confession supply >0, silent/unexplained departure
recurs, zero-DMG recurs, starvation recurs, or a new
senseless-dialogue family.

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the
  ledger (open entry + participant death joined). Bar 0.
- M-PR2: contest-death autopsies, context LEDGER, non-null
  contestOutcome, scoped participant deaths OR ended
  contests. Bar 0 nulls.
- Stay-green watches (carried): System contact <= d10; 0
  starvation deaths; villages alive at d28 unless killed
  by contest/monster; resolved scholar deaths <= 2
  PANEL-TOTAL; mantle latency <= 2; 0 pocket fights;
  zero-DMG refused-turns 0; commit-offer residual ≤15%
  R371 denominator; HEED-V 0; plenty-voice present;
  confession menu-derail 0; confession outcome-derail 0;
  unambiguous double-goodbye 0; NV fluent staged-beat
  speech 0; NV English party menu 0; NV English
  betrayal-case menu 0; smiling closer on live grief 0;
  betrayal-case seizure 0; winddown-commit buried
  answers 0; **unexplained roster departures 0; silent
  departures 0** (Q6-roster).

## Seeds / policies
- Pilot: seeds 290101–290103 (3 seeds), DAYS=28, competent
  verbatim, ordinary unshaped villages. Full panel
  (290104–290110; panel 290101–290110) only if pilot plays
  (exit 0, System contact, villages alive, FATAL 0).
  FAVOR_ACCEPT default ON, WALK_ACCEPT off, SECRET_PROBE
  default ON. All lever flags UNSET (shipped defaults).
  No env levers beyond DAYS/SEEDS/OUTDIR. Seeds run
  sequentially.
- No src/js change except the contingent secret-plain
  fix above (proof red→green first, [needs-eyes]).
  Win prices/deed gates untouched. Finished-farewell,
  confession supply, interpreter presence-bridging are
  Steve-calls.

## People check
Read full transcripts (sense-testing law): all
confession / NV / closer / grief / away / party / case /
roster-departure sittings, counts verified against corpus
by grep, not eyeball. Best/worst scene cited. Census in
plain words.

## Verdicts
Reachable / fun / winnable for landing, plain words. No
convergence claim from this leg.

## Metric review (filled after the run)
- Full verdicts: evidence/2026-12-19/journey-landing-r383.md.
- M-PR1 0, M-PR2 0 scoped (open siege d28 scoped out).
- Q1 NOT GO on zero-DMG refused 2 (flip) + Q5 + silent
  departure. Scholar deaths 1 PASS, starvation 0 PASS,
  R66 NOT-HUNGRY.
- Q2 binding 0.0% (0/9) PASS.
- Q3 supply 2/126, menu PASS, outcome PASS 0/2 — supply
  never rolled the derail state; mechanism fixed anyway
  (secret replies speak plain, proof red 5/6 -> green 6/6).
- Q4 literal bars PASS 0/4, speak_back leak 0;
  interpreter absent 0/0.
- Q5 double-goodbye 6/15 clear twelfth band + buried 6.
- Q6-roster (a) unexplained 0 PASS, (b) silent 1 FAIL
  (Karl fled d23 unnamed). People FAIL. Telemetry quiet,
  baseline not rolled.

## Tooling
Driver: scripts/journey-landing-r383-20261219.js (r379
verbatim except header, default seeds 290101–290110,
OUTDIR landing-r383-after; diff-verified pure
header/seeds/outdir). Analyzers: evidence/2026-12-19/
journey-landing-r383-analyzers.sh (16, roster analyzer
unchanged from r375). Corpus:
hidden_files/evidence/2026-12-19/landing-r383-after/.
Telemetry: `node scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/
hidden_files/telemetry-baselines/landing-split.json
--current '<per-seed glob>' --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies` (investigate any LOUD before rolling; do
not roll if LOUD unexplained; precedent r379: not rolled
when quiet). Gate: targeted node proofs for touched
areas + driver node --check; name pre-existing failures
as pre-existing (verify on unmodified base if claimed).
Known pre-existing failure:
scripts/test-convo-engine-trust.js 6 pass 1 fail (verbatim
closer). No package.json/jest; node proofs.
