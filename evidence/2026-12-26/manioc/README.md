# Manioc 16: read-out (w11 2026-12-26)

The terms are in terms.md, written before any run. O = lead/next 43896740df,
N = 43d5c0c2a3, both with the bots at d058ce808c. capable and playloop, 120
days, 128 runs, no crashes. Full table: readout-manioc.txt (readoutN.py);
per run: summary.json.gz.

## What the 16 can and cannot say
- Amazon: the two arms are identical, run for run. Bitter manioc reached
  no one in either arm: no bearer bite, no village meal, no detox. Sweet
  manioc was cooked and eaten the same way in both. So these seeds do not
  judge the {0.35, 12} candidate at all; it stays a candidate, unmeasured
  in play.
- Sahel: cassava was a real staple in O. The village ate 1728 cooked units
  under playloop and 232 under capable; the bearer ate 39 and 2. In N it
  is eaten by no one. It needs its detox, and neither the bots nor the
  villagers ever do one (0 detoxes in either arm), so it sits on the
  counter.

## Guards (N minus O, 95% interval over 16 pairs)
| | resident-days | lost Havens | bearer deaths | wins | hungry |
|---|---|---|---|---|---|
| Amazon capable | +0.00 | 2 -> 2 | 1 -> 1 | 6 -> 6 | 1533 -> 1533 |
| Amazon playloop | +0.00 | 0 -> 0 | 2 -> 2 | 15 -> 15 | 2315 -> 2315 |
| Sahel capable | +1.56 [-88.36, +91.48] | 5 -> 5 | 1 -> 0 | 6 -> 7 | 1714 -> 1819 |
| Sahel playloop | +72.38 [-210.22, +354.97] | 0 -> 0 | 5 -> 3 | 13 -> 9 | 5229 -> 6010 |

By the terms no guard fails: resident-days does not fall past its interval,
and lost Havens and bearer deaths do not rise. Two things still move and
are reported, not judged: Sahel playloop wins fall 13 -> 9 and hungry rises
15% (capable 6%). The cause is in the counts above: a staple left the
Sahel diet because nobody detoxes. That is a gap in the bots, and possibly
in the village. It is not a measure of the raw rule.
