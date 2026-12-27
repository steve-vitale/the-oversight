# The play loop reads the ledger's monsters: before/after, registered before any run

w13, 2026-12-24. This is an agent decision, not Steve's call. It was written and committed before a single run on these seeds.

## Arms

- P (before): lead/next fa6dc70af1. This is w9's put-down with 9714f30663 merged in. Frozen root rp-P6.
- F (after): agent/w13-ledger-bot ef21bd2ff7, which is fa6dc70af1 merged into the ledger-bot. Frozen root rp-F6.
- The two arms have identical src (diff -rq). Their scripts differ only in scripts/policies/playloop.js, plus the new test and its mutants. So this measures the bot, not the game.

## Runs

- Seeds 93101-93164, which are 64 seeds. They are not goal, confirm or 76001-76064 seeds; others used them in November preregistrations, and I have never used them.
- Bot: playloop only, the one bot that changed.
- 120 days, mode screen, landing varied. That makes 128 runs.
- Collector: ledger5.js, in this folder (sha256 starts 31374936e6b767f1). It is the same file for both arms.
  - It is screen4 plus every fight the bearer's side starts at a standoff (the bot's kindBegan): its kind (ledger face, first strike or caught leaving), and whether the bearer died in it (a different bearer, or the run over, when the fight ends at tbEnd).
  - It also keeps the bot's ledger counters and the distinct kinds faced per wave at the end.
  - It is neutral against screen4: on P playloop 78001, 30 days, the output was identical apart from the three new fields.

## What is read out

There is no pass mark: this is a bot-competence fix, and the lead decides. These are reported paired by seed, with 95% intervals from a bootstrap over seeds (1000 samples, fixed generator seed):

- Wins. Lost Havens. Resident-days.
- The Table: the day it was set (tableSetAt), and the runs where it was never set by day 120. For those runs, what the seat still lacked on the last day.
- Deaths in fights the bearer's side starts itself (combat is meant to be the risky choice):
  - For each arm, by how the fight began (ledger face, first strike, caught leaving): fights begun, bearer deaths, and the bearer's health at the end.
  - Ledger faces exist only in F. Their bearer death rate is set beside first strikes and caught-leaving fights in both arms.
- Bearer deaths in all, and deaths of people in all.
- The bot's ledger counters in F: lines read, faces, faces refused, errands to a sighting.
- Distinct kinds faced, per wave, at the end.

The bots see a price no player sees (the KNOWN FAULT label stays). Any win rate here carries that caveat.

Raw per-seed output stays outside the repo. Only the read-out, a README and a gz summary come here.

## The decision rule (added 2026-12-24, 22:51, before any result is read)

This was added at the lead's request. At 22:51 no run had finished: 0 of 128 were done, and nobody had read any output.

This is a change to a test player, not to the game, so wins going up or down do not decide it.

- **It merges** if all three of these hold:
  - the bot only does what a player could see and choose on screen;
  - its counters show it really facing the ledger's kinds: more distinct kinds faced per wave than P, with the paired interval above zero;
  - no run errors or stalls.
- **It goes back for repair, not to the merge,** if bearer deaths in the fights it starts itself are clearly higher (the paired interval above zero) in fights a sensible player would have declined given what the screen showed. Each such death is listed with the odds the screen showed.
- **Anything else** is reported as what the ledger costs a player who works at it, not as a fault of the bot. That includes fewer wins or more lost Havens. It is a finding about the game, for Steve, and it does not block the bot.

If it merges, every later win-rate read-out must say which bot version it used, because old and new runs are not comparable.

## Collector change (2026-12-24, 22:58, before any run finished)

The decision rule needs "what the screen showed" for each fight the bot starts. So the collector now also records, at the moment each fight begins, what the standoff showed:
- its label, the monster's awareness of you and the distance;
- whether the fight was refused, and why;
- the place's learned risk and its reason;
- the party size, and whether it was night.

For a fight begun by being caught while leaving, the standoff has already become the fight, so this record is empty.

The runs started at 22:49 were stopped with 0 finished and nothing read, then restarted from the first seed with this collector (sha256 31374936e6b767f1). It is still neutral against screen4 on P playloop 78001 over 30 days.
