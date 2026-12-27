# A villager who turned on you panics by causes: the 16 (w13, 2026-12-26)

Branch `agent/w13-panic-read` (from lead/next `76a0f69ae8`). The change
(`2df43c298e`: party.js `tbPanicRead`, `tbPanicBearing`, `tbHostileTurn`, and
fightChoices.js's bearing) replaces the coins for yield (0.55), freeze
(0.05-0.25) and flee (0.4) with a read of the person and their state. Steve,
2026-12-17: "Very few things dice-driven." The rules are the lead's agent
decision, not Steve's words:

- **Yield.** Below their line (bold 0.12, cautious 0.45, else 0.3), when
  losing and not frightened.
- **Freeze.** Once a fight, when the blow since their last turn took their
  shock line of them (cautious 0.15, bold 0.4, else 0.25, lower when afraid).
- **Flee.** Below 0.3, when losing or frightened and not rooted.

How they look shows in the fight scene.

## Terms (committed before the first run)

- **Arms.** Base: lead/next `76a0f69ae8`. Candidate: `2df43c298e`. Lean
  roots, with the same bot files in both: only game source and tests differ.
  The same read-only observer (`pr.js`) runs in both through `mk.js`.
- **Seeds.** 92710 to 92725 (SIM_LANDING=varied). They are named in no
  earlier evidence, and none is a goal seed (5001-5016), a confirm seed
  (50101-50164), 76001-76064, 81001-81016 or another w13 panel. Neutrality
  runs on 92799.
- **Runs.** capable, playloop, maker and caregiver, for 120 days, which makes
  128 runs. At most P processes (`run.sh`, default 2). Neutrality comes first,
  plain against observed on both roots; if either differs, the panel stops.
- **Started only after** the lead announces that merges 183-189 are in and
  proved.
- **Exposure first.** Fights with a villager hostile, their turns, yields,
  freezes and flees, and the results those fights ended in. In the reach
  count (dice step 1), only playloop met such fights (4 to 6 hostile turns a
  run). If too few fights occur to read, say so: a null here is not evidence
  of no effect.
- **Outcomes**, paired by seed and policy, with bootstrap 95% intervals:
  resident days, havens lost, human deaths, hungry days, low-pantry days,
  pantry at the end and wins.
  - A trip is an interval wholly on the harmful side for resident days,
    havens lost or human deaths. A trip is investigated, never tuned on these
    seeds.
  - Win counts carry the KNOWN FAULT note: the bots see a Table price no
    player sees.
- **Not proven here:** how the bearing reads on a phone. The fight card shows
  it as a stranger's does; a browser receipt is separate ([needs-eyes]).
