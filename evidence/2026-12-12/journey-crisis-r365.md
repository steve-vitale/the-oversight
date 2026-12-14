# Journey crisis r365 — evidence (Lane B, leg 6)

**Verdict: NO-GO on frozen bars — CRISIS-VOICE confirm 13/27 =
0.481 vs >=0.50 (miss by one transcript, §14 binds, not
re-scored); S2 1 candidate (adjudicated coherent, below).**
The stranger-line fix is proven and lands: holding a demonstrated
known-villager incoherence hostage to the voice bar would keep it
live. Crisis-voice displacement was adjudicated sitting-by-sitting
and is overwhelmingly legitimate people behavior — no priority
fix was invented. No gating/win-price/toughness change.

**Adoption:** rotation-b read 5, social r363 already merged;
coordinator stale-lock recovered, advanced 5->6, claimed lock
(see prereg). Base `3db16165d`. Pilot 249101-104 pre-fix,
confirm 249105-108 post-fix, DAYCAP=150, ordinary unshaped.

## Bars (pilot -> confirm)

- **CRISIS-VOICE: NO-GO.** Pilot 14/32 = 0.438; confirm
  **13/27 = 0.481** < 0.50 (denominator >=12 met), mentions 42.
- **STRANGER-LINE: GO.** Pilot census 0/32 transcripts, confirm
  **0/27**; mechanism deterministic in code and proof-pinned
  (below), so wild absence does not strand the fix.
- **LABEL-LEAK: GO.** 0 leak lines both bands (32/27 transcripts).
- **NO-FABRICATION: GO.** 0 candidates both bands; fabricHits 0.
- **S2-EXCLUSIVE: literal NO-GO, adjudicated coherent.** Confirm
  1 candidate / 1 case sitting / 3 case picks (249107 d17:
  investigate -> expose -> vote_guilty, same case, one sitting).
  Read in full: a sequential case flow, not the letlie-park-then-
  vote incoherence S2 exists to catch. Bar counted as missed;
  metric review proposes the corrected exclusivity shape.
- **Proof:** `test-journey-crisis-r365-stranger-line-20261212.js`
  red pre-fix (opener stranger serves 23/40 at d57 known,
  personal 11/11) -> green post-fix (0/40, 0/11; d2 first-sitting
  control still serves 16/40; fresh defended stamp still opens
  crisis/raid). Conversation-coherence 92/92.
- **Determinism:** seed 249108 rerun byte-identical (md5 match).
- **Telemetry:** crisis baseline, defendedFights — quiet, no
  LOUD lines; baseline not rolled (NO-GO).

Guardrails (watch): FIGHT-STALL pilot GO, confirm SPLIT NO-GO
1 fight stall-day (249108 d49, edge-reachable north/south, flee
aims at wrong tile — known class, r355 same); DOWNEDTWICE GO,
M12 GO, DRY GO both bands; C3b true 1 pilot (sickness-help
settled, honest) -> 6 confirm (debt-settled recap lines, favor
genuinely thanked/closed, repetition is bot recap policy —
adjudicated honest).

## Crisis-voice displacement adjudication (the leg question)

Every no-mention defender/sheltered sitting classified by the
speaker's own crisis stamps (driver snapshot, pre-sitting):
pilot 18 NO = 7 fresh-but-already-voiced (once-per-episode by
design — they already told you), 6 no fresh stamp (aged >4d or
sheltered fallback), 5 fresh-unvoiced displaced (bond proposal,
talk request + wound, grief seed, acute sick favor, sickness
favor seed). Confirm 14 NO = 2 voiced, 4 no-fresh, 8
fresh-unvoiced displaced — mostly unfinished-thread resume
(favor/debt/lately resumes 8-14 days old) firing in startConvo
ahead of convoOpening, plus talk request and recall questions.
Grief/table/severe sickness never needed forcing; naming/realm/
hunger lately rows were NOT the displacers. The one fixable
class — stale resume threads (10-14d) outranking a 1-2d raid
stamp — was only isolated in confirm, so fixing it now would
break the frozen confirm; filed as successor with mechanism.

## Stranger-line fix

characterGen talkTemplates stranger-class lines ("I don't know
you...", "Twelve strangers...") were sampled into the small-talk
opener pool and stored as personal talk lines with no day/
known-history gate (Piper Wen d57, r355). Fix: `convoFilter-
StrangerLines` gate in conversation.js — stranger-class lines
serve only on a first sitting within day 14; filtered at opener
pool, personal topic, and personal thread beat. [needs-eyes]
commit 4c042d156.

## Village census (ordinary, unshaped)

Pilot: 4 villages, 89-95d, game-over all, 8 alive each, raids
6-10, national 2/4 (d54/d60, global both), table done 4/4.
Confirm: 88-93d, game-over all, alive 6-9, raids 4-10, national
2/4 (d54/d64, global both), table done 4/4. Convergence,
honestly: ordinary villages here reach national/table in half
the seeds; full-seat/wave-5 are not this leg's measure and
nothing here moves that picture. Reachable/fun/winnable for the
leg: crisis content fires constantly (raids, musters, cases,
wound favors), defenders name the monster and the night, wants
are specific and remembered — winnable pressure is real but the
villages bend rather than break inside the horizon.

## People check (>=15 sittings read in full)

PASS. Defenders open on their night ("The raid. I put down Big
Big at the treeline. Don't call it brave. Call it awake."),
sheltered name the gorge ("3 still out there, gorging at the
treeline"), case flow reads as a moot, favor wants carry math
("0 liters, 8 people"), grief lately names the dead (Naomi,
Ethan, Lijun) instead of generic sadness. Recap repetition is
bot policy, not NPC filler. No stranger openings, no fabricated
shared history found.

## Metric review

1. CRISIS-VOICE >=0.50 denominator includes sittings where the
   crisis was already voiced (by design) or the stamp aged out;
   structural ceiling sits near half (r355 0.484, r365 pilot
   0.438, confirm 0.481). Next run: denominator = sittings with
   a fresh unvoiced stamp (the opener's actual decision), bar
   >=0.80 — propose, don't retro-fit. Coordinator froze the
   carried bar this run; it bound and missed.
2. S2 exclusivity should target letlie vs expose/vote (parking
   vs deciding), not expose->vote sequence, which is the case
   working as designed. Propose for next prereg.
3. Resume-vs-crisis priority is the real remaining opener blank:
   stale (8-14d) unfinished threads displace fresh raid stamps.
   Successor: fresh unvoiced defended/mustered stamp (<=2d)
   outranks resume threads older than the stamp; grief/table/
   talk-request/acute-need keep priority. Proof + fresh band.

## Successor

Crisis-voice resume priority (above) on a fresh band with the
revised denominator proposed in metric review 1. Rotation-b -> 7
(coordinator closeout).
