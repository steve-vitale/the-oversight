# You, accused while you were out

w16, 2026-12-26. Branch agent/w16-player-accused, on top of agent/w16-told. You hear you're accused from somebody at Haven, not from the air. Told, and out when it is called, Haven tries you without you, and it weighs as it does for a villager. How it went reaches you as you come home, or at the gate.

## How often it comes up (24 runs of 90 days, seeds 726421-726432, capable and playloop)

`count.js` on b1fd0a8c76; every run is in `runs.ndjson.gz`.

A bot stood accused **once in 24 runs**: playloop, seed 726421, day 78, for murder, at Haven, acquitted. Never while out, never tried without being there, never stopped at the gate.

So no bot run can say what this step does to a game. It rests on `scripts/godpath/test-player-accused-away.js` (25 checks, 11 mutants) and three phone scenes (`accused-while-out`, `accused-judged-out`, `accused-gate`), whose cases are prepared and say so. A person who steals or kills more than the bots do will meet it more often.
