# doorseek: the risky Table doors, measured (2026-12-17)

**Why.** The reference bots now read the bar and crowd onto the doors they
carry (evidence/2026-12-17/paths-bar). Witness took about half the closes and
Relay almost none, so the risky doors were never measured. The coordinator
decided (option c): keep the winning bots as they are and measure the risky
doors with a separate policy.

**Policy.** `scripts/policies/doorseek.js` is the reference bot with one Table
rule: when the named door is offered (`DOORSEEK_DOOR`), take it, without reading
the bar. It is registered in sweep-compare. In paths-win it runs as the cases
`door:relay`, `door:storm`, `door:defiant` and `door:assimilated`; a run counts
when it closed that door.

**Run.** 16 seeds (27001-27016), 250 days, against `road:reference` (the same
reference bot, no door preference) on the same seeds and tree. The tree was
agent/w10 at 1d7c49eb8 plus an early, uncommitted version of the villager
System refusal (evidence/2026-12-17/physical-heir). Both arms ran on that
same tree, so the comparison is matched. Raw runs are on D:\owtmp\w10
(dsk-*); `summary.json.gz` holds one row per run with its closes.

| case | took the door | carried the bar | won through it | wins (any door) | reference wins, same seeds |
|---|---|---|---|---|---|
| door:relay (bar 19) | 16/16 | 6 | 6 | 6/16 | 10/16 |
| door:defiant (bar 20, 17 dark) | 16/16 | 7 | 7 | 7/16 | 10/16 |
| door:assimilated (bar 17) | 16/16 | 10 | 10 | 10/16 | 10/16 |
| door:storm | 0/16 (never offered) | - | - | 11/16 | 10/16 |

What the runs held at the close, against the bar:
- Relay: 21, 21, 19, 19, 20, 20 carried. The misses were 18, 18, 18, 17, 16, 12, 12, 6, 6 and 4 of 19.
- Defiant: 25, 23, 22, 21, 20, 20, 20 carried. The misses were 19, 19, 18, 16, 15, 15, 11, 5 of 20, and 10 of 17 on the dark branch.
- Assimilated: 10 of 16 carried at 17. The misses were 15, 15, 15, 12, 11 and 5.

## Findings

- **Assimilated** wins as often as the reference bot's own choice (10/16).
  The bots never closed it before, but it is a fair door.
- **Relay and Defiant are harder.** Taken every time, they win 6/16 and
  7/16, against 10/16 for the reference bot on the same seeds. Most of their
  misses fall one to three short. Relay is offered on every run, so this is
  its price, not its reach.
- **Storm** is never offered to a run that is not on the chaos road; its
  measurement stays with `road:chaos`.

These are measurements for tuning, not a verdict. Steve: "the table prices the
run, never gates on godhood"; nothing here changes a bar. Whether Relay and
Defiant should close nearer the light doors is a design call, raised in the
w10 report.
