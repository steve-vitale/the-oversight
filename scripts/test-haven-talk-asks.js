#!/usr/bin/env node
// The evening's rarer asks (ledger C12, src/js/havenLife.js): the ones whose
// engine triggers did not come up in the play-loop bot's 60-day runs
// (evidence/2026-12-16/haven-life-coverage): kin and a village on the road,
// a link's demand, a war party, the Watchers, the national court, the
// relay's keeper and its scenes, and village justice.
// Each is staged as the engine leaves it pending, then proves on the real
// engine (shared harness) that the evening shows it with the classic card's
// choices and that answering calls the classic button's own function with
// that choice (the call goes through to the engine).
// Usage: node scripts/test-haven-talk-asks.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));

  // Record each call of a Game function (or of an object's method), and go
  // through to it. A throw from the engine on a staged state is recorded,
  // not hidden.
  const calls = [];
  function spy(obj, name, label) {
    const f = obj[name];
    obj[name] = function () {
      calls.push({ fn: label || name, args: [...arguments] });
      try { return f.apply(this, arguments); } catch (e) { calls.push({ fn: (label || name) + ':threw', args: [e && e.message] }); return null; }
    };
  }
  const ask = kind => (G.havenAsks() || []).find(a => a.kind === kind);
  function proves(kind, choice, fn, argOk) {
    const a = ask(kind);
    ok(kind + ': the evening shows it', !!a && a.choices.some(c => c.id === choice), JSON.stringify(a && a.choices.map(c => c.id)));
    if (!a) return;
    calls.length = 0;
    const r = G.havenAnswer(a.id, choice);
    const hit = calls.find(c => c.fn === fn);
    ok(kind + ': "' + choice + '" calls ' + fn + ' with it', !!hit && (argOk ? argOk(hit.args) : hit.args.includes(choice)), JSON.stringify({ r: r && r.ok, calls: calls.map(c => c.fn + '(' + JSON.stringify(c.args).slice(0, 60) + ')') }));
  }
  const ov = (G.state.otherVillages || []).find(v => v && v.id) || { id: 'v0', name: 'Emberhold' };

  // Kin and a village on the road (nomadDrive's own pending readers).
  const nd = G.nomadDrive;
  ok('the nomad drive is loaded', !!(nd && nd.changedTap && nd.villageTap));
  if (nd) {
    const pc0 = nd.pendingChoice, pv0 = nd.pendingVillageEncounter;
    nd.pendingChoice = () => ({ kinName: 'Ada Fenn', choices: [{ id: 'follow', label: 'Follow them' }, { id: 'stay', label: 'Stay' }] });
    spy(nd, 'changedTap', 'changedTap');
    proves('kin', 'follow', 'changedTap');
    nd.pendingChoice = pc0;
    nd.pendingVillageEncounter = () => ({ villageName: ov.name, moodLabel: 'wary', actions: ['trade', 'leave'] });
    spy(nd, 'villageTap', 'villageTap');
    proves('roadvillage', 'leave', 'villageTap');
    nd.pendingVillageEncounter = pv0;
  }

  // A link's demand.
  // (hierarchyState() is the links array itself; the evening reads Haven's
  // links through villageLinks, as the classic panel does.)
  const hs = G.hierarchyState ? G.hierarchyState() : null;
  if (Array.isArray(hs)) {
    hs.push({ id: 'link_test', kind: 'tribute', status: 'active', primary: ov.id, subordinate: 'haven', trust: 30, history: [], pendingDemand: { detail: 'They want 2,000 kcal by the new moon.' } });
    spy(G, 'answerDemand');
    proves('link', 'no', 'answerDemand', args => args[0] === 'link_test' && args[1] === false);
    hs.splice(hs.findIndex(l => l.id === 'link_test'), 1);
  } else ok('the hierarchy state is the links list', false, JSON.stringify(hs));

  // A war party, the Watchers, the national court.
  G.state.pendingRaid = { target: ov.id, fighters: [] };
  spy(G, 'answerRaid');
  proves('warparty', 'withdraw', 'answerRaid');
  G.state.pendingRaid = null;
  G.state.pendingGlobal = { day: G.state.scholar.day };
  spy(G, 'answerGlobalChoice');
  proves('watchers', 'decline', 'answerGlobalChoice');
  G.state.pendingGlobal = null;
  G.state.pendingNational = { shape: 'lead', led: true, villages: ['haven', ov.id] };
  spy(G, 'answerNationalChoice');
  proves('national', 'cold', 'answerNationalChoice');
  G.state.pendingNational = null;

  // The relay: its keeper, and a scene on the wires.
  G.state.pendingSwitchboard = true;
  spy(G, 'claimRelay');
  proves('relay', 'claim', 'claimRelay', () => true);
  G.state.pendingSwitchboard = null;
  const prs = G.pendingRelayScene;
  G.pendingRelayScene = () => ({ resolved: { sys: ['The wires hum with a question.'], choices: [{ id: 'listen', label: 'Listen' }, { id: 'cut', label: 'Cut the line' }] } });
  spy(G, 'relayAnswer');
  proves('relayscene', 'listen', 'relayAnswer');
  G.pendingRelayScene = prs;

  // Village justice: someone confronts you.
  const jp = G.justicePendingConfront;
  let first = null;
  G.justicePendingConfront = vid => { if (first == null) first = vid; return vid === first; };
  spy(G, 'justiceRespond');
  proves('justice', 'refuse', 'justiceRespond');
  G.justicePendingConfront = jp;

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
