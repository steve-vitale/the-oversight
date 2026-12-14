# Journey crisis r348 — run note (Lane B, leg 6) — adoption finish

**Run:** `journey2-crisis-20261212T0400Z-adopt-r348` finishing the
orphaned 0300Z run (cancelled at cron timeout; coordinator
stale-lock recovery, heartbeat 03:34Z). Prereg:
`journey-crisis-r348-prereg.md` (915b10c59). Build: 89e82ef5e
(crisis voice in defender/sheltered openings from own
defended/mustered/raid_heard stamps) + 1394fd374 (crisis opener
above unfinished-business seeds after confirm1 NO-GO).
**Convergence first:** this leg does not move ordinary-play
convergence. Confirm2's four ordinary unshaped villages all
reached the table (tableDone 4/4, game-over d85–96) but **0/4
reached national** (nationalLive false, globalLive false on every
seed) — table without national is not a win picture, and a
dialogue-voice change was never going to move it. Pilot was 3/4
national, confirm1 2/4; the spread across 4-seed bands is noise,
not a trend, and none of it is shaped-band proof.

## Verdict vs frozen bars — NO-GO (guardrails), primary GO

| Bar | Pilot 14701–04 | Confirm1 14711–14 | Confirm2 14721–24 |
|---|---|---|---|
| CRISIS-VOICE share ≥0.50, denom ≥12 | 0/27 = 0 (blank reproduced) | 4/30 = 0.133 NO-GO | **13/24 = 0.542 GO** |
| NO-FABRICATION 0 | 0 candidates | 0 candidates | 1 candidate, adjudicated legit (below) |
| S2-EXCLUSIVE 0 | 0 (1 case sitting, 5 picks) | 0 (3 sittings, 19 picks) | **1 true violation** (1 sitting, 7 picks) |
| FIGHT-STALL/SPLIT 0 | 0/0 | 0/0 | **1 fight stall-day** / 0 travel |
| DOWNEDTWICE 0 dup | 0 | 0 | 0 (3 goes-down lines, 0 dup groups) |
| C3b 0 false / 0 fabricated | adjudicated clean | adjudicated clean | adjudicated clean (below) |
| DRY / WRAP / M12 / fabricHits | 0/0/0/0 | 0/0/0/**1** | 0/0/0/0 |
| GRIEF-RESUME | — | — | 0 generic resume lines (grep: where-were-we / pick-up-where / as-I-was-saying) |

A miss is NO-GO and is not re-scored (§14): **the run is NO-GO**
because two guardrails fired on confirm2. Both are in systems
this build did not touch (case voting in betrayal.js, oracle flee
geometry in an arena contest) and neither is caused by crisis
voice; re-rolling a third fresh band to chase guardrail luck
would be re-scoring by resampling, so it was not done. The
primary question the prereg asked is answered: crisis voice went
0/27 → 4/30 (seeds displaced the opener) → 13/24 after the
opener-priority fix, with no fabrication. **Build stays,
[needs-eyes]:** the prereg has no revert/enablement rule, the
change is dialogue-only, its own bars (share + no-fabrication)
passed, and reverting it for an unrelated flee stall would lose a
proven fix. Coordinator/Steve own the final call at merge.

Band freshness for 14721–14724 verified before the finisher ran
the missing seed: whole-token grep over evidence/scripts/docs
markdown + scripts JS found the band only in the declaring driver
(1394fd374). Confirm2 seeds 14721–14723 were already validly run
by the orphaned worker and were not re-run; 14724 was empty
(killed mid-seed) and was completed by the finisher (4m46s,
exit 0). Determinism spot-check: seed 14721 re-run — JSON
byte-identical, all 5 transcripts identical.

## Adjudications (full)

- **No-fabrication candidate (14722 d42, Diego):** mentions are a
  quoted unfinished-business seed — "We never did finish talking
  about crisis — that was 12 days back. 'Still thinking about the
  raid. I put down Chorus Line at the treeline…'" His stamps:
  defended d8/d21/d29, all voiced. The mention names a night he
  lived and previously voiced; the analyzer's ≤7d stamp window
  missed it because the quote is 12 days old. Legitimately
  perceived source, named per prereg — **not fabrication**.
- **S2 violation (14722 d10, case_2):** site → witnesses →
  investigate → moot called → investigate → **letlie** ("Say
  nothing. Watch your back.") → **vote_guilty** ("Counted."),
  same sitting, no consequence/refusal/ending between. True
  violation of the frozen definition. Root cause: `letlie` is
  offered whenever the case is open, including while
  `cs.trial.awaitingPlayerVote`; `letItLie` parks the case dormant
  but the trial vote stays offered and accepted. Fix shape (filed,
  not built — out of this run's prereg scope): suppress letlie
  while a trial vote pends, or clear the pending vote in letItLie,
  with a proof. This is the S2 family's first recurrence since
  r339 reported it clean on 3 case sittings.
- **Fight stall (14724 d52):** 10 failed fight calls, arena
  contest, player at (8,0) edge, focus_group + 3 eyes; geometry
  EDGE-REACHABLE on all four edges — "the flee aims at the wrong
  tile" (known r263/r274 class, key churn 1, flee fired 1, max
  stuck 3). Oracle-policy defect, untouched by this build.
- **C3b true bucket (3):** two are the player pick "We're square"
  which Darius explicitly rejects ("The promise died, not the
  need"; "file it away — unpaid, and counted"). 0 false
  settlements, 0 fabricated closers. The closer bucket's "Good —
  crisis, settled" is the label leak below, not a case settlement.
- **Confirm1 fabricHits 1** (14711 d52, Hlengiwe: "It's not going
  away, so we adapt… We've always done it.") — generic resilience
  line flagged by the fabric regex; no invented shared history in
  context. Confirm2 fabricHits 0.

## Village assessment (confirm2 census, plain words)

Four ordinary villages, all survived to the table at d85–96 with
5–9 people alive; none reached national. 14721: 9 alive (Darius,
Surinder, Felix, Ines, Sari, Devon, Vasyl, Naran, Valeria), 6
corpses, pantry 8,329 kcal — the healthiest village, still no
national. 14722: 5 alive, 9 corpses, pantry 0 — a village that
bled (three "a stranger" deaths d65–68) and starved its stores
empty yet still sat at the table. 14723: 8 alive, 9 corpses,
pantry 49,244 kcal — food-rich, people-poor. 14724: 8 alive, 5
corpses, pantry 36,581. Gorge pressure was real throughout: 209
gorge nights, 217,935 kcal gorged, 31 sortie fights across the
band. What is missing is not survival or food — it is the
regional→national link formation; every village ends at the
table short of national, which is the standing convergence wall,
unchanged by this leg.

## People check

18 sittings read in full (hidden_files
`journey-crisis-r348-peoplecheck.md`). Crisis lines are sensical
and perception-clean: defenders name their kill or their narrow
escape, raid-heard villagers list what still gorges and admit
checking stores, nobody claims a night they did not live. Wants
are concrete (forage partner, counted water haul), refusals and
broken promises have memory. Blanks filed: (1) raw thread label
"crisis" spoken as a topic noun ("Still on crisis", "Good —
crisis, settled") — top blank; (2) S2 letlie→vote incoherence
above; (3) raid-heard roster list with duplicate names ("The
Network Note, The Network Note; 5 still out there"); (4) monster
name grammar ("I put down boulder with opinions…").

## Reachable / fun / winnable (crisis leg)

Reachable: yes — raids, musters, sorties and defender/sheltered
sittings fire constantly in ordinary play (24 sittings, 31 sortie
fights, 209 gorge nights in 4 villages). Fun: the crisis voice
makes the morning after a raid feel lived-in; the label leak and
roster lists are the remaining immersion breaks. Winnable: this
leg neither helps nor hurts; villages reach the table but not
national, so the win chain still breaks upstream of anything
crisis dialogue touches.

## Tests / telemetry

- Proof `scripts/test-journey-crisis-r348-crisis-voice-20261211.js`
  green on HEAD (ALL PASS, ~5s; defender/mustered/raid-heard/
  no-stamp/stale/request-priority/away-stamp cases).
- `scripts/test-conversation-coherence.js` 92 passed / 0 failed
  (~9s). No root jest setup exists in this tree; two legacy
  conversation scripts (feel, topics, untouched since Oct) fail
  at harness setup (`npcIds` null village) on any code — named,
  not counted as regressions.
- Telemetry: `telemetry-check.js` vs crisis.json baseline,
  defendedFights, confirm2 per-seed glob — **quiet** (4 files, no
  large deviations). Baseline not rolled.

## Metric review

1. CRISIS-VOICE regex counts the bare word "crisis", and the
   thread-label leak puts that word in transcripts. Checked: all
   13 confirm2 mention transcripts also contain raid/gorging, so
   voice-only share is also 13/24 — the bar was not passed on
   label leak. Next run should still drop bare "crisis" from the
   regex (or fix the label first) so the metric cannot be gamed
   by the leak.
2. No-fabrication ≤7d stamp window false-flags quoted
   unfinished-business seeds older than 7d. Widen to "any prior
   voiced stamp for this speaker" or exclude quoted-seed mentions.
3. S2 denominator now reported (prereg item done): the violation
   rate is 1 in 1 case sitting this band — case sittings are rare
   (1–3 per band), so S2 needs case-rich bands to judge frequency;
   the defect itself is deterministic once moot+letlie+vote align.
4. FIGHT-STALL probes-per-call still owed (r318); the stall that
   fired is the known edge-reachable flee-aim class.
5. Analyzer skip-empty guard still owed — it crashed on the
   killed worker's empty seed14724.json before the finisher
   completed the seed. Name-and-skip empty records next touch.
6. Guardrail NO-GO on untouched systems: the frozen bars did
   their job (loud), but a dialogue run's verdict hinging on
   oracle flee geometry argues for splitting "build bars" from
   "substrate guardrails" in future preregs — proposed for next
   run, not applied here.

Convergence state: **parked** for this lever's question (answered:
voice works, share 0.542, no fabrication); run verdict NO-GO on
guardrails. Next crisis run: fix the "crisis" label leak + S2
letlie/vote exclusivity, then re-measure on a fresh band.
