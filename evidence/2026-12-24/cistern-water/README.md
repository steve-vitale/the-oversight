# Cistern water: 16 pairs on 80301-80316 (registered 2026-12-24, before any run)

Registered by w8 on agent/w8-cistern-water before any run. The lead's order:
"16 pairs: base / game / game + bot. Put the hauler change in as a fourth
arm. Measure bearer thirst deaths, sick days from risky water (bearer and
residents), and lost Havens. A 64 only if something moves."

Seeds 80301-80316 were checked unused in docs/ and in the evidence READMEs.

## Arms

| arm | root | what it is |
|---|---|---|
| base | 492ed13d6d | lead/next as of the comparison |
| game | 91b7893719 with the hauler hunk (21c326aea3, game.js) reversed, PL_NOCREEK=1 | the creek rows and the shared cup dose; the bot never presses them |
| bot | the same root, without PL_NOCREEK | the playloop bot drinks creek water at bed when Water is under 30 and it has no bottles (b3a0a0f140) |
| haul | 91b7893719 | plus the cold-hearth hauler (21c326aea3) |

The bots are playloop (all four arms) and capable-answers (base, game and
haul; it presses no creek row, so its bot arm would equal game). Runs are
120 days, SIM_LANDING=varied, ARM=none.

The observer is scripts/hprobe8.js, the same file in every root. Its water
block is read only. It was checked neutral against hprobe2 (79307, 40 days)
and against the 79901-screen output (79906 and 79915).

## Measured, per arm, paired by seed against base

These come with paired 95% bootstrap intervals:

- lost Havens
- resident-days
- bearer thirst deaths (cause dehydration), per run and per 1,000 bearer-days
- sick days from risky water:
  - bearer gut-rot days;
  - resident gut-rot days, per 1,000 resident-days.
- mornings with only creek water and no wood
- creek drinks pressed, and creek drinks refused
- cold-hearth redirects (haul arm), and all cistern redirects

## Reading

Harm means either of these:
- the interval for lost Havens lies wholly above 0;
- the interval for resident-days lies wholly below 0.

The lead's merge order: cistern-water first if its pairs show no harm. A 64
follows only if something moves.
