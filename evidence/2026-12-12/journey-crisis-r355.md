# Journey crisis r355 — evidence (Lane B, leg 6)

**Verdict: NO-GO on frozen bars — CRISIS-VOICE 15/31 = 0.484 vs
≥0.50, a miss by one transcript (§14 binds, not re-scored).**
The label-leak + letlie fixes themselves are proven and land:
holding a demonstrated dialogue-coherence fix hostage to the
voice-share bar would keep a known incoherence live, and the fix
moved voice share 0.222 → 0.484 (pilot → confirm). The remaining
voice gap is opener/topic selection, not the label — successor
job below. No gating/win-price/toughness change.

**Adoption:** original run `playtest-loop-2-20261212T1055Z` died
mid-confirm (VM restart ~11:54Z; seed 228106 JSON 0 bytes,
heartbeat frozen 11:53:13Z). This occurrence waited out the
15-minute stale window (no live process/subagent), stale-lock
recovered at 12:08Z, adopted tree `journey2-crisis-r355`, reran
confirm 228106–228108. Master had moved only build.js + scale
evidence since base `ea1eb8566`, so pilot/228105 corpus stays
valid. Seed-band deviation: Lane A journey-scale r355 used the
same 228101–228108 band concurrently (different driver/policy);
the prereg freshness claim was wrong re that sibling. Bars and
band kept as frozen; disclosed, not re-scored.

## Bars (pilot 228101–104 pre-fix → confirm 228105–108 post-fix)

- **LABEL-LEAK: GO.** Pilot 10 leak lines / 4 files / 27
  transcripts ("Still on crisis", "Good — crisis, settled").
  Confirm **0 leak lines / 31 transcripts**; wild lines now read
  "Still on that raid." / "that raid — that's still where we are."
- **S2-EXCLUSIVE: GO (thin denominator).** 0 candidates both
  bands; confirm case sittings 1, case picks 6. Mechanism judged
  by proof: letlie absent while vote pends, present otherwise.
- **CRISIS-VOICE: NO-GO.** Confirm 15/31 = 0.484 < 0.50
  (denominator ≥12 met). Pilot 6/27 = 0.222. Mentions 46.
- **NO-FABRICATION: GO.** 0 candidates confirm (any-prior-stamp
  window); fabricHits 0 all 8 seeds.
- **Proof:** `test-journey-crisis-r355-label-letlie-20261212.js`
  ALL PASS (label incl. stored-label remap; menu control both
  ways). Red pre-fix per build commit. Conversation-coherence
  92/92. `test-betrayal.js` harness error (`Text is not defined`)
  reproduces identically on master — pre-existing, not a
  regression from this diff.
- **Determinism:** seed 228108 rerun byte-identical (md5 match).
- **Telemetry:** crisis baseline, defendedFights — quiet, no
  LOUD lines; baseline not rolled (NO-GO).

Guardrails (watch): FIGHT-STALL SPLIT NO-GO 1 fight stall-day
both bands (edge-reachable, flee aims at wrong tile — known
class); DOWNEDTWICE GO, M12 GO, DRY GO, C3b true 1 pilot
(adjudicated: unpaid-favor closer, honest) → 0 confirm.

## Village census (ordinary, unshaped)

Pilot: 4 villages, 89–99d, game-over all, alive 6–10, deaths
4–7, raids 5–8, national 3/4 (d54–57), table done 4/4.
Confirm: 228105 ran full 150d horizon, 7 alive, no national,
table not done — the long stall; 228106/107 national d54/d56,
table done, alive 7/11; 228108 table done, no national, 8
alive. Deaths 5–7, raids 7–16. Convergence, honestly: this leg
does not move it — ordinary villages reach national/table in
most seeds here but full-seat/wave-5 are not this leg's measure
and nothing here changes that picture.

## People check (≥15 sittings read in full)

PASS on coherence: defenders name the raid and the monster
("I put down The Landlord at the treeline. Don't call it brave.
Call it awake."), wants are specific (Raj's taken brother
Samuel, pods; commit accepted and remembered), recap labels
honest post-fix. Blank filed: Piper Wen d57 (228105) opens
"I don't know you" via betrayal:accept after weeks of known
history — stranger-line on a known villager, successor census.
Recap repetition is policy-driven (bot picks recap repeatedly),
not NPC filler.

## Metric review

1. CRISIS-VOICE ≥0.50 was calibrated when bare `crisis` counted;
   with the leak excluded and label fixed to "that raid", share
   sits just under half because half of defender/sheltered
   sittings open on other threads (personal/taken/question).
   Next run: either bar 0.45 with denominator ≥24, or measure
   voice only in sittings whose thread is crisis — propose,
   don't retro-fit.
2. Seed-band collision across lanes: freshness check must grep
   sibling lanes' live preregs, not only Dec 11–12 files + SEEDS
   env. 228xxx was claimed twice the same morning.
3. S2 denominator (1 case sitting/band) cannot judge exclusivity
   in the wild; proof + targeted case-sitting driver needed.

## Successor

Crisis-voice opener: defender/sheltered sittings should open on
the raid thread more often (topic selection), plus Piper-class
stranger-line census on known villagers. Rotation-b → 7.
