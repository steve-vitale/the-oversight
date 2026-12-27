# The trap line, measured on its own (w5, 2026-12-27)

Agent decision on the lead's order; not Steve's words. What it does is in
docs/OPEN-QUESTIONS.md, row "w5 a real trap line, and traps that work on every
land". Two causes are measured together (the lead's decision, 2026-12-27), so
a difference here cannot be laid at either one's door by this 16 alone:

**Cause A, the residents' line.** A resident's trap food is what their own
standing wires held, off the land, and their trip is weighed by the meat it
should hold, not a fixed pull of 1.6. Only runs with a resident who knows the
wire can feel it.

**Cause B, traps that work on every land.** The snare and pit named eastern
woodland animals only, so elsewhere no trap could hold anything, whoever set
it. Now a trap takes that land's animals. This also changes the bearer's traps
and the neighbours', in runs with no trapper at Haven too.

The counts beside the rule keep them apart as far as counts can: trap trips and
what they brought are A (with B deciding what a wire can hold); the bearer's and
the neighbours' catches are B alone.

## What to expect (written before any run)

- It is not expected to fix hunger, and may bring less trap food than before.
  The old roll paid 100 to 400 kcal four trips in ten out of nothing. A line on
  squirrel ground holds about 60 kcal of meat a wire, and only from animals
  that were there.
- With 1.6 no longer fixed, trappers may go more often or less. In two short
  looks on seeds outside the 16 (86435 and 86452, 40 days, before the last
  changes) one trapper made 4 trips and brought 376 kcal in all; the other seed
  had no trapper.
- Neighbours' snares hold something in more regions, so they may eat a little
  better and small game near them may thin. In test-person-trust's one seed that
  alone moved residents' errands (hunts 11 to 16).
- If few runs have a trapper, the 16 says little about cause A. If so,
  that will be said.

## Terms of the 16, committed before the first run

- Base: 2d937e6f3b (lead/next), src/, index.html and sw.js, with scripts/ from the arm.
  Arm: d969edee9d, which has 2d937e6f3b merged in, so both carry the
  garden speed fix. The same bot, harness and reader files in both.
- Bots playloop and capable, seeds 91101-91116 (registered by the lead),
  125 days, varied landing: 64 runs. Not goal seeds (5001-5016), not confirm
  seeds (50101-50164). Nothing is tuned on them.
- These terms were first committed at 599ca93dbf against an older base; the base
  moved, on the lead's order, before any of the 64 runs.
- Read once, when all 64 are in. A run that crashed is reported, not dropped.
- **Harm** if, for either bot, the paired 95% interval of arm minus base is
  wholly below zero for resident-days, or wholly above zero for lost Havens.
- No harm at 16 is not proof of none. The interval is reported either way, with
  how large a loss it still allows. No gain is claimed on 16.
- Beside it, no verdict: days someone at Haven knows the wire; trap trips and
  how many brought food; snared and pit kcal a day; which animals; wires set and
  taken up; the neighbours' and the bearer's catches; small game within 2 tiles
  of Haven; all food into the stores; nights under 60% of need; deaths; days; wins.
- Tracers only read the game. By sha1: trace6.js 9bb72cd20b, t62.js c4a86520b4,
  run-tl.sh 39596f068e, read-tl.js fe84c54319. The reader refuses until all 64 are in.
