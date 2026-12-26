# Skill-top evolutions, Herd Dream and the lanes: the 16 (w13, 2026-12-26)

Branch `agent/w13-evo-reach`. Agent decisions on the lead's rulings; Steve's
line behind them: "let's not confuse human skills and alien abilities".

## Terms (committed before the first run)

- **Arms.** Base: lead/next `f68a0f3f3b`. Candidate: this branch at the
  commit that carries this README (code from `823bc54b39`). Lean roots
  (`git archive` of src, scripts, index.html, sw.js without test/analyze/
  journey/probe/diag scripts). The same observer, `evo-count.js`, in both,
  through `mk.js` (goals-probe plus the observer).
- **Seeds.** 79301-79316, never used before. Not goal seeds (5001-5016),
  not confirm seeds (50101-50164), not 76001-76064, not 81001-81016.
- **Runs.** capable, playloop, maker, caregiver; 120 days; `SIM_LANDING=varied`;
  two processes at most (`run.sh`). 128 runs.
- **Observer.** Read-only: say and tele as they pass, and the held state at
  each day's end. Checked neutral on one run before the panel (plain probe
  against the observed one, IDENTICAL).
- **Exposure first** (candidate): people reaching each of the seven human
  tops (bearer and residents); evolutions taken per run by family and route
  (skill or gift); people holding two or more human evolutions; Herd Dream
  fires and food per run; fear_aura's opening hesitate per fight and fight
  length, with and without it; fear_aura held with method_madness.
- **Outcomes** (paired by seed and policy, bootstrap 95% interval): resident
  days, havens lost, human deaths, pantry at the end, wins. A trip is an
  interval wholly on the harmful side of 0 for resident days or havens lost;
  it is investigated, never tuned on these seeds. Win counts carry the KNOWN
  FAULT note: the bots see a Table price no player sees.
- **Not done here.** No number is set from this panel; Herd Dream's 300 kcal
  is provisional until w5's edge fix (9eca01c8cb) lands and the herd panel
  is run again.

## Words changed [needs-eyes]

Old lines kept here; the new ones are in the game.

- Bloodline, flavor. Old: "You don't follow the blood. The blood follows
  you, begging to be found." New: "You don't lose a trail. A drop on a leaf,
  a turned stone, and you know which way it went."
- The other line the lead named, "something your bloodline carried and
  forgot", is Old Blood's (latent_knack, human-deep), not Bloodline's. Old
  Blood stays as ruled; offered, not built: "The knack was never a trick. It
  was taught by someone who learned it the hard way, and you were watching."
- Smoke Prophet. Old choiceText: "Fire and smoke have stopped being tools.
  They're collaborators now -- they want the food to last as much as you do."
  Old flavor: "The smoke curls the way you ask it to. You've stopped finding
  that strange." Old verb: "Once you know how to smoke food it never fails,
  even when the fuel runs out: the smoke obeys." New: a skilled smoker's
  sureness, and the verb says what is true (with the technique, the batch
  comes out right even when the fuel runs out; smoked food keeps half as long
  again).
- Herd Dream keeps its words; its verb now names its cause instead of "about
  one dawn in five".

## Herd-met panel (before the number)

`herd-met.js`, `herd-readout.js`, `herd-run.sh`: seeds 79201-79216 x 4
policies, root 5182ed001b. Bearer herd days with the two deer marked: 930
over 64 runs (median 5, 47 runs with any). By region: sa_amazon 300 over 8
(collared peccary 244, capybara 81; 259 at Haven), eu_temperate 147 over 8,
south_asia 190 over 12, east_asia 161 over 12 (sika deer), sahel 72 over 12
(a third on the grid edge), na_eastern_woodlands 60 over 12 (white-tailed
deer). At 300 kcal a dream: about 11,250 / 5,500 / 4,750 / 4,000 / 1,800 /
1,500 kcal a run. Not tuned by region (the lead).
