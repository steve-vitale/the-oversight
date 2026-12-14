# sim-vetvoice-b — evidence (veterans-bind villager voice)

**Verdict: GO** (frozen prereg bars A–D, `sim-vetvoice-b-prereg.md`
51ea35007). The 199 pin now has a person's voice: when fewer than
two living wave-4 veterans hold the fifth draft shut, a living
villager names the bind at the morning briefing — count, demand,
who the one veteran is, remedy — first briefing under the bind,
then every 7 days. Default ON, [needs-eyes], `VETVOICE=0` opt-out.
Voice-only proven: paired trajectories byte-identical.

Band 114501–114508 fresh, competent verbatim, 150d death-aware,
substrate pinned both legs (standing199-b after-leg); before
`VETVOICE=0`, after default on. Base master `a7994b839`, lever
`198c6f11b`. 218 veterans-bound pin-days after (6/8 seeds pinned;
114501 alone 107 pin-days, standing 199 at horizon), 35 lines.

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| A fires/cadence | ≥1 line per seed with ≥7 vet-bound pin-days; on-pin; gaps ≥7d; ≤ceil(vb/7)+1 | 6/6 pinned seeds speak (16/8/3/4/2/2 lines); every gap exactly 7d; caps 17/8/4/4/3/3 never hit | pass |
| B names bind | truthful count/demand/remedy per line | 35/35 (34 snapshot-verified ±1d, 1 intra-day corroborated, below) | pass |
| C voice-only | paired identity + sayDiff = lines | deaths/standing/peak/maxWave/scaleRank/villageLost/gameDays/won/endReason/pinDaily byte-identical all 8 seeds; sayDiff = lines every seed (16/8/0/0/3/4/2/2) | pass |
| D silence | before 0 lines; fixture silent legs | before 0/218 pin-days; fixture released/armed-short/early/cadence/no-speaker/opt-out all silent | pass |

Proof `test-vetvoice-b.js` 60/60 pre- and post-corpus (staged
geared party, veterans sole bind; 0-vet, 1-vet named, co-bind
clause, cadence, silence legs, briefing hook, RNG neutrality:
main-stream draws identical with/without firing — say() and the
dedicated-stream speaker pick consume no main RNG).
`test-voiceless-a.js` 123/123 and `test-standing199-b.js` 35/35
re-run green; check-wired standing.js 0 unwired.

**Instrument bug, disclosed (standing199-b precedent):** first
analyzer pass read NO-GO on A/B/C — the driver marker regex
`/blooded fighters alive at once/` missed 1-veteran shape A
("one of the two blooded fighters the fifth draft waits for"),
undercounting lines (29 vs 35) while pinSays had captured every
line. Marker corrected in driver/analyzer/test, lines
reconstructed from pinSays, corpus untouched, re-judged GO.
Snapshot window widened to ±1 day in the analyzer: briefing fires
inside endDay, daily snapshot inside policy daily, so intra-day
kills/deaths make either neighbour the truthful frame. The one
line no snapshot can verify (114506 d63, "Casey did their
part…"): a monster died d63, raw standing jumped 195→220 into
d64, and the player died d64 — Casey was blooded and the pin
entered between snapshots; the line was truthful when spoken.
Bars' substance unchanged; the metric review below records the
definition fix for future voice arms.

## Sense-test (§4) — verbatim corpus lines

- 114501 d43 Lucas: "The fifth draft isn't waiting on food or
  walls. It's waiting on two blooded fighters alive at once, and
  not one of us has killed a fourth-draft beast yet. That's why
  nothing we build moves us."
- 114501 d106 Lucas: "Count us: Manuel is blooded, and that's the
  whole list — one where the fifth draft wants two blooded
  fighters alive at once. Somebody else has to kill a
  fourth-draft beast and come home. Then we're through."
- 114501 d141 Valeria: "…not one of us has killed a fourth-draft
  beast yet… And it isn't only that — only 4 of us carry a
  weapon, and it waits for 6." (co-bind clause honest; Manuel
  died ~d128 and the count honestly fell back to none)
- 114505 d62/d69/d76: Krzysztof → Tom → Petra named in turn as
  each blooded fighter died and another replaced them — the line
  tracks the village's actual grief, weekly, without repeating a
  dead name. This is the blank filled: a player on this seed
  learns exactly why standing is stuck and what would move it,
  from people, three weeks running.

Judgment: reads as people. No wave-5 title, no standing points,
no "199" — nothing a villager couldn't know. Weakness, audible:
speaker repetition on long pins (114506 Everton speaks 4/4;
114501 Valeria 5 of last 6 as the roster shrinks) and three
shapes rotating weekly for 107 days (114501, 16 lines) — cadence
sane, variety thin. Filed to sim-findings; not a bar failure.

## Wall numbers (both legs identical, by bar C)

National 0/8, table — (not observed), wins 0/8, wave-4 8/8,
wave-5 5/8, median survival 148d, villages lost 6/8. Two seeds
end pinned at 199 (114501/114502); two survive to 560/650
regional. Scale wall unmoved — this arm voices the wall, it does
not move it. Balanced panel (§15): not built — this driver has
no panel builder and prereg made the panel conditional on no new
machinery; paired byte-identity is stronger evidence for a
voice-only claim than a panel screen. Telemetry check is
coordinator closeout (recorder corpus, refusal expected as
standing199-b).

## Village assessment

114501 is the census story in one village: pinned d43–149,
zero veterans for 60 days, Manuel blooded ~d104, dead ~d128,
back to none, village lost at 199 — and now somebody says so
every week of it. 114505/114506 churn through single veterans
who keep dying before a second coexists (the deficit-1 trap).
114503/114504 never pin (early collapse / wave-5 without a pin
spell) and correctly hear nothing. Knowledge missing was never
tricks or gear on the pinned seeds — it was the second living
person, and now the village can say that out loud.

## Metric review (§14)

Bars held in substance; two instrument definitions were wrong:
(1) line-capture marker must cover every phrasing shape — future
voice arms should pin the marker in the proof test against all
shapes, not the shapes that happened to fire; (2) on-pin/truth
checks against daily snapshots need a ±1-day window (briefing vs
snapshot intra-day ordering), frozen that way next time. Neither
changed what GO means. Convergence: **converged** for this blank
(voice landed, cadence exact, identity proven); next blanks are
defer4 voice and speaker-rotation variety, both filed.

## Files

Prereg `sim-vetvoice-b-prereg.md` (51ea35007); lever+instruments
`198c6f11b` [needs-eyes] (standing.js `_standingVeteranVoice`,
game.js briefing hook, driver/analyzer/proof); corpora
`perseed-vetvoice-b-{before,after}/` (8+8); analysis
`vetvoice-b-analysis.json`. Findings appended to
hidden_files/sim-findings.md (fixed + defer4 + speaker variety).
No push/bump/merge/flip by worker — coordinator merges --ff-only,
merged locally pending ship.
