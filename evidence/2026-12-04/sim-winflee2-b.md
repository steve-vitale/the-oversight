# sim-winflee2-b — winnable-flee trigger census

**Run:** fleshout-loop-b-20261204T1830Z, axis winnability-chain, arm 2.
**Verdict: INSUFFICIENT-DATA** (frozen bar: 0–4 winnable flees → stop,
do not extend). 4 winnable flees observed, and one of the four is a
race-definition artifact (see §3), so the honest count of genuinely
winnable flees is 3. No lever is named from this band; the trigger mix
of what was seen is reported below without re-scoring.
**Prereg:** `evidence/2026-12-04/sim-winflee2-b-prereg.md` (commit
`3a64da8d8`, frozen before judged sims). **Instruments:** `4ca7da2bc`.
**Band:** 112821–112828, 8 seeds × 150d death-aware, competent verbatim
(sha `c9142f66…`). **Substrate:** `VETREENGAGE=1 PARTYSIZE4=1
FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1
TIERSTRIKE=1`; PARTYSTART left unset — it is default ON in code
(`villager-agency.js:760`, off only if `PARTYSTART=0`) and every corpus
file records `partystartOn: true`, every fought row `allyFromStart:
true` and `gearTier.on: true`. Single leg per prereg; no panel
fabricated (§15 paired compare needs a before leg; wall numbers below).

## 1. Plain words

The gearup-b2 after leg left a sharp question: five fights the party
could have won, walked away from — including 339 damage a round with
the monster at 64 HP. This band never produced that village. No seed
here holds alien-tier gear in any quantity (lead tier 1 on 16 of 17
fought rows; the one tier-3 lead still fled a beaten race), nobody
killed a wave-4 monster at all, and most parties swing 40–95 damage a
round at monsters with 900–1,400 HP. In that world the flee call is
mostly wise: 12 of 16 flees are beaten races, usually by a lot. The
three genuinely winnable flees all left through the same door — the
"hopeless" morale read, which judges the fight as if everyone's armor
were protection 4 while the party's real gear absorbs far more — but
three cases (four counting an artifact) is below the frozen floor of
five, so this run does not get to name that lever. It reports the
shape and stops, as pre-registered.

## 2. Census

Pool: 52 expedition wave-4+ encounters, 17 fought, 35 evades.
Outcomes: 0 kills, 1 monster flee, 16 party flees, 0 lead deaths.
Winnable flees 4/16 (share 0.25), within-one-round 0.

| Seed | Day | Monster | Rounds | Party dpr | Monster HP left | Lead HP left | rtk | rtd | Trigger |
|---|---|---|---|---|---|---|---|---|---|
| 112823 | 127 | algorithm | 10 | 84.7 | 333 | 45 | 3.93 | 7.76 | T-HOPELESS-P4 |
| 112823 | 140 | algorithm | 14 | 59.0 | 200 | 19 | 3.39 | 6.05 | T-HOPELESS-P4 |
| 112826 | 106 | influencer | 9 | 71.3 | 218 | 41 | 3.06 | 6.15 | T-HOPELESS-P4 |
| 112826 | 77 | suburb | 1 | 55.0 | 1362 | 79 | 24.76 | Inf | T-TRICK (artifact, §3) |

Trigger counts, all 16 flees: T-HOPELESS-P4 14, T-ROUNDCAP 1,
T-TRICK 1, T-FLOOR 0, T-LEARN 0, T-COMMITTED40 0, T-OTHER 0.
Classes (continuity): F2 3, F3 11, F6 1, OTHER-BRANCH:other 1
(the round-cap congregation fight — branch tagger has no round-cap
line; trigger derivation catches it), mFlee 1.
W0 validity: PASS — 0 instrument errors, 0 unclassified winnable.
Frozen lever sizing (suppress dominant trigger when rtk ≤3 and lead
frac >0.10): **0 conversions** — all three genuine winnable flees sit
at rtk 3.06–3.93, just outside the frozen rtk≤3 window; margins at
kill would have been 8–22 lead HP, none at-risk by the frozen
definition. The window, not just the count, was mis-sized for this
substrate (metric review).

## 3. The artifact and the sense check

The suburb row is not a winnable flee in any human sense: one round,
the party reads the sterile streets, walks out on the trick
("you can't kill a suburb"), monster at 1,362 HP — but the lead took
0 damage that round, so rtd = ∞ and the frozen race definition calls
rtk 24.76 ≤ ∞ winnable. The definition is reused verbatim from
winflee-b/gearup for comparability and it judges as written; the
honest reading is 3 genuine winnable flees. A future prereg should
exclude trick-leave rows (or require vTaken > 0) from "winnable" —
proposed for the next run, not applied here (§14).

Transcripts (recorder keeps the first 20 log lines, so the flee
moment itself is not in the retained log — branch tags were derived
from the full record at record time): the early rounds read like
people fighting — gear absorbing named blows, a war cry buying a
breath, trick-holding lines. The three genuine winnable flees are
long fights (9–14 rounds) where the party had dealt 640–850 damage
and the lead still stood at 19–45 HP; leaving reads as a threshold
firing on imagined armor, not a survival call a person would defend
with the monster at 200–333 HP and the party dealing 59–85 a round.
That is a reading of three fights, not a verdict.

## 4. Wall numbers

National 0/8 · table uninstrumented on FIELD leg (null, not faked) ·
wins 0/8 · wave 4 reached 8/8 · wave 5 reached 6/8 · median survival
150d. Villages lost: 112825 (d137), 112826 (d135), 112828 (d75, wave 4
only, standing 100). Standing 100–655, all regional. Pool lumpiness:
three seeds (112825/112827/112828) contributed zero expedition wave-4+
encounters; 112823+112826 carried 13 of 17 fought rows.

## 5. Village assessment

Eight ordinary villages, none geared, none winning. They survive
(five to day 150), reach wave 5 mostly, dodge two-thirds of wave-4+
meetings (35 evades vs 17 fights), and run from nearly every fight
they take — correctly, at 40–95 dpr against four-figure HP. Who
thrived: nobody; zero wave-4 kills on the band. What was missing is
the same blank gearup named from the other side: gear access. On
gearup's band the one geared village produced 5 winnable flees in 11
flees; here, with no geared village, winnable flees are 3 genuine in
16 and kills are zero. The flee trigger question only becomes
binding where gear exists — this band measures the substrate without
it. Blank documented, not filled (DIAG arm, no src/js change).

## 6. Metric review (mandatory)

- **The ≥5 floor did its job and the band was the wrong substrate
  sample.** Winnable-flee rate is gear-conditional; an 8-seed pilot
  band with no geared village cannot census the trigger mix. Next
  attempt should either run 12–16 seeds (confirm-sized) or stage on
  a band screened for tier-gear presence — named in its prereg, not
  extended mid-run here.
- **Race definition artifact:** vTaken=0 ⇒ rtd=∞ makes any
  trick-leave "winnable". Fix next prereg (exclude T-TRICK / require
  vTaken>0); report both counts until then.
- **Frozen sizing window rtk≤3 converted 0** while all 3 genuine
  cases sat at rtk 3.06–3.93 with healthy margins. If the hopeless-P4
  shape is pursued, the live-numbers guard shape (FLEEGUARD, already
  in code env-gated) matches the mechanism better than an rtk window:
  it re-reads the race on live HP instead of imagined protection-4.
  That is a candidate for the next BUILD arm's prereg to judge — this
  DIAG does not license it on 3 cases.
- **Log truncation:** retained fight log is head-20 lines; flee-moment
  sense-testing is limited to branch tags + early rounds. Recorder
  tail-keeping is an instrument blank for a future arm.

## 7. Convergence

**Converging, question unjudged on this band.** Next blank: census
the trigger mix where gear exists (12–16 seeds or gear-screened
band), with the race-definition fix; the hopeless-P4 read is the
suspect trigger (3/3 genuine cases, 14/16 of all flees) but remains
unnamed as a lever until a band clears the frozen floor.

## Files

- Prereg `evidence/2026-12-04/sim-winflee2-b-prereg.md`
- Corpus `evidence/2026-12-04/perseed-winflee2-b-field/` (8 files)
- Analysis `evidence/2026-12-04/winflee2-b-analysis.json`
- Instruments `scripts/winflee2-field-driver-b.js`,
  `scripts/analyze-winflee2-b.js`, `scripts/test-winflee2-b.js`
  (proof 14/14, analyzer selftest 11/11, before judged sims)
