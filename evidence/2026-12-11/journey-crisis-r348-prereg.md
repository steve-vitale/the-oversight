# Journey crisis r348 — PREREGISTRATION (Lane B, leg 6) — frozen before play

**Run:** oversight-playtest-loop-2, `journey2-crisis-20261212T0300Z`.
**Base:** `9c3cf0f77`. Rotation-b read 6 (crisis); coordinator owns
rotation/lock/merge. Worktree `journey2-crisis`, heartbeat running.
**Canon read:** docs/CANON.md, docs/CONVERSATIONS.md,
docs/DISEASES.md (pools), docs/MONSTER-WAVES.md (siege section),
docs/MEASUREMENT.md §§9–15, r339 prereg + run note (direct
predecessor), r345 social run note (current substrate: national
3/4+3/4, table 8/8 ordinary).
**Convergence framing:** ordinary-play picture first; shaped results
never presented as convergence.

## Leg question (binding)

r339's filed blank, now the job: **CRISIS-VOICE was 0 mentions / 29
defender+sheltered transcripts** — people who bled at the door or
sheltered through a raid open conversations as if nothing happened.
Build crisis voice into defender/sheltered openings,
**perception-clean**: a villager names the crisis only from their
own stamped memory of living it — `defended` (fought at the door,
planted by resolveWildMonsterEncounter raid path), `mustered`
(sheltered behind the barred door, planted by shelter.js), or a new
`raid_heard` stamp for villagers present at Haven (not away, alive)
when the raid hit. Never roster/global knowledge; no fabricated
crisis when none happened; once per crisis episode per villager
(voiced flag on the memory entry); talk request / table / seed /
acute grief / acute bodily need keep opening priority above it.

Scope: raid/siege/muster voice. Disease/famine voice already has
outlets (outbreak lately kind, hunger want) — not rebuilt here;
people check still reads for them.

Interesting iff: pilot reproduces the blank (share well under bar),
fix moves it on confirm with 0 fabrication, OR any carried bar
misses, OR people check finds a worse coherence blank. Pilot
already at/above bar → document, no build (substrate moved).

## Pre-registered metrics (binding, §14)

- **CRISIS-VOICE (primary):** share of defender+sheltered
  transcripts containing ≥1 mention of
  raid/raids/raided/gorge/gorges/gorging/siege/besieged/crisis
  (word-boundary, case-insensitive — r339 regex unchanged).
  **Confirm bar: share ≥ 0.50** with denominator ≥ 12 transcripts
  (below 12: insufficient-data, named as such, never GO).
  Pilot is the before-read on identical instrument; no pilot bar.
- **NO-FABRICATION:** 0 defender+sheltered transcripts naming the
  crisis while the speaker held no crisis stamp
  (defended/mustered/raid_heard ≤7d before sitting; driver
  snapshots speaker stamps pre-sitting, analyzer cross-checks;
  candidates adjudicated in full — a mention from a legitimately
  perceived source the stamp missed is named, not silently passed).
- **S2-EXCLUSIVE:** 0 sittings with ≥2 distinct mutually exclusive
  case actions (expose/letlie/vote_guilty/vote_acquit, same case)
  accepted sequentially without consequence/refusal/ending;
  candidates adjudicated in full. **Denominator reported:**
  case sittings + case picks (r339 metric-review item).
- **FIGHT-STALL / SPLIT:** 0 stall-days (≥10 failed calls/day,
  fight/travel split as r339).
- **DOWNEDTWICE:** 0 duplicate groups; excluded multi-head lines
  counted/reported.
- **C3b-TRANSCRIPT:** 0 false settlements, 0 fabricated closers,
  adjudicated in full.
- **DRY** 0, **WRAP** 0 unmarked, **M12** 0, **fabricHits** 0.
- **GRIEF-RESUME:** generic resume lines counted + adjudicated;
  ≥1 empty/fabricated → fix decision.

A miss is NO-GO, never re-scored. Metric review section required.

## Policy (frozen)

- Pilot seeds **14701–14704** (Birmingham / Louisville / Richmond /
  Hartford), DAYCAP=150, death-aware (dead village +10d tail max),
  competent policy, ordinary unshaped villages. Confirm seeds
  **14711–14714** fresh (Providence / Buffalo / Rochester /
  Grand Rapids) — fresh-band confirm, because the fix adds a
  memory stamp at raid time (identical-seed confirm would compare
  against a pilot whose speakers lacked stamps the fix creates;
  fresh seeds judge the shipped behavior, pilot judges the blank).
- Freshness: whole-token grep `1470[1-4]|1471[1-4]` over all
  `evidence/*/*-prereg.md` — no hits; hidden_files prereg/forbidden/
  band files — no hits; no evidence filenames carrying the band
  (2026-12-11). Range mentions in recent preregs checked: none
  covering 147xx.
- Driver `scripts/journey-crisis-r348-20261211.js` cloned from r339
  driver, naming + ORIGINS for new band + two disclosed instrument
  additions: (a) pre-sitting speaker crisis-stamp snapshot
  (`crisisMem` on convosDriven), (b) read-only census convergence
  end-read (nationalLive/Day, globalLive, tableDone — context,
  never a bar). Analyzer cloned from r339 + CRISIS-VOICE share,
  no-fabrication cross-check, S2 case-sitting denominator. Bars
  otherwise unchanged.
- Corpus: hidden_files `evidence/2026-12-11/crisis-r348-pilot/`
  and `crisis-r348-confirm/` (per-seed JSON, transcripts, stderr,
  analyzer.log). People check hidden_files
  `evidence/2026-12-11/journey-crisis-r348-peoplecheck.md`:
  ≥15 sittings read in full across panels, defender/sheltered +
  case sittings prioritized; crisis lines sense-read (named
  sensibly, not templated spam; NPC wants something, options
  engage/deflect, endings resolve/plant/owe).
- If fix lands: proof `scripts/test-journey-crisis-r348-*.js`
  red pre-fix → green after, showing observable opener lines
  (defender / sheltered / raid-heard / no-stamp control /
  once-per-episode / priority yields), relevant regressions,
  `[needs-eyes]` (dialogue feel).
- Determinism spot-check: one confirm seed re-run, JSON identical
  modulo ms. Telemetry vs hidden_files
  `telemetry-baselines/crisis.json` (defendedFights); LOUD lines
  explained, baseline not rolled without verdict.
- Gating freeze stands; no win price / deed gate / toughness
  tuning. Perception law stands. Encounter-gear rule for any
  staged fixture. No telemetry swap. No bump/push (ship loop).

## Metric review (carried from r339)

1. DOWNEDTWICE exclusion: non-masking twice; retained, excluded
   lines still counted/reported.
2. C3b fabricated-closer bucket: manual adjudication; retained.
3. FIGHT-STALL probes-per-call: still owed (r318); report if
   stall fires, else remains filed.
4. Analyzer skip-empty guard: still owed; name any empty record.
5. Crisis-voice: measurement → binding bar this run (above) +
   no-fabrication guardrail. S2 gains case-sitting denominator.
