# B screen: sign judgement, fled kind, turn for home (75901-75916)

What this tests. Three arms on one observer: lead/next 5eb53e04bb (L), B at
a1d3af6da7 (B3: turn for home under 70 HP, a hopeless flight keeps that
person out of that kind's fights for the day, sign walks judged on getting
away by pooled fresh accounts), and B3 merged with the trickrule felt read
(AB3, scratch 724ec654f3). capable and playloop, 16 seeds each, 120 days,
landing varied. These seeds were part-seen on older code, so this is a
screen only; the 64-seed holdouts (B: 77001-77064, A: 76001-76064) stay
unseen. The told-at-Haven commits (01cc529ace, f99e54869e) came after
this screen and are not in it.

Observer: `screen2.js` (`screen.js` plus every sign-walk read), read-only;
`screen.js` matched panel3 exactly on lead/next 75529. Summary from
`sum-screen.js` is in `summary.txt`; raw per-run JSON is in `panel.tar.gz`.
Nights and food in follow w12's definitions (fill-panel.js). An "estimated
food/ground lost" is the legs cut short times what full trips brought per
leg in the same arm.

## Per arm, both bots (32 runs each)

| | L | B3 | AB3 |
|---|---|---|---|
| wins | 18 | 15 | 15 |
| lost Havens | 4 | 3 | 1 |
| resident-days | 36,148 | 36,234 | 42,214 |
| person deaths (per 1,000 resident-days) | 69 (1.91) | 51 (1.41) | 63 (1.49) |
| deaths away / at Haven | 25 / 44 | 6 / 45 | 4 / 59 |
| trips turned home hurt | 0 | 145 of 928 (15.6%) | 94 of 768 (12.2%) |
| est. food lost to cut trips | - | 235k kcal (0.24% of food in) | 128k kcal |
| est. new ground lost | - | 142 nodes (ground at end 529 vs 499) | 82 (446) |
| hungry nights, halved need / full need | 1.6% / 2.0% | 1.2% / 1.8% | 2.2% / 3.9% |
| Producer (wave 5) kills | 14 | 14 | 32 |
| sign walks aimed / passed / passed with the seat short | 116 / 0 / 0 | 56 / 12 / 12 | 54 / 3 / 3 |
| deaths on sign walks | 17 | 1 | 0 |
| passes where the party outnumbered the bad account | 0 | 0 | 0 |

Turn for home, the trap check: of people who fell below 70 HP while out,
17 died before getting home on lead/next, 0 on B3 and 2 on AB3 (1 on a
homeward leg). Hurt people lost 88 fights on lead/next, 5 on B3 and 9 on
AB3. Homeward legs met 14 fights on B3 with no deaths. On this screen the
turn does not send hurt people into worse danger.

Wins. B3 lost three wins against L and gained none (capable 75904,
playloop 75902 and 75905). All three part from L at a homeward turn
(75902 at 61 HP on day 57, 75905 at 68 HP on day 95, 75904 at 53 HP on
day 33); after that the runs differ (Producer kills, Table timing). None
of the B3 runs with a passed sign lost a win that L had: the passes were
on capable 75915 and 75916 and playloop 75907, which L did not win
either (75916 and 75907 were lost Havens on L). AB3 wins fewer playloop
runs (10 vs 14): many run on without the Table being set (endReason
"survived" at day 157-182), which is also why its resident-days are higher.

Fights left early that the other arm won (the kth fight with the same
beast, same seed and bot): L vs B3, 18 left on L and won on B3, 16 the
other way, out of 1,328 matched. B3 vs AB3: 66 vs 20 out of 775. L vs
AB3: 63 vs 17 out of 734; the felt read holds where the old read left.

## Told before home (heardcount.js, B3, seeds 75901-75904, both bots)

On B3, which has no told-at-Haven rule, stamped the way that rule stamps
it: 47 deed-walk reads, 8 aims at a sign; 1 aim was at a sign whose teller
was not yet home (playloop 75901, day 92); 1 read had an unheard account in
the record and no judgement used one. 16 of 30 signs were noted while their
teller was out (most were told before the next read; only the one aim
above read a sign still untold).

## 87224 (w14's case)

No arm reproduces it on this base (no Network Note fight). B passes no
sign on it (2 reads, both at a Haven-tile sign). The lost win parts on day
99, where two rangers at 8 HP turn home on B (one dies going on, on
lead/next); later the lead/next bearer kills the Audit and the Table price
is +6 against -2.
