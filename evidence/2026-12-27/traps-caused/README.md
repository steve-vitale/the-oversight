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

## Result (91301-91316, read once, 2026-12-27): no harm by its terms

| arm minus base | capable | playloop |
|---|---|---|
| resident-days in the shared window | +47 [-37, +126] | +66 [-4, +136] |
| lost Havens, base and arm | 1 and 1 of 16 (the same one, 91305) | 0 and 0 of 16 |
| resident-days, whole run | -2 [-139, +148] | +121 [-53, +305] |
| deaths | -0.56 [-1.38, +0.31] | -0.44 [-1.63, +0.88] |
| nights under 60% of need, points | -1.9 [-4.2, -0.2] | +0.05 [0.00, +0.14] |
| neighbours' catches a run | **37 to 118**, +81 [+49, +112] | **39 to 125**, +86 [+50, +124] |
| bearer's catches a run | 4.1 to 7.4, +3.4 [-4.8, +11.5] | 6.3 to 10.8, +4.6 [-2.4, +13.5] |
| residents' trap trips (that brought food) | 4.2 to 1.4 (1.9 to 0.2) | 4.1 to 2.3 (1.6 to 0.7) |

- By the lead's count no Haven is lost that the base kept. No gain is claimed.
- The neighbours take three times the animals. The nights alone should give
  about as many as before; the rest is where they set: the ground with the most
  small game, never beside another trap. The game counted within 2 tiles of
  Haven did not move (-2 [-15, +10] and +2 [-11, +16]). Farther off was not
  counted, so the toll on the land there is not known.
- Haven's own line brought less food: playloop 49 kcal a day fewer
  [-124, -1]. It is little either way (about 25,000 a day come in). Why was not
  traced; the same animals now being taken by others is one possible cause.

Runs: runs-16.json.gz.
