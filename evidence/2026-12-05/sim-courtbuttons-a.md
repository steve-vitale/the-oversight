# Mis-buttoned national courts — fix + proof (arm sim-courtbuttons-a)

Run: fleshout-20261205T0415Z (Loop A). Axis: scale-onramp.
Base 41a728df1. Canon: docs/CANON.md, docs/SCALE.md (five court shapes,
priced answers, REFUSE on every beat), sim-courtmail-a §Sense-test blank.
**Correctness fix, not a lever**: no sims, no corpus, no prices/gates/
defaults touched. app.js only; engine untouched.

## Defect map (before — worse than the brief said)
app.js branched the pendingNational card on `pn.led` only. The engine
(`answerNationalChoice`, hierarchy.js:2735) branches on `pn.shape` with
**else-fallbacks**, so wrong buttons were not rejected — they silently
landed each shape's third answer:

| Shape | Old buttons | What a click actually did |
|---|---|---|
| lead (led) | feast/host/cold | correct — but no REFUSE |
| conquest (**led=true**, hierarchy.js:2348) | feast/host/cold (First Court) | **any button → release**: all conquered links broken, realm dissolved, no national |
| belong | swear/serve/walk | correct — but no REFUSE; walk label hid that it refuses the scale permanently |
| covenant | swear/serve/walk (Binding) | swear/serve → **pool** (founding pour taken); walk → defer (correct by accident); pact unreachable; no REFUSE |
| trade | swear/serve/walk (Binding) | swear/serve → **bargain** (trust −5/−3); walk → defer (accident); sign unreachable; no REFUSE |

Verified empirically pre-fix on staged miniatures: conquest+feast →
`released`, 3/3 links broken; covenant+swear → national via pool;
trade+swear → national via bargain (tariff 1,000, trust cut). A human
player could not give the priced answer at three of five courts, and at
the Iron Court every visible button destroyed the realm while labeled
as a feast. REFUSE — offered in every staging narration — was on no card.

Sibling check: pendingGlobal (champion/feast/decline), pendingCounter,
pendingAccord, pendingRaid, and the per-link demand/defense/trade-call/
crisis/renegotiation cards are all single-shape; their buttons match
their engine answers. `pn.led` branching existed only here. No sibling
defect found. (Engine else-fallbacks remain a latent trap for any future
caller passing a wrong verb — documented, not changed: hardening
answerNationalChoice to reject unknown verbs per shape is a separate,
engine-side call.)

## Fix (app.js only)
New pure builder `nationalCourtCardHtml(pn)` beside `esc()`, branched on
`pn.shape` (legacy shape-less saves map led→lead / non-led→belong, the
staging defaults; unknown shape offers REFUSE only, since the engine
kills such a beat on any other answer). Render site calls it; click
handler unchanged (`data-national` → `answerNationalChoice`). Pool label
reads the live engine rate via `Game._leaguePoolRate()` (2,000, or 2,500
on counter terms) — existing engine data, no new exposure. Same card
chrome/classes, four wrapping buttons — one-screen mobile preserved;
knowledge-gating unchanged (card only exists when the beat is staged,
and scale beats are never knowledge-gated per SCALE.md).

Labels as rendered (sense-tested as a player — each names cost/terms):
- lead: `🍲 Feast the realm (5,000 kcal)` · `🏕️ Host the court (7 days)` ·
  `⚖️ Cold ink (tribute +10%)` · `🚶 Refuse the scale (permanent)`
  (first three byte-identical to before; refuse appended)
- conquest — "⚔️ The Iron Court: <names> kneel because they lost":
  `⚔️ Hold the yoke (tribute +10%, trust −12)` ·
  `🕊️ Show mercy (tribute 4,000 kcal/wk, trust +8)` ·
  `🕊️ Release them (realm dissolves, no national)` · refuse
- belong: swear/serve unchanged ·
  `🚶 Walk away (breaks the link, refuses the scale for good)` ·
  `🚶 Refuse the scale (permanent, link stays)` — walk vs refuse now
  distinguishable (walk breaks the link; refuse keeps it)
- covenant — "🤝 The Founding Council: <names> sit as equals":
  `🤝 Swear the war-pact (mutual defense, trust +8)` ·
  `🌾 Found the shared pool (every fire pours <rate> kcal now + weekly, trust +6)` ·
  `🚶 Walk for now (this offer waits 14 days)` · refuse
- trade — "📜 The Charter: <names> wait for Haven's seal — pooled
  routes, no mutual defense": `📜 Sign (1,000 kcal/wk tariff per route, trust +6)` ·
  `📜 Bargain for 1,500 (trust −5 if accepted, −3 if refused)` ·
  walk-14-days · refuse

## Proof
`scripts/test-courtbuttons-a.js` **31/31** (no corpus needed — deterministic
UI↔engine mismatch; passes as-is post-corpus). Method, honestly: app.js
is DOM-only, so the builder is extracted verbatim from source and eval'd
with stub name/rate lookups; rendered buttons are parsed, then each of
the 20 buttons (5 shapes × 4) is clicked against the **real**
`answerNationalChoice` on a staged miniature of its shape, asserting the
named effect (mercy: tribute 4,000 + conquered cleared; pact: warOath
with no pour; pool: pour landed; walk covenant/trade: deferred +14d, not
refused; belong walk: link broken + scale refused; refuse everywhere:
scaleRefused, links intact). Plus: lead labels byte-identical, pool rate
follows engine, legacy/unknown shapes, source pins (helper called, no
`pn.led` branch, click dispatch). Regression: test-courtmail-a 14/14,
`node --check` clean. No jest run (no __tests__ coverage of this surface;
proof is the instrument).

## Metric review
No metric: this is a correctness fix, judged by button↔engine agreement
(20/20 clicks land their named effect), not a lever with a GO bar.
Wall numbers unchanged by construction (no engine/sim change) — not
re-measured, deliberately.

## Blanks found
- Engine else-fallbacks in answerNationalChoice (and answerGlobalChoice
  decline-else) silently reinterpret wrong verbs; a per-shape verb
  whitelist would make future UI/policy bugs loud instead of destructive.
  Engine-side, separate arm.
- Court-silence voice (courtmail blank) untouched: pending court still
  never reminds. Separate blank.
- Phone tap verification of the four-button cards at 390×844 still owed
  ([needs-eyes] on the commit) — labels are long by design (cost named);
  wrapping follows the existing card pattern but Steve's eyes decide.

## Convergence
Converging: the human player's court answers now exist for all five
shapes. Scale-onramp NOT converged (national reachable in sims only via
gated policy answer; table/wins still 0).
