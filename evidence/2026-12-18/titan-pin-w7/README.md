# A titan that cuts off a lone bearer: the pin gets a real end

w7, 2026-12-18, branch agent/w7-titanpin, from garden-revamp-goals at
c77592ffc. This fixes a critical defect, a softlock, found by w6
(evidence/2026-12-18/standoff-streaks on agent/w6-r4): 99 streaks in
16 runs.

## The defect

A titan-class monster, such as the Herald, a Network piece or the finale
crew, could stand on the bearer's place and cut them off at the edge. The
fight could not start, because a lone bearer's titan fight is refused
(titans.js no_solo_titans). So:

- the caught leave called startCombat, got the refusal and returned
  "caught", and nothing was walked;
- the drawn Fight was refused;
- sometimes no move was drawn at all, for example with the Herald 2 paces
  off at the edge.

Nothing ended the pin except the titan's own drift. Some pins lasted
18 days and ended in death by thirst.

## Canon check

no_solo_titans is an agent rule, not Steve's own words. But Steve's
2026-12-16 answer ("Yes, alone is allowed", STEVE-ANSWERS.md) was given
on top of it: Haven may face a titan alone only when no neighbour has an
adult left to send. So the gate stays as it is. The titan's own refusal
line says what it is to a lone person: "It notices you the way weather
notices a field."

## The rule now (standoff.js no_pin)

A monster whose fight cannot start cannot cut you off.

- **Leaving.** It does not hunt one person. At the edge, leaving reads
  "It does not stop one person. Slip out at the edge" and goes through.
  - Under its eye you still walk to the edge first. The bearer's own
    choices (back off, cover, the walk out) bring them there.
  - No roll is involved.
- **Fighting.** The refused fight is not offered. standoffRead gains
  `fight: {ok, why}`, and the play loop draws Fight only when `ok` is
  true.
  - A pressed strike returns `{ok:false, refused:true, why}`. The refusal
    is still said and recorded where it is decided.
- **One source of truth.** The read is the same gate the fight decides
  by. Each startCombat wrap now decides through a read with no side
  effects:
  - `titanFightRefusal` (titans.js);
  - `networkFightRefusal` (network-campaign.js);
  - `finaleFightRefusal` (finale-campaign.js).

  The place scene reads the same three before anything is pressed.
- **Safety net.** A caught leave whose fight is refused by a gate the
  read does not know still lets you go. It is said, and it logs a
  `[standoff] caught, no fight` warning so sims can count it.
- **What is unchanged.** A titan whose gate is open still cuts you off,
  and its fight starts. That covers alone-is-allowed, a ready muster and
  the finale's own gate. Ordinary monsters are unchanged.

## Proof

`scripts/test-titan-pin.js` is on the quick green list: 26 checks, seed
35007, w6's repro place and positions. Only drawn choices are pressed.

| scenario | before (c77592ffc, control) | after |
|---|---|---|
| A. the Herald coming at you | caught at 1 pace, leave refused, no fight | back off and the walk out reach an edge that lets you go, the leave goes through |
| B. the Herald watching at 3 paces, pack straining (speed 1) | caught, only Close in drawn | the way out reads open, the leave goes through, nothing dropped |
| C. the Herald 2 paces off at the edge, no move drawn | caught | Go is open, the leave goes through |
| D. the finale crew beside you, march not started | caught | the same, by finaleFightRefusal |
| E. strike on a refused titan | `{ok:true}`, nothing happens | `{ok:false, refused:true}`, refusal said, Fight not drawn |
| F. controls | ordinary follower caught, fight starts; titan with alone allowed caught, fight starts | unchanged |
| G. a gate the read does not know refuses a caught leave | pinned | lets you go (`uncaught`) |

- **Failing control.** The same test on c77592ffc fails 9 checks, then
  throws: `G.titanFightRefusal is not a function`.
- **Mutants** (scripts/mutants.json): 5 of 5 killed by
  test-titan-pin.js.

| mutant | what it breaks |
|---|---|
| titan-pin-cuts-off-again | the no-pin line removed |
| titan-pin-fight-offered | the read always offers the fight |
| titan-pin-no-fallback | the safety net removed |
| titan-solo-gate-open | titanFightRefusal never refuses a missing muster: no_solo_titans itself is guarded |
| finale-crew-gate-open | the finale march gate opened |

- **Existing tests still pass:** test-standoff, test-finale-epic,
  test-finale-march-refusal-once-per-day, test-overtime-network,
  test-network-commit-lock-runtime, test-titan-refusal-once-a-day,
  test-titan-refusal-have-counts-haven, test-titangate-a,
  test-herald-titan, test-titan-class and test-blitz-titan.
- **Checks:** validate-ontology is clean, and check-wired shows 0 unwired
  in the 4 changed files.

`node scripts/check.js --quick --jobs 3`: 510 passed, 3 failed: the expected stale test-measurement-proof-update, test-measurement-workflow and test-phone-frame-proof (balance/phone proofs not refreshed, by instruction). The conversion census was regenerated and the ledger moved finale-campaign (engine) and network-campaign (classic-only) to partial: the place scene now reads their fight gates. goals-eval was not run: the change reaches only titan-class standoffs, where a lone bearer could not fight anyway.

## Not proven here [needs-eyes]

- **The Fight row in a browser.** Hiding the Fight row is a one-line
  change to the place screen (playloop.js). It is proven only by the read
  and a source check, not in a browser, so the phone check still has to
  be done.
- **A pending encounter.** A titan as a pending encounter (the "Face it"
  trouble card) would still draw a refused Face it. Titans never wander
  (monsterWavePool excludes them), so I found no route to it. It is not
  changed here.
- **Bot runs.** The streak count in bot runs was not re-measured. w6's
  arm on their tree is the right panel for that.
