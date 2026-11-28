#!/usr/bin/env node
// test-landing-r297-withdrawn-favor-resolution-20261128.js — PROOF (journey-landing r297):
// A withdrawn favor resolved 'unresolved', contradicting the spoken text.
//
// BEFORE (wild evidence — journey-landing r297, seed 1422 day 9, Se-ah;
// seed 1428 day 11, Giulia): the follow-up opener settles the favor —
// "Never mind the food I needed — we got it handled. Thanks anyway." —
// the want never engages (stage stays 1, no commit menu exists because
// there is nothing to commit to), and endConvo records resolution
// 'unresolved'. The NPC says the need is handled; the record says it
// is unresolved. The census then counts the sitting as an orphan-shaped
// miss (r297 people check: strict orphans 2/36, both withdrawn).
//
// AFTER (the fix, convo-wants.js ask_favor defaultResolution): when the
// want's favor is in a settled state (moot/thanked/acknowledged/
// fulfilled) at close time, the resolution is 'handled' — the need is
// closed, not unresolved. resolve() already plants nothing for settled
// favors, so no dead ask is replanted.
//
// FIXTURE NOTES: staging clones the r247 settled-favor test
// (test-convo-settled-help-names-favor-r247-20261120.js, Part B): a sick
// need makes ask_favor selectable, the opener runs with a live favor
// attached at stage >= 1. Part A is the fail-before/pass-after core:
// on unfixed code the resolution is 'unresolved' and the check fails.
// Seeds: 5011–5013. Exit 0 = green, 1 = failure.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

let fails = 0;
function check(id, ok, detail) {
  console.log(`  [${ok ? 'OK' : 'FAIL'}] ${id}${detail ? ' — ' + detail : ''}`);
  if (!ok) fails++;
}

function plantSickNeeds(Game, living) {
  const v = Game.state.village;
  v.sick = v.sick || {};
  v.trust = v.trust || {};
  for (const id of living) {
    v.sick[id] = { daysLeft: 3, severity: 2, name: 'wound fever' };
    v.trust[id] = 30;
  }
}

async function freshGame(seed) {
  const { Game } = await loadGame({ seed, mode: 'test-withdrawn-favor-resolution-r297' });
  await setupGame(Game);
  const v = Game.state.village;
  const living = (v.roster || []).filter(id => String(id) !== String(Game.villagerId) && !((Game.getPerson(id) || {}).dead));
  return { Game, living };
}

// Stage an ask_favor sitting whose opener ran with a live favor attached
// (stage >= 1). Returns { vid, favor } or null. (r247 Part B pattern.)
function stageAskFavor(Game, living, used) {
  const v = Game.state.village;
  for (const id of living) {
    if (used.has(String(id))) continue;
    const sel = Game.convoSelectWant(id);
    if (!sel || sel.id !== 'ask_favor') continue;
    if (v.convoSeeds) delete v.convoSeeds[id];
    const r = Game.startConvo(id);
    const c = Game.convoGet(id);
    if (c && !c._resumedOnce && c.want && c.want.id === 'ask_favor' && (c.want.stage || 0) >= 1 && c.want.favor) {
      used.add(String(id));
      return { vid: id, favor: c.want.favor, open: r };
    }
    Game.endConvo(id, 'done');
  }
  return null;
}

function finalResolution(Game, vid) {
  const c = Game.convoGet(vid);
  return (c && c.want && c.want.resolution) || null;
}

(async () => {
  // --- Part A (core, fail-before/pass-after): favor settled (moot)
  // before close -> resolution must be 'handled', not 'unresolved'.
  {
    const { Game, living } = await freshGame(5011);
    check('A setup: living villagers exist', living.length > 0, 'living=' + living.length);
    plantSickNeeds(Game, living);
    const st = stageAskFavor(Game, living, new Set());
    check('A staged: ask_favor opener ran, favor attached (stage >= 1)', !!st, st ? 'vid=' + st.vid + ' stage=' + Game.convoGet(st.vid).want.stage : 'none staged');
    if (st) {
      Game.convoGet(st.vid).want.favor.state = 'moot';
      Game.endConvo(st.vid, 'done');
      const res = finalResolution(Game, st.vid);
      check('A1 withdrawn favor resolves handled', res === 'handled', 'resolution=' + JSON.stringify(res));
      check('A2 withdrawn favor does NOT resolve unresolved', res !== 'unresolved', 'resolution=' + JSON.stringify(res));
    }
  }

  // --- Part B (regression guard): live ask, favor still 'asked',
  // stage 1, never engaged -> still 'unresolved' (unchanged behavior).
  {
    const { Game, living } = await freshGame(5012);
    plantSickNeeds(Game, living);
    const st = stageAskFavor(Game, living, new Set());
    check('B staged: ask_favor opener ran, favor attached (stage >= 1)', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      Game.endConvo(st.vid, 'done');
      const res = finalResolution(Game, st.vid);
      check('B1 live unengaged ask still resolves unresolved', res === 'unresolved', 'resolution=' + JSON.stringify(res));
    }
  }

  // --- Part C (regression guard): stage >= 2 heard-but-not-committed
  // -> still 'stated' (the defaultResolution stage rule untouched).
  {
    const { Game, living } = await freshGame(5013);
    plantSickNeeds(Game, living);
    const st = stageAskFavor(Game, living, new Set());
    check('C staged: ask_favor opener ran, favor attached (stage >= 1)', !!st, st ? 'vid=' + st.vid : 'none staged');
    if (st) {
      const r = Game.convoTurn(st.vid, 'dlg:help');
      const c = Game.convoGet(st.vid);
      check('C0 engage moves stage to 2', (c.want.stage || 0) === 2, 'stage=' + c.want.stage + ' line=' + JSON.stringify((r && r.line) || ''));
      Game.endConvo(st.vid, 'done');
      const res = finalResolution(Game, st.vid);
      check('C1 heard-but-not-committed still resolves stated', res === 'stated', 'resolution=' + JSON.stringify(res));
    }
  }

  console.log(`\n${fails === 0 ? 'PASS' : 'FAIL'}: ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST-ERROR', e && e.stack || e); process.exit(1); });
