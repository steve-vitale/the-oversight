# sim-launchcapture-b — evidence (launch-voice + System-voice corpus capture)

**Verdict: GO** (frozen prereg §5, `sim-launchcapture-b-prereg.md`,
pooled 16 paired). The corpus can finally hear both voices:
**322/322 holder-launch lines captured** (per-seed delta 0 vs the
engine's `holderLaunchFires` counter, every line parsed
speaker/weapon/shape, shape == day%3 on all 322) and **18,750/
18,750 System lines captured** (per-seed delta 0 vs counted
`sysSay` calls, day-stamped, 16/16 seeds non-empty), with
**trajectory identity byte-exact**: capture ON vs OFF corpora are
identical field-for-field after removing only mode/leg + captured
arrays, wall numbers identical both legs. Zero `src/js` changed.
Capture shape stands as the house instrument for future
launch/System voice arms to clone; sim-findings 2026-12-05 (a)
launch-voice-not-in-corpus and (b) sysSay-stub close for
field-driver corpora (coordinator appends).

Pilot 125201–125208 passed every bar (fires 197, sysSays 7,304,
identity exact, wall wins 8/8) → confirm 125209–125216 ran; judged
pooled. Substrate stayrepeat §3 both legs, competent verbatim,
120d death-aware win-truncated, capture sole variable.

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | fires <40 or sysSays <40 | fires 322, sysSays 18,750 | not hit |
| CAPTURE | per-seed captured == fires, parse 100%, shape==day%3, overflow 0, before 0 rows | 322=322, parseBad 0, shapeDayBad 0, overflow 0, before 0/322 retained | pass |
| SYS | per-seed captured == calls, day+line all rows, ≥12/16 seeds non-empty | 18,750=18,750, sysBad 0, 16/16 seeds | pass |
| IDENTITY | byte-identical minus capture; wall identical | 0 diffs / 16 seeds; wall identical | pass |
| SENSE | lines sense-testable in context, repetition named | below — capture truthful; voice repetition is the finding | pass |
| Validity | seed sets, env labels, arm, 0 instrument errors, allFights | clean | pass |

Broken control, in-corpus: `vetSays` retained **0** launch lines
in every seed both legs (the old filter, priced); `pinSays`
retained all 322 by regex luck, mixed/unparsed/capped as prereg
§1 stated — the dedicated recorder replaces luck with a join.
Proof `scripts/test-launchcapture-b.js` **48/48** pre- and
post-corpus (encounter-gear fixture: geared scholar + party,
tier-3 phase_blade holder launches, captured speaker/weapon/shape
truthful all 3 templates, SAY_RE drops all 3, sysSay day-stamp,
overflow counted). Analyzer `--selftest` 7/7.

## Wall numbers (both legs identical)

National **0/16**, table — (sitting not observed by this
instrument; wins 13/16), wins **13/16**, wave-4 16/16, wave-5
10/16, median survival **90d**, villages lost 3/16 (125211 d73,
125212 d80, 125215 d87), max standing 630. The wall did not move
— it cannot, instrument-only — and it reads the same as recent
bands: villages win the lesser seat (13/16) at regional standing
199–630 and never reach national. Standing, not kills or gear,
still binds scale.

## Sense-testing — launch voice (the point of the arm)

Read whole: all 322 lines in sequence per seed. Register fits —
a person hefting a named weapon and volunteering reads as a
person, name/weapon truthful against the staged fixture and
consistent per speaker across the corpus (47 distinct speakers,
8 weapons; Trailblazer Machete 86, Phase sling 81, Hardlight
knife 61, Phase blade 48). **But it repeats robotically, and now
it is measurable:** consecutive captured rows share the same
speaker **161/306 pairs (53%)**, same speaker+weapon 159/306,
exact identical line back-to-back **83/306 (27%)**, and **37
extra rows are exact same-day duplicates** — dedup is per plan,
so two plans launching the same holder the same day speak the
identical sentence twice (125201 d9, d17, d21, d24 ×3: Willie +
Trailblazer Machete, word for word). Shape rotation is purely
`day % 3` (116/106/100), so the same holder cycles the same 3
sentences forever: Willie says his wall line 16 times. One
village script, read aloud launch after launch — the stayvoice/
stayrepeat repetition residual, in launch voice. Capture did its
job; the voice now needs the least-used rotation treatment its
sibling voices got, plus same-day dedup across plans. Findings
below.

## Sense-testing — System voice

18,750 lines, 2,492 distinct. Gate voice is coherent and now
audible in field corpora: wave releases ("RATINGS ARE UP! …
Wave 4 talent has been released"), fifth-draft hold beats naming
the exact shortfall ("blood your fighters (0 of 2 veterans)",
repeated weekly while held — 125203 d37/44/51/58/65), 167
gate/draft beats pooled. Contest voice dominates volume (turn
lines, audience lines ×372). **One loud defect the stub was
hiding:** seed 125214 d81, a promo-stunt contest brief, the
competent policy retries an unaffordable 200-kcal action
**3,600 times in one day** ("You don't have the body for that —
it takes 200 kcal and you've got 2/0/37"), 76% of that seed's
System lines. Invisible in every prior field corpus. Whether
policy or contest-verb owns the retry loop is a finding below,
not this arm's fix.

## Village assessment

Who thrived: 125206 (standing 630, wave 5, won d96 — but 173
deaths, expedition cause 121: the win was bought with bodies),
125207 (560, won), 125210 (555, won). Who died: 125211 lost d73
standing 125 wave 4 — never got going; 125212 lost d80 despite
wave 5 (106 deaths, expedition 57); 125215 lost d87 at standing
525 wave 5 — strong village, still lost, the scale wall's other
face. Deaths are expedition/combat-dominated everywhere
(villager+monster rows mixed in the deaths array; top causes
expedition, villager combat). Holders launch constantly (322
launches, ~20/village) and the same champion is asked again and
again — holderlaunch's over-used-champion failure mode, now
audible line by line.

## Panel + telemetry

Balanced panel (§15) pooled attached (`launchcapture-b-panel.md`):
**zero delta on every observed metric** (wins 0.8125=0.8125,
national 0=0, deaths/run 108.25, community loss 0.1875),
decision `review_required` on unobserved metrics only — named,
as prereg allowed. Telemetry vs scale-wall baseline:
**recorder-refusal as expected** ("all 8 --current rows carry
top-level anchorCommit…"), reported as-is, baseline not re-seeded.

## Metric review (§14)

Metrics held. Completeness joins (captured == engine counter,
captured == counted calls) are exact, not sampled — the right
shape for an instrument. One sizing note for the next capture
arm: sysSays volume (527–4,734/seed, contest turn-lines + the
125214 refusal spam) makes per-seed files heavy; a future
house-shape clone may want a sysSay kind-filter option, but
filtering must stay opt-in — this arm's completeness claim
depends on retaining everything. Convergence: **converged** for
capture (both blanks closed for field-driver corpora); launch
voice repetition is the next voice blank, priced above.

## Findings (coordinator appends to sim-findings.md)

- [open] 2026-12-05 — villagers / gear voice — LAUNCH VOICE
  REPETITION NOW MEASURED (sim-launchcapture-b): 322 captured
  lines, same speaker consecutive 161/306 pairs, exact line
  back-to-back 83/306, 37 same-day exact duplicates (dedup is
  per plan, not per holder/day); 3-line day%3 pool cycles
  forever per holder. Needs least-used rotation + cross-plan
  same-day dedup, stayrepeat shape.
- [open] 2026-12-05 — contests / policy — UNAFFORDABLE-ACTION
  RETRY SPAM (sim-launchcapture-b sysSay capture): seed 125214
  d81 promo contest, competent policy retries 200-kcal action
  3,600× in one day at 0–37 kcal; invisible while sysSay was
  stubbed. Owner (policy vs contest verb) unassigned.
- [fixed] 2026-12-05 — instruments — launch voice + System voice
  capture in field-driver corpora (sim-launchcapture-b GO pooled:
  322/322 launch, 18,750/18,750 sysSay, identity byte-exact);
  clone `launchcapture-field-driver-b.js` capture shape.

## Files

Prereg `sim-launchcapture-b-prereg.md`; corpora
`perseed-launchcapture-b-{before,after}/` +
`perseed-launchcapture-b-confirm-{before,after}/` (32 files);
analyses `launchcapture-b-{pilot,pooled}-analysis.json`; panel
`launchcapture-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/launchcapture-field-driver-b.js`,
`scripts/analyze-launchcapture-b.js`,
`scripts/build-launchcapture-b-panels.js`, proof
`scripts/test-launchcapture-b.js` 48/48. Zero `src/js` changes.
No push/bump/live-verify — coordinator merges --ff-only, merged
locally pending ship.
