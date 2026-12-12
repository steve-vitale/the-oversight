# sim-tradeprice-b — evidence (price-aware trade/hawker accept + deliberate initiation)

Loop B arm sim-tradeprice-b, run fleshout-loop-b-20261212T0830Z,
0630Z blank 1. Prereg `sim-tradeprice-b-prereg.md` committed
`9a291635b` BEFORE corpus; lever+instruments `8e056550c`.
Base `e412e6299`. Policy-only (`scripts/policies/competent.js`,
not loaded by `index.html`): **no `[needs-eyes]`** either way.
No canon doc covers trade/hawker pricing (stated in prereg).
Heartbeat attempts failed on registry lock (>120s at start,
30s timeout on retry); noted, not blocking.

## Verdict: NO-GO, killed-at-pilot — SUBSTRATE-INSUFFICIENT

Pilot 8 paired seeds 217101–217108, risk-aware, 120d
death-aware win-truncated, shipped-default substrate exactly
as stackflip prereg (ROLEFIT/ROLEVACANCY and all conversation
gates UNSET both legs, labels `null`, `env -i`, census ON,
capture cap 250,000, substrate pins byte-preserved). Sole
variable TRADEPRICE unset (control) vs `=1` (treatment).
Confirm 217109–217116 NOT run: pilot extension missed on the
pool itself. **TRADEPRICE stays opt-in `=== '1'`, no flip**
(frozen enablement rule). Convergence: **killed-at-pilot**.

| Frozen bar (pilot extension) | Bar | Control | Treatment | |
|---|---|---|---|---|
| Terms laid out | ≥6 | 0 | **0** | MISS |
| Accepted deals (trade_yes+hawker_yes) | ≥3 and > control | 0 | **0** | MISS |
| Successful deals | ≥2 | 0 | **0** | MISS |
| Initiation offered (picker-seen) trade / hawker | census | 0 / 0 | **0 / 0** | pool absent |
| Initiation taken trade / hawker | census | 0 / 0 | 0 / 0 | |
| Yes / no by kind | census | 0/0, 0/0 | 0/0, 0/0 | |
| Knowledge levels gained / kcal spent / wares | secondary | 0 / 0 / 0 | 0 / 0 / 0 | |
| Filler share | ≤ control +3pp | 10.96% | 10.96% | pass (identical) |
| Guardrails | prereg §5 | — | all hold (identical legs) | pass |
| Validity / residual / coverage | clean / 0 | clean | clean | pass |

The legs are **byte-identical in every judged number**
(4,828 convoTurns each, same choice census, same wall):
the lever never fired because its initiation verbs never
reached a menu the picker saw. Per the frozen
insufficient-pool rule this is substrate-insufficient NO-GO,
the initiation census is the finding, and the run is never
re-scored. Analyzer: `tradeprice-b-pilot-analysis.json`;
selftest 39/39 with broken controls (insufficient pool,
accepted miss, success miss, filler, deaths, validity
labels, equivalence divergence).

## Wall (shaped substrate — NO organic-convergence claim)

Both legs identical, pilot 8: **national 8/8, table offered
8, sat 8 (full 1, lesser 7), wins 8/8, wave-4 8/8, wave-5
5/8, median survival 91.5d, lost 0, deaths 752 pooled
(94.0/run, player-flagged 16), second-link 8/8, post-first
raise accepted 31 = 31.** Per-seed days 89–97, all won,
deaths 51–154/seed (expedition + villager combat dominate).
These are substrate-pinned risk-aware villages; nothing here
says ordinary play converges.

Panel (§15, attached `tradeprice-b-panel.md`): 8 paired
cases, every observed delta 0, `no_material_signal` on all
observed metrics; compare status `review_required` is the
8-case screen label, not a regression. Telemetry vs
scale-wall baseline attempted; recorder refusal verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." Baseline NOT rolled.

## Autopsy — initiation binds three gates before the score

The price-aware accept half is proven in isolation (proof
59/59: affordable accept, hungry/poor decline, trust accept,
knowledge-surplus accept, steep/duplicate decline, hidden
ware-truth never read, raise/ans never displaced, staged
geared-scholar-with-party fixture). It simply never met a
live offer in 16 pilot runs. Why, in order:

1. **Discovery gate (trade).** `trade` is offered only to
   knowledge traders with tradeable plants once
   `hasDiscovered('trade')` or `traderMentioned`. Discovery
   itself is only granted by completing a trade
   (`discover('trade')` in `tradeKnowledge`) — a bootstrap
   loop — so the mention seed is the only door. The seed
   fired (unfinished-trade resume lines in 217103/217106/
   217107, quoted below), setting thread `trade` +
   `traderMentioned`, but the verb then competes inside
   menus owned by wants/questions/resume beats.
2. **Menu ownership + resume strip.** Focused/owned menus
   (pending question, want stage, grief, resume-owns) strip
   or crowd out pivots; `finish()` explicitly strips
   `trade|hawker` under resume-ownership. The trader pitch
   becomes an unfinished-topic debt ("We still owe trading
   knowledge a proper ending") that itself keeps the verb
   stripped — the pitch creates the condition that blocks
   the transaction.
3. **Paging shortcut.** Trade/hawker rank 3 in menu paging;
   the TURNPICK page-1 shortcut (score ≥68) takes a strong
   page-1 pick without paging, so later-page verbs are
   never picker-seen. Recorder offered-union is picker-seen
   by design, so "offered 0" means exactly that.
   Hawker additionally needs tradeSpirit ≥1 (entrepreneurial
   / merchant-occupation / bold-rolled): staged probe seed
   217101 roster had 2 knowledge traders, 0 hawkers; with
   mentions forced and threads cleared, trade/hawker DO
   reach page 1 — the verbs exist, the sittings never stage
   them.

Historical pool (3 trade initiations / 32 predecessor runs,
0 yes/no) was the warning; score 62 cannot multiply a pool
that menu ownership zeroes. A successor must attack staging
(mention → verb guaranteed next sitting with that trader;
resume strip exempting the owed trade verb; shortcut paging
past earned verbs), which touches conversation.js — Loop A
territory this run, and a new prereg, not a re-tune here.

## Village assessment + sense

Villages thrived on the shaped substrate (8/8 national,
8/8 wins, median 91.5d) and died the usual shaped deaths
(expedition 31–98/seed, villager combat 26–51/seed); nobody
thrived or died because of trade — there was none. The
blank filled is the picker half (deliberate price-aware
yes/no + initiation score, opt-in, proven); the blank
documented is staging: traders pitch and never transact.
Sense quotes (treatment = control, identical sittings):

> "We never did finish talking about trading knowledge —
> that was 11 days back. Still on your mind? '...I should
> say, I trade in what I know. My knowledge for yours. Or
> food, if you're short on secrets.' We still owe wanting
> to survive, whatever it takes a proper ending, too."
> (217106 d26)

> "Hah. We never finished talking about trading knowledge —
> we wandered off it, 2 days back. '...I should say, I
> trade in what I know…'" (217107 d34, repeated d51)

That reads robotic in exactly the flagged way: a merchant
who re-pitches the same line as unfinished business for
weeks and never lays out terms. A person who said that
would, next sitting, name a plant and a price. Refusal
spam within bar (senseRefusal pass both legs).

## Metric review (§14)

Accepted-deals + terms-laid-out measured the right thing:
they exposed that the binding constraint is staging, not
acceptance, and the insufficient-pool rule prevented
re-scoring a zero pool as a price-rule verdict. Terms
denominator (initiation taken with pending set) vs
initiation offered: both were 0, so no distinction was
testable; keep both in any successor. The price thresholds
themselves remain unjudged in the field — proof-only —
and must not be cited as field-validated. Next run should
pre-register staging (terms laid out per trader-mention)
as primary, with this arm's accept rule as the carried
second half.

## Findings lines for coordinator

- [open] 2026-12-12 — conversation/trade — trader mention
  seed sets thread+traderMentioned but the trade verb is
  then stripped/crowded by want/question/resume menu
  ownership (resume strip names trade|hawker); pitch becomes
  unfinished-topic debt, terms never laid out (0 offered /
  4,828 turns pilot, sim-tradeprice-b). Successor: staging
  arm (mention→verb guarantee / resume-strip exemption),
  conversation.js, new prereg.
- [open] 2026-12-12 — conversation/paging — TURNPICK page-1
  shortcut (≥68) never pages to rank-3 earned verbs
  (trade/hawker); picker-seen offered pool is zero even
  when full menu would list them (sim-tradeprice-b autopsy).
- [open] 2026-12-12 — trade/hawker — TRADEPRICE price-aware
  accept proven in isolation (59/59) but field-unjudged;
  stays opt-in, do not flip without a staged-pool corpus
  (sim-tradeprice-b).

## Proofs

- `scripts/test-tradeprice-b.js` 59/59 (gate spellings
  OPT-IN named, exact-old decline-always, initiation 62,
  frozen thresholds both kinds, hidden-truth source check +
  staged fair/steep ware, fail-open, raise/ans, no RNG,
  encounter-gear fixture, analyzer selftest child).
- Analyzer `--selftest` 39/39.
- Inherited: `test-acceptration-b.js` 6352/6352,
  `test-stackflip-b.js` 51/51, `test-roletrim-b.js` 67/67.
- Corpus: `perseed-tradeprice-b-{before,after}/` pilot 8+8;
  confirm band 217109–217116 unspent.
