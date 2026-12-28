# Lane fights phone pass: C37, C38, C41, C42 (2026-12-28)

Trusted CDP touch at 390x736 and 390x844, the shared `scripts/lib/phone-touch.js`
(loopback server, no cache, no service worker, touch/coarse pointer). Script:
`c37-42-browser.js` here. Result: **70 passed, 0 failed** on the tree that
carries the two fixes below. Screenshots were inspected by eye; they stay on
the run machine (outside the repo), named `<scene>-<label>-<height>.png`.

Prepared scenes (labelled in the trace): day 30 with the System here (day 60
with every neighbour's adults gone for the Herald, as titan-alone-browser);
the held synergies, abilities, pantry, stranger, companions or plotters set
in state; the Herald's next move set to Second Omen; the known variant marks
the Herald slain in the codex (as fight-fixture `known`). After that, taps and
one swipe inside the opened You list only.

| Item | What the screen showed | Verdict |
|---|---|---|
| C37 | You > Synergies: "Sun Eater's Garden 🔥 40 kcal/day"; Tells (two human skills) shows no price | clear |
| C38 | Talk settled: "56 kcal of goods, a price you name and they take … They take it, and go." | clear |
| C38 | Talk choice said only "Call out before they reach you", then took goods | **fixed**: it now reads "…; if words won't do, 56 kcal of goods" for a holder whose stores cover it; nothing about whether the stranger is cruel |
| C41 | Unknown Herald: "It gathers itself for something. It feels like death." (no name: if you don't know, it doesn't show). Known: the original "TWO patches of sky go white … Split up" with the System's read of Second Omen; the fight holds more than 9 white squares | clear |
| C42 | First pass: a lone cue ("keeps checking the treeline") was the line shown, the tell hidden behind it | **fixed**: the pact is weighed before the cues and neither plotter gives a lone cue that day; the screen shows "👁 Carolina and Soo fall a few…" |

Harness note: a scripted drag that lifts while moving leaves a fling, and the
next tap only stops it (no click, as in any Chrome). The swipe holds still
before lifting; the You list then opened on the tap in 4 of 4 runs.
Browser emulation does not clear physical iOS/Android.
