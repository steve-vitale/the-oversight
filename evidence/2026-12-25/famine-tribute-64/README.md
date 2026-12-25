# Famine-tribute 64: terms (w8, 2026-12-25; committed before the first run)

What is measured: the week's tribute as people, with the fixes the
famine-tribute 16 led to, against the game before tributeWeek.

## Arms

- **base**: ae55464812, the 16's base, keeping the old flat tribute.
- **TF**: 4f7d972f1d. That is the 16's TW (4804ce9084, the week card and
  arrears) plus:
  - 2d2948039a: tribute reaches the master's pantry;
  - e0734c158e: a starving master takes to at most 3 nights a head;
  - eebe347fb8: a hungry Haven's silence asks for time;
  - e94dfcc268: a hard master leaves tonight and tomorrow;
  - 4f7d972f1d: capable-answers answers the card.
- Both arms use the same bots: playloop.js and capable-answers.js as at
  4f7d972f1d. In base they are declared differences; base has no card, so
  the card rule never fires there.
- One frozen root per arm, verified with zero undeclared differences. The
  probe is hprobe11.js (hprobe10 plus master nights, famine days, raids by
  village, rivals' sizes and pantries at the end), checked identical to
  hprobe10 apart from its new fields before any run.

## Runs

- Seeds 81401-81464 (unspent, not goal seeds), playloop and capable-answers,
  120 days, SIM_LANDING=varied. 256 runs, 2 at a time.
- **Forced set**, run only if exposure is thin. Thin means fewer than 16
  runs per bot with a link at all.
  - Seeds 81501-81516, both bots, both arms, with the preload force.js.
  - From day 8 Haven is sworn to the first other village at 5,000 kcal a
    week. That master is made one of three:
    - FORCE=hungry: in famine, a fifth of a night a head;
    - FORCE=hard: a hotheaded leader, 10 nights in store;
    - FORCE=kindly: a gentle leader, 10 nights in store.
  - 192 runs. It is a prepared scene, reported apart from the 64, so the
    rules are really measured.
- Read once, at the end. Raw output stays on D:; this folder gets this
  README, the results and a gzipped summary.

## Report order

1. **Exposure first:**
   - runs with a link at all;
   - runs with a link and a famine (a link-day on which Haven's shelf held
     under 3 nights);
   - per bot and arm.
2. **Harm (the standing rule):** either bot showing a paired 95% interval
   wholly on the bad side for shared-window resident-days or lost Havens.
   Deaths and the rest are reported, not verdicts.
3. **Masters, next to the guards:**
   - master nights (median and lowest);
   - master famine days;
   - raids staged by masters;
   - the size and pantry of every rival village at the end, not just
     Haven's.
4. **The rules:**
   - settles by branch (paid, starving take, hard take, waits, Haven's
     people asked, short, hands);
   - kcal taken, and kcal that reached masters;
   - debts and debt spells;
   - gates shut by debt alone;
   - the bot's answers (caWeek_*, plTributeWeek_*);
   - silent weeks.
5. Titan calls are not measured here: neither bot sounds the call
   (instrument list).
