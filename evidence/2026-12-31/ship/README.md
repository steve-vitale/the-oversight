# Ship checks, 2026-12-31

Real observer-neutral balance proof refreshed on lead 9a125d644d (tile world, tile polish and the ship-regression fixes merged):

    node scripts/balance-panel.js --root . --seeds 7 --policies capable,risk-aware,socialite,winseek --days 150 --out D:/owtmp/ship1231b-neutral
    node scripts/balance-proof-update.js evidence/2026-12-31/ship/panel.json.gz

4 cases, 0 cached jobs. The neutral smoke proves observation, not balance.
