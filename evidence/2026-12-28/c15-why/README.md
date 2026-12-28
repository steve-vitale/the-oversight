# Why the C15 ability ablation reads "no effect" (lane fights, 2026-12-28)

Read-only investigation. No game or policy change. Non-goal seeds 9501-9516, playloop,
varied landing, 90-day panel (runs go on past day 90 until the Table or a loss), arms none and abilities.
For this run only, the probe in a snapshot of 01f011e167 also recorded the Table seat breakdown
(tableSeat, lesserShort, deedGateReady, arc, crises) and the kcal each successful useAbility cost.
That copy is outside the repo; the game it ran is unchanged.
The none/abilities runs match the screen in evidence/2026-12-28/c15-ablation exactly (deterministic).
Summary of every run: runs.json.gz.

## 1. Panel: the goal measures the wrong losses

| arm | Table won | runs not ended | Havens lost | deaths/run | hungry/run | alive at end | mean last day |
|---|---|---|---|---|---|---|---|
| none | 11/16 | 3 | 1 | 1.7 | 181 | 25.6 | 106 |
| abilities stripped | 1/16 | 10 | 2 | 3.9 | 364 | 22.6 | 125 |
| synergies stripped | 13/16 | 2 | 0 | 2.1 | 172 | 27.0 | 98 |
| skills stripped | 9/16 | 4 | 0 | 2.2 | 186 | 24.3 | 108 |

abilities-make-or-break counts only Havens lost and resident days over each pair's shared window.
A won run ends early, so the window cuts the stripped run to the winner's length, and the win is not counted at all.
Stripping abilities costs 10 Table wins, more than doubles deaths (combat, monster and alien-beam deaths)
and doubles hunger, and the measure still reads -0.007.
Synergies alone show no cost on any measure.

## 2. Use: the bot uses abilities, and they cost food

With abilities, the play-loop bearer presses 40.9 magic-lane abilities a run and villagers cast 648.
Most player presses: green_thumb ask/cultivate (409 over 16 runs), long_table.share_pot (124),
green_whisper.cultivate (45), the_crowd_moves (28), pack_hunt (15).
Cost per successful press (kcal): green_thumb.cultivate 198, green_whisper.cultivate 200,
long_table.share_pot 300, fear_aura.menace 246, war_cry 81, the_crowd_moves 80, pack_hunt 70.
The stripped arm leaks very little: 1.9 player presses a run, about 40 villager magic casts over 16 runs.
Held but never pressed: 34 abilities. Nearly all are passives with no action. iron_stomach (1 action, 182 held-days)
and molt are the only held actives the bot never presses.
Use is not the cause, so the bot needs no fix.

## 3. Where the cost lands: the Table seat

Without abilities, of the 15 runs not won:
- 5 never reach Arc III: crises short (arc 2). The two-seed crises probe (9506, 9515)
  shows that with abilities each run fires schism (an exile at a moot or a freeloader vote) and breach (a fight inside Haven).
  Without abilities, only first-grave fires.
- 6 are short of a wave bar: w3 in 4 runs, w5 in 2.
- 3 sat a lesser seat and were downgraded (9502, 9503, 9509); 2 Havens scattered (9505, short of w3; 9511, on a lesser seat).

With abilities, the runs not won were short of w3 in 3, waves-early in 1, and 1 was downgraded.
Why abilities lead to the moot exile and the in-Haven fight is not isolated (two seeds only).

## Read

System abilities do make or break a play-loop run on this panel: through the Table, deaths and hunger,
not lost Havens. The goal's measure cannot see a win.
Whether to change the goal's measure is a scoring call for the lead (a proven scoring fault,
fixed openly with old and new shown). No threshold or seed was changed here.
