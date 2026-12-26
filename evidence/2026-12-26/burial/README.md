# Burial step 1: residents bury their own dead (w9 2026-12-26)

The lead's call, ours under Steve's "Design through people, not mechanics"
and "If you don't know, it doesn't show". [needs-eyes]: the row's words and
the dawn line.

## What it does

- **Who wants to bury them.** Fixed at the death: the residents close to the
  dead then (`pairAffinity` >= 25), the closest 2 (tracks.json `burial`).
  A death at Haven is no walk.
- **When they set out.** Only when all of these hold:
  - they know where the body lies (they carried the word, or word came home
    from someone who knew; not "given up");
  - it is within their reach (`npcMaxDist`);
  - they are fit (health at least the range floor, not sick, not hungry).
- **The danger, as they know it.** The ground is deadly when the word says a
  beast or a person killed them. Grief (closeness over 60) has to outweigh
  their temper's fear (cautious 0.8, anxious 0.9, bold 0.1, and so on).
- **The row at the fire** ("X wants to bury Y where they lie. They mean to go
  at first light.") is not permission. One row a day; several dead and
  several mourners are named together. The afraid are not on it. The answers:
  - *Go with them*: they wait at the door at first light. A dawn line with a
    go puts them beside you and walks you to the body.
  - *Ask them to wait*: they stay when their trust in you (over 100) plus
    their fear reaches their grief, and otherwise go anyway. Asking the same
    person again costs 3 trust.
  - *Say nothing*: they go at first light.
- **The burial.** The body is buried where it lies. Its things go into the
  ground apart from one keepsake. The digger takes the rot dose (body load, no
  roll). Burying it with you costs you trauma. The marker rises at the fire,
  with the keepsake, when they are home, and Haven hears it then.
- **The bot's rule** (scripts/policies/playloop.js): it goes with them when the
  row says the killer may still be out there, and otherwise lets them go.
  BURIAL=0 is the A/B arm.

## Proof

All of this ran on the candidate commit.

- `scripts/test-burial.js`: 59 checks. The control (the same test on
  6c239a38d5) fails 37 checks, then stops.
- Mutants, 10/10 killed:
  - burial-no-snapshot
  - burial-knows-without-word
  - burial-danger-unweighed
  - burial-wait-ignores-trust
  - burial-keepsake-left-in-ground
  - burial-asking-again-free
  - burial-marker-before-home
  - burial-pick-unhooked
  - burial-dig-unhooked
  - burial-row-unhooked
- Touch scenes `b4-bury-row` and `b4-bury-dawn` (scripts/screen-truth/b4-burial.js):
  - 15/0 at 736 and at 844;
  - in b4-bury-dawn, the press walks the bearer to the body and the two of
    them bury it;
  - shots: `b4-bury-row.png` and `b4-bury-dawn.png` (736).

## Paired 16 (playloop bot, 60 days, BURIAL on vs off)

**The effect is unmeasured: one firing in 16 pairs, no harm seen.** The lead's call (2026-12-26): the closeness bar stays at 25; it is not lowered to make walks happen.


- **Setup.**
  - Seeds 7001-7016: not goal or confirm seeds.
  - Varied landing.
  - One process per run, on a `git archive` of 3c46a272f8.
  - Runner: `runner.js.gz`, called as `node runner.js <tree> <seed> 60 <out.json>`.
  - The summary is in `paired16-summary.json.gz`.
  - Since that commit the only change is removing a redundant `buryCorpse`
    wrapper and an unused counter. They change no outcome.
- **Result: burial almost never fires on this substrate.**
  - 15 of 16 pairs are identical.
  - Only 6 villager deaths happened away from Haven across all 16 seeds.
  - In 3 of those 6, the closest resident's closeness was below 25 (23, 16 and 3).
  - The other 3, all killed by a beast:
    - in seed 7009 the closest was 11, so no mourner was named;
    - in seed 7016 two were named, but neither went: the ground was deadly to them;
    - in seed 7015 two were named and one went alone, buried the body, and
      raised the marker. No row was answered, because they went before the
      bearer was at the fire. 4 work parts were lost.
- **Measures (on / off):**

| Measure | On | Off |
|---|---|---|
| Bodies unburied at day 30 (sum) | 5 | 5 |
| Bodies unburied at day 60 (sum) | 17 | 18 |
| Resident-days | 12792 | 12804 |

  - Deaths on burial walks: none.
  - Work parts lost: 4.
  - The resident-day difference is seed 7015 alone (869 on, 881 off).

- **Reading.** Unmeasured: one firing in 16 pairs, no harm seen. The
  closeness bar stays at 25 (the lead, 2026-12-26).
