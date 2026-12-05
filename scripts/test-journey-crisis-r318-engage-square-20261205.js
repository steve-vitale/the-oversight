#!/usr/bin/env node
// test-journey-crisis-r318-engage-square-20261205.js — PROOF
// (journey-crisis r318, C3b engageBeat hole).
//
// THE WILD FAILURE (r318 pilot, seed 14624 d32 sheltered sitting): a
// broken favor whose need was handled without the player. The repay
// opener surfaced it (engine flips broken -> acknowledged), the player
// picked the engage/help beat, and the NPC said: "Good. Then we're
// square. They look lighter for it." — three lines later the deflect
// beat contradicted it: "They won't forget. Debts unpaid just sit
// there." Handled-without-you is not settled-between-us (r298 fixed
// this in deflectBeat; engageBeat only guarded acknowledged+need-live,
// so acknowledged+need-resolved fell through to the square line).
//
// AFTER (the fix): engageBeat treats acknowledged exactly like broken
// (it IS the surfaced broken debt): live need -> "still open" pool,
// resolved-without-you -> the r250 resolved pool, never "we're square".
//
// FIXTURE: modeled on test-journey-crisis-r298-c3b-fix4-20261128.js
// (same harness, same planters). Broken forage_help, pantry stuffed
// rich so convoFavorNeedLive is false. Exits nonzero on failure.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

let fails = 0;
function check(id, ok, detail) {
  console.log(`  [${ok ? 'OK' : 'FAIL'}] ${id}${detail ? ' — ' + detail : ''}`);
  if (!ok) fails++;
}

async function freshGame(seed) {
  const { Game } = await loadGame({ seed, mode: 'test-engage-square-r318' });
  await setupGame(Game);
  const v = Game.state.village;
  const living = (v.roster || []).filter(id => String(id) !== String(Game.villagerId) && !((Game.getPerson(id) || {}).dead));
  return { Game, living };
}

function plantBrokenPantryFavor(Game, vid) {
  const v = Game.state.village;
  v.favorLedger = v.favorLedger || {};
  v.pantry = v.pantry || [];
  v.pantry.push({ itemId: 'test-feast-stock', name: 'test feast stock', kcalEach: 100000, units: 1 });
  const f = { id: 'favor-' + vid + '-test', vid, kind: 'forage_help', state: 'broken', short: 'the pantry run' };
  v.favorLedger[vid] = f;
  return f;
}

function stageRepay(Game, living, favorState) {
  for (const id of living) {
    const favor = plantBrokenPantryFavor(Game, id);
    if (favorState) favor.state = favorState;
    try {
      const r = Game.startConvo(id);
      const c = Game.convoGet(id);
      if (c && c.count != null && c.want && c.want.id === 'repay' &&
          c.want.favor && c.want.favor.kind === 'forage_help') {
        return { vid: id, c, favor: c.want.favor };
      }
      try { Game.endConvo(id, 'done'); } catch (e) {}
    } catch (e) { /* try the next villager */ }
  }
  return null;
}

(async () => {
  // --- Part A: broken -> acknowledged at opener, need resolved
  // without the player. engageBeat must not claim "we're square".
  {
    const { Game, living } = await freshGame(6318);
    check('A setup: living villagers exist', living.length > 0, 'living=' + living.length);
    const st = stageRepay(Game, living, null);
    check('A staged: a repay conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      check('A staged: need NOT live (handled without the player)',
        Game.convoFavorNeedLive(st.favor) === false, 'live=' + Game.convoFavorNeedLive(st.favor));
      check('A staged: favor flipped broken->acknowledged at the opener',
        st.favor.state === 'acknowledged', 'state=' + st.favor.state);
      const line = st.c.want.def.engageBeat.call(Game, st.vid);
      check('A1 acknowledged + resolved-without-you: engage never says "we\'re square"',
        !!line && !/we're square/.test(line), 'line=' + JSON.stringify(line));
      check('A2 acknowledged + resolved-without-you: engage names the broken promise',
        !!line && /pantry run/.test(line), 'line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  // --- Part B (control): fulfilled favor -> engage still thanks,
  // never the broken pool, never square.
  {
    const { Game, living } = await freshGame(6319);
    const st = stageRepay(Game, living, 'fulfilled');
    check('B staged: a repay conversation started', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const line = st.c.want.def.engageBeat.call(Game, st.vid);
      // The opener may flip fulfilled -> thanked; either way engage
      // must never serve the broken pool for a kept promise.
      check('B1 fulfilled/thanked: engage never serves the broken pool',
        !!line && !/Forget it|not asking again|still open/.test(line),
        'state=' + st.favor.state + ' line=' + JSON.stringify(line));
      Game.endConvo(st.vid, 'done');
    }
  }

  console.log(`\n${fails === 0 ? 'PASS' : 'FAIL'}: ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST-ERROR', e && e.stack || e); process.exit(1); });
