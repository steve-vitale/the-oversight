# Seed Saving, measured on its own (w5, 2026-12-27)

Agent decision on the lead's order; not Steve's words. What it does is in
docs/OPEN-QUESTIONS.md, row "w5 seed saving does something".

## What to expect (written before any run)

- It is not expected to fix hunger. A knower gives up 2 units of a crop once,
  and gains a sowing on days when nothing wild is out and the stores hold none.
- It can only matter where someone at Haven worked with plants, or the bearer
  has learned it. Without garden magic at Haven a resident still sows only a
  crop that pays better than a day's foraging; that older rule is unchanged.
- I have not checked whether the bots ever study a farming village's codex or
  hold a seed vault. Those paths are proven by scenes, and
  the runs may say nothing about them. If so, that will be said.

## Terms of the 16, committed before the first run

- Base: 8cc703bec2 (lead/next), with scripts/ taken from the arm and the garden
  speed fix 0e8957a95a, which changes no answer (test-synergy-stall's output was
  byte-identical with and without it) and which the arm has too. Arm: f651d0e455.
  The same bot, harness and reader files in both.
- Bots playloop and capable, seeds 90701-90716 (registered by the lead),
  125 days, varied landing: 64 runs. Not goal seeds
  (5001-5016), not confirm seeds (50101-50164). Nothing is tuned on them.
- Read once, when all 64 are in. A run that crashed is reported, not dropped.
- **Harm** if, for either bot, the paired 95% interval of arm minus base is
  wholly below zero for resident-days, or wholly above zero for lost Havens.
- No harm at 16 is not proof of none. The interval is reported either way, with
  how large a loss it still allows. No gain is claimed on 16.
- Beside it, no verdict: seed held back and by whom; sowings from dry seed, the
  packet and a vault; beds sown by residents and by the bearer; the share of
  bed-days standing empty; garden food into the stores; deaths; days; wins.
- Tracers only read the game. By sha1: trace6.js 9bb72cd20b, t61.js 28010620c9,
  run-ss.sh 5615ddf8ff, read-ss.js 8a1fb7e64e. The reader refuses until all 64 are in.
