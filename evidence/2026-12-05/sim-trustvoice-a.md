# Trust-window voice truthfulness — evidence (arm sim-trustvoice-a)

Run: fleshout-20261205T2215Z (Loop A), arm 2 of 2, axis
scale-onramp. Prereg frozen: sim-trustvoice-a-prereg.md
(df87c01c4). Build: 608597338 [needs-eyes] (hierarchy.js +
proof + ONTOLOGY). Base master 1aaccb6f6.

## Adoption disclosure
The 2215Z coordinator died mid-pilot-corpus (last write
2026-12-06T00:34Z). This finish ran under Loop A run
fleshout-20261206T0115Z in worktree sim-capfirst-a. Inherited
untracked corpus: control 161101–161108 complete (8/8),
armed 161101–161102 (2/8) — all validated as complete JSON
with the prereg flags record (control TRUSTVOICE=0, armed
unset/default ON, SITVERB=0, talk/partystart/tierstrike/
counterAnswer/courtAnswer=1, courtShape=host). Nothing
re-run; the finisher completed armed pilot 161103–161108,
then confirm 161109–161116 both legs. Master moved since
1aaccb6f6 (Loop B retryspam/flipdriver, journey r330/r331):
`git diff 1aaccb6f6..master -- src/js/hierarchy.js` is empty;
src diff is convo-wants.js + scripts/policies/capable.js
(contest policy, not the competent census substrate), so the
corpus stands as run (doorperson2 precedent), disclosed.
A VM restart mid-panel wiped /tmp and the first panel-before
attempt; panel re-run detached, corpus untouched.

## Verdict: GO (all frozen bars, no fallback)
Confirm 16 seeds both legs, analyzer
scripts/trustvoice-analyze-20261205.js (unmodified),
trustvoice-summary.json:
- PRIMARY: armed misnamed 0/31 formation lines; control
  misnamed 4/31 (161101 d72/d76 Emberhold age47/51 trust37;
  161112 d134/d142 Emberhold age106/114 trust34 — the old
  line called a 114-day bond "young"). Bar armed==0 AND
  control>=1: PASS. Fallback NOT used (pool present).
- DRIFT COVERAGE: armed young drift warnings 9, control 0
  (structurally silent before); old warnings 11 both legs;
  young-crossing pool 9 both legs — every pooled crossing
  now voiced exactly once. PASS, fallback not used.
- IDENTITY: identityDiffs [] — per-seed outcomes identical
  both legs (days, won, lost, wave, deaths+causes, national
  calls/ever, end rank/living). Voice-only claim holds; no
  RNG consumed. PASS.
- TRUTHFULNESS: armed formation 31/31 truthful; every young
  drift line's named fire snapshot age<30 trust<40. PASS.
- PILOT GATE (8): errors 0, identity holds, armed misnamed
  0, armed formation 16>=4, control misnamed 2, young drift
  5 vs 0. GO to confirm was earned on pilot numbers.
- Instrument errors 0 both legs, all 32 runs.

## Wall numbers (both legs identical, SITVERB=0 census)
National-ever 14/16, table offered 16/16, wave5 14/16,
wave4 15/16, won 0 (sitting pinned off), village-lost 2/16,
deaths 1632 both legs, median gameDays 151. End rank
national 13, regional 3 (161110 lost d63 wave3, 161111 lost
d68 wave4, 161112 survived regional — the one non-stager
that lived; its Emberhold bond sat trust34 at age114, the
exact cold-old shape this arm now names).

## Sense-read (every distinct armed shape)
Formation shapes in corpus: young-only two variants (27x —
"These bonds are young — a season apiece, trust kept warm"
and "young yet; tend them..."), old-cold named (4x —
"Emberhold has stood with us past a season and still doesn't
trust us enough to season. Young bonds need time; that one
needs tending."). Seasoned>=3 shape never fired in corpus
(fixture-proven only). Drift: young variant (9x — "drifting
from ours before the bond has even seasoned... A young bond
gone cold now may never season; tend it while there's
warmth to save") vs old line byte-identical (11x).
Judgment: lines are truthful and actionable — the verb
changes with the binding term (wait vs tend), the cold fire
is named, no meter numbers leak. One nit: young-only copy
still says "trust kept warm" even when a young bond is
already below 40 — honest (warmth is the ask) but the drift
watch now carries that warning separately, so the pair reads
coherently. No robotic repetition beyond the two-variant
rotation, same as the old single line it replaces.

## Village assessment
14/16 villages reached national and wave 5 and survived to
~d151 with 5–10 living; deaths are overwhelmingly monster
kills (1494/1632; expedition 581, villager combat 570,
combat 347) — the census policy bleeds people to the wild
all run, worst 161114 (185 deaths, still national, 7
living). The two losses died young and regional/national-
fresh (d63 wave3, d68 wave4) — early monster pressure, not
scale failure. 161112 is the seasoning story: survived
150d, wave5, never staged national because Emberhold's bond
never warmed past trust34 in 114 days; under the old voice
the player was told twice those bonds were "young." Now
they'd be told to tend Emberhold specifically. Blank filled:
formation line names the binding term; young once-above-40
crossings are voiced. Residual blank: no periodic shortfall
reminder exists (prereg: no natural moment found, documented
not built) — a cold bond named once at formation can still
sit silent for 100+ days if it never crosses from above.

## Proof / panel / telemetry
- scripts/test-sim-trustvoice-a.js PASS 13/13 pre-corpus and
  post-corpus. Inherited: test-trustdrift-voice-20261021
  GREEN, test-trustdrift-voice-b GO, test-sim-seasoning-a
  16/16 — all pre-corpus green.
- Panel §15: balance-panel competent 161101–161116 150d,
  before TRUSTVOICE=0 / after default ON,
  --intervention-flags TRUSTVOICE. Decision review_required
  with zero delta on every metric (win/sitting 0.875 flat,
  deaths 80.3125 flat) — descriptive rows drive the status,
  doorperson2 precedent. Compare attached:
  trustvoice-panel-compare.md (+ .json, panel .json.gz pair).
- Telemetry-check vs scale-wall baseline: REFUSED
  (recorder-corpus, exit 2, expected); baseline NOT rolled.
  No LOUD lines beyond the refusal.

## Metric review
Bars measured what they claimed; pool incidence (control
misnamed 4, young pool 9) matched prereg sizing, so neither
fallback was needed. Identity as a guardrail did real work:
it is the proof the copy change consumes no RNG. Next-run
note: the seasoned>=3 formation shape and mixed shape are
fixture-only so far — a corpus where they fire naturally
would close the last voice-shape gap. No metric revision
proposed.

Convergence: scale-onramp converging (voice truthfulness
landed; wall unchanged by design — national 14/16 on census
substrate, sitting pinned). Default ON stands; TRUSTVOICE=0
is exact old. [needs-eyes] already on build commit — new
player-facing copy for Steve's phone.
