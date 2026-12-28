# Who comes up the road, at the play loop's fire (world lane, goal C7/C8, 2026-12-28)

Steve, 2026-12-28: "It's the new version, simpler than the original to access and play, but without losing and of the depth below the surface."

The classic Haven panel drew wayfarers (wayfarers.js `wayfarerHtml`) and visitors (betrayal.js `visitorHtml`: welcome, invite to stay, turn away, a trader's cart and his open appraisal, a scammer faced). The play loop had neither. They are now evening asks (havenLife.js `wayfarer`, `visitor`), drawn at the fire like every other ask, each choice running the classic button's own function (`wayfarerChoose`, `visitorInteract`, `visitorBuyWare`, `traderSell`). The Network's march (network-campaign.js `networkStatus`, the classic Table panel's line) is on the play loop's Table seat row.

## Proof

- Node: `scripts/test-haven-road-visitors.js` (17 checks), `scripts/test-haven-network-line.js` (4 checks); both on the quick list.
- Mutants killed: `haven-wayfarer-unasked`, `haven-visitor-unasked`, `haven-wayfarer-tell-leak`, `haven-visitor-ware-misrouted`, `haven-network-line-dropped`.
- Phone, trusted touch, prepared scenes labelled in the traces: `PLAYWRIGHT=<pkg> CHROME=<exe> node scripts/phone-road-visitors-browser.js --height 844` 22 passed, 0 failed; `--height 736` 21 passed, 1 failed (`trace-736.json`).
- Failing control `--control-unasked` (the two asks filtered out of havenAsks): the stranger's line is not at the fire (`control-unasked-trace.json`).

## Found, not fixed (not this lane's screen)

At 390x736 with the Table set early and six "Back someone for the Table" rows, the Table line's open panel pushes "Around Haven" under the bottom buttons. It does the same with the Network line removed (`--control-nonet`, `control-nonet-trace.json`), so it is the Table rows' length, not this change. The Table rows belong to the long lane (havenLife.js table/back rows, playloop.js stand lines).

## The bot

The play-loop bot (scripts/policies/playloop.js askChoice) answers the two new asks with the reference bot's own judgments (reference.js R46 meetTheRoad, R67) read off the card: taken in when the button says the pantry can carry them; a smooth talker whose tell shows sent away; fed, tended or traded with when the stores stay deep; a visitor welcomed when the welcome's 500 kcal is spare; otherwise turned away. The nofood arm answers none that cost Haven food.

## Rerun at 390x736 after merging lead/original-game (eefd81ad40)

- `--height 736`: 22 passed, 0 failed (`trace-736-rerun.json`, `rerun-network-table-736.png`).
- Check that failed before: "the Table line open fits one phone screen". "Around Haven" was below the fold.
- My change did not cause that failure. The control run with the Network line removed failed the same way.
- It passes now because of the knowing and long-game rounds merged into lead. With the Table line open, its rows scroll inside the opened panel (an explicitly opened list may scroll), and the page itself fits.
- No change of mine was needed.
