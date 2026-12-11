# journey-succession r341 — run note (lane B, leg 7 SUCCESSION, adoption)

**Ordinary-play convergence first: the organic number did not move.**
This leg is a forced-kill / shaped regime (scripted expedition kill
at day 41 on seeds that reach it, competent-policy successor life);
it does not measure national standing or wins, and nothing here is
proof the game is converging in ordinary play. No game change landed
this run.

Prereg: journey-succession-r341-prereg.md (band 118701–118708,
EARLY_KILL_DAY=40, POST_DAYS=70, frozen bars binding). Base
`60f7b555e`; prereg commit `1dff0954e` (pre-rebase hash).

**Adoption:** original run `journey2-succession-20261211T2000Z`
died mid-seed-118708 (heartbeat stale ~20:42Z per coordinator;
118708 stdout 0 bytes, no tele file, transcripts only to d+7).
Stale-lock recovery by coordinator; adopted as
`journey2-succession-20261211T2200Z-adopt-r341`. Adoption re-ran
seed 118708 only, on the same pre-rebase code as seeds
118701–118707 (exit 0, anomalies 0), so the panel stays matched.
Pilot census covered pilot seeds 118701–118704 only (57 sittings =
13+15+11+18 transcripts; rows printed are the filtered interesting
subset). Full-band census + analyzer re-run by adoption
(`-census.txt`, `-analyzer.txt`).

## Verdicts (pre-registered)

- **Q1 mantle integrity: PASS, QUIET on the binding question.**
  MANTLE-FINE binding PASS: 18 bearer deaths, every one flipped
  same-day to a living successor, no skipped days (day-skips 0 on
  all 8 seeds), no double-mantle (2 held-briefly same-day cascade
  bearers on 118707, both flipped immediately). Successors playable
  through the sitting schedule: 114 sittings. Driver exit clean on
  all 8 seeds (118708 on adoption re-run), anomalies 0/8.
- **Q2 speak_back NV English-coaching: INSUFFICIENT-DATA — no fix,
  not re-scored.** 0 English-coaching sittings of **0 NV speak_back
  picks** in 4 NV sittings; frozen floor is picks <3, so the blank
  is neither reproduced (≥2) nor cleared. Supply-bound: the only NV
  speakers were Tashi (118703 stranger probe, Hindi, no interpreter)
  and Rosa (118704, Spanish, Carlos interpreting, 3 sittings);
  speak_back was never picked in any of the 114 sittings panel-wide
  (offer needs language exposure ≥3; neither NV speaker's tongue
  reached it in the driven schedule). Documented, next blank filed
  below. No code touched.
- **Q3 guards:** (a) engine-grief header read: 52 grief-live
  sittings, warm want-close 0, smiling-pool 0 — 0/0 holds.
  (b) NV English-closer sittings 0/4 — r333 verdict holds.
  (c) double-goodbye 1/114 (r333: 2/107), grief-live 0 — no return
  to stack levels. (d) mourning-by-name served (49 name-parameterized
  servings), LATELY-DISPLACER 0 (0/0 fired WIT sittings; witness
  supply zero panel-wide, REL-WITNESS INSUFFICIENT-DATA again).
  Analyzer guards: DRY-CENSUS PASS (0 dry), MOURN-EXHAUST PASS,
  REL-BOND PASS (3/3), REL-VETERAN PASS (3/3), HABIT-COLLISION
  PASS — **but MOURN-TEMPLATE binding FAIL**: one village-window
  repeat, `opener:dreamed` for August served to Greta d+3 and again
  to Oliver d+7 on 118701 ("I dreamed August was still here. Woke
  up angry at the dream. Stupid." verbatim in both mouths, 4 days
  apart, same village). Same-speaker repeats 0. This is a guard
  failure on the carried analyzer bar, reported as-is; fix scope
  this run was exactly one blank (Q2), so it is filed as the next
  succession blank, not fixed here.
- **Q4 people check:** full transcripts read (d+3/+7/+14 samples,
  all 4 NV sittings; no WIT sittings fired). Grief is named and
  specific: Devon d+3 (118708) — "Since Leo died... I keep
  expecting to see Leo at the fire. Stupid." then "We bury, we
  grieve, we keep going. There's no step four." Closers in grief
  sittings stay quiet ("They squeeze your arm once, and let you
  go."). NV sittings read human: Tashi's gesture walk to the tree
  line ("the silence is companionable"), Rosa met through Carlos
  translating ("You're a sun, thanks from the heart."). Two honest
  blemishes: (1) the dreamed-August repeat above — two villagers
  mourning in identical words is the one place the village sounds
  scripted; (2) Rosa's party name/role beats serve fluent English
  ("Roles. Not ranks — promises.") with no shown translation,
  unlike her NV lines where Carlos translates each one — an
  interpreter is present so the menu itself is legitimate (r333
  gate), but the beat never shows him carrying those words.
  Descriptive only; filed below.
- **Q5 census (plain words):** alive 7–10 per village at end,
  fallen 2–10, bearer deaths 1–5 (18 total; chain deaths beyond the
  first on 4/8 seeds), integration stage 3 everywhere, week-2
  dead-bearer mentions 4–9. Villages bend hard — 118701 lost five
  bearers and still ended with 7 alive — succession never breaks.

## Reachable / fun / winnable

Succession is reachable organically (organic first deaths on 4/8
seeds before the scripted kill; chain deaths on 4/8 beyond it),
the mantle pass is legible and same-day, and the successor's life
is textured (mourning by name, vouchers, inherited build, an NV
party member met through an interpreter). Fun: grief beats close
at the right temperature; the dreamed-line repeat is the one
audible seam. Winnable: not this leg's question, and this shaped
regime says nothing about it; no succession-side blocker found.

## Telemetry

2 LOUD, both the known SUM-vs-MEAN artifact, baseline NOT rolled:
`deaths.bearer` baseline 7.6 -> current 18 (sum over 8 files;
per-seed mean 2.25), `census.fallen` 14.3 -> 35 (mean 4.375).
Only those two fire because the tool's swing rule needs baseline
≥5. Full output in `journey-succession-r341-telemetry.txt`.

## Metric review

- Q2's insufficient-data floor did its job: 0 picks cannot be
  re-scored as a pass. But note the supply problem is deeper than
  roster luck — speak_back was picked 0 times in 114 sittings of
  any kind. The offer gates on language exposure ≥3, and the
  driven schedule (d+3/+7/+14 sittings, listen picks) does not
  build exposure fast enough for a fresh NV speaker. Next attempt
  at this blank needs either a driver that deliberately builds
  exposure (repeated listen/speak sittings with one NV villager)
  or a staged fixture — another passive fresh band will likely
  starve the same way. Do not lower the <3 floor.
- Engine-grief header instrument: 52 sittings judged 0/0, proxy
  counts alongside (grief smiling 5, want-close 0) — keep judging
  on the header read.
- MOURN-TEMPLATE village-window discipline failed once in 49
  servings (r333 passed). One repeat is a seam, not a collapse;
  next succession run should carry it as a named watch with the
  same analyzer bar, and fix only if it recurs.
- REL-WITNESS supply: zero witnessed person corpses panel-wide
  (27 person corpses, 0 witnessed) — the positive arm remains
  unmeasurable in this regime; staging design, not the game, is
  the open question.
- Next succession blanks, in order: (1) mourning-shape
  village-window repeat (dreamed-August, 118701); (2) speak_back
  NV coaching, with an exposure-building driver; (3) party
  name/role beats in interpreter sittings should show the
  interpreter carrying the words (descriptive, Rosa 118704).

## Closeout (adoption scope)

Evidence + this note committed in the worktree only, branch
rebased onto master `eaa0ef3fd` before committing (evidence was
generated on base `60f7b555e`; rebase moves only the prereg
commit). No fix, no proof test (Q2 insufficient-data), no bump /
push / merge / release / rotation — coordinator owns closeout.
