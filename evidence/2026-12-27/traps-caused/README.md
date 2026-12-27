# Traps that close by nights, measured on their own (w5, 2026-12-27)

Agent decision on the lead's order; not Steve's words. What changed is in
docs/OPEN-QUESTIONS.md, row "w5 traps close by nights, not dice".

## What to expect (written before any run)

- About as many catches as before over a run: 0.4 a night is 0.4 a night, drawn
  or added up. The first catch comes later (the third night, never the first).
- The neighbours may catch more, for two reasons that are not the nights: they
  set where there is most, and never where another trap stands.
- Haven's own line is the same in both arms, except that its animal is picked
  by the same code. The bots set few traps, so the bearer's part may hardly show.

## Terms of the 16, committed before the first run

- Base: c0124d7b17 (the trap line's tip), src/, index.html and sw.js, with
  scripts/ from the arm. Arm: ee70147e36. The same bot, harness and reader in both.
- Bots playloop and capable, seeds 91301-91316 (registered by the lead),
  125 days, varied landing: 64 runs. Not goal seeds (5001-5016), not confirm
  seeds (50101-50164). Nothing is tuned on them.
- Read once, when all 64 are in. A run that crashed is reported, not dropped.
- **Harm** if, for either bot, the paired 95% interval of arm minus base is
  wholly below zero for resident-days, or wholly above zero for lost Havens.
- No harm at 16 is not proof of none. The interval is reported either way, with
  how large a loss it still allows. No gain is claimed on 16.
- Beside it, no verdict: the bearer's and the neighbours' catches; the residents'
  trap trips and food; small game within 2 tiles of Haven; food into the stores;
  nights under 60% of need; deaths; days; wins.
- The trap line under it is itself being measured (91101-91116). If that 16
  finds harm, this one says only what this change does on top of it.
- Tracers only read the game. By sha1: trace6.js 9bb72cd20b, t62.js c4a86520b4,
  run-tc.sh 9f76fb10b0, read-tc.js f12cf26c5e. The reader refuses until all 64 are in.

## Restarted on the final trap line: what changed in the terms, before any run was read

The 64 were paused on the lead's order when the trap line was found at fault.
The few runs then finished were never read, and were deleted on the lead's order.

- Same seeds, 91301-91316, since nothing was read from them.
- Base: the final trap line, src/, index.html and sw.js of 2465441c9b (later
  commits on that branch change only docs), with scripts/ from the arm.
  Arm: 1edbf0bdf9. Everything else above stands.
- The neighbours' catch adds nothing to their stores in either arm.
- **Lost Havens, the lead's count of 2026-12-27:** one that starved out counts
  when the arm loses it and the base keeps it, same bot and seed. Two or more
  of those is unresolved, whatever the interval says.
- It starts after the trap line's confirm (91901-91916) has been read.
