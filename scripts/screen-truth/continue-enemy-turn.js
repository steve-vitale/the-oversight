'use strict';
// A phone closes the game while an enemy's turn is being drawn (w16
// 2026-12-25). The fight is PREPARED; the turns run on the game's own timers,
// the save is the one the game makes as the page goes away, and Continue is
// pressed by touch. Every turn of the round is taken once: by whoever had acted
// before the page went, or after Continue. The moments between are walked one
// by one in scripts/godpath/test-continue-enemy-turn.js.
const { SCENES } = require('../screen-truth-check');
const watch = P => P.page.evaluate(() => {
  const G = Scattering.Game; window.acted = [];
  // Every loop hands a turn out through tbTakeTurn, which sends a villager on to
  // tbVillagerTurn: the turn is written down once, where it is handed out, and
  // a villager acting a second time inside it is written down as well.
  let turn = 0, inner = null;
  const T = G.tbTakeTurn, V = G.tbVillagerTurn;
  G.tbTakeTurn = function (c) { const was = inner; if (!turn) acted.push(this.tbfight.round + ' ' + c.key); turn++; inner = null; try { return T.apply(this, arguments); } finally { turn--; inner = was; } };
  G.tbVillagerTurn = function (c) { if (!turn || inner === c.key) acted.push(this.tbfight.round + ' ' + c.key); inner = c.key; return V.apply(this, arguments); };
});
const now = P => P.page.evaluate(() => { const G = Scattering.Game, f = G.tbfight; return { acted: acted.slice(), pending: f && f.pendingTurnKey, round: f && f.round, turn: f && f.order[f.turnIdx], order: f && f.order.slice(), dead: f && f.fighters.filter(x => !x.alive || x.fled).map(x => x.key), health: Math.round(G.state.scholar.health), mine: !!(f && !f.over && G.tbIsPlayerTurn()) }; });
for (const [name, told] of [['said', true], ['done', false]]) SCENES['left-on-enemy-turn-' + name] = async (P, t) => {
  await P.prep(G => { const s = G.state.scholar; s.health = 100; s.kcal = 2400; G.startCombat('hummice'); return true; });
  const mine = () => P.page.waitForFunction(() => { const G = Scattering.Game; return G.tbfight && !G.tbfight.over && G.tbIsPlayerTurn(); }, null, { timeout: 60000 });
  await mine(); await watch(P);
  await P.page.evaluate(() => { Scattering.ui.runCellAction(() => Scattering.Game.tbPlayerWait()); });
  await P.page.waitForFunction((told) => { const f = Scattering.Game.tbfight; return acted.length >= 2 && !!f.pendingTurnKey === told; }, told, { polling: 20, timeout: 30000 });
  // The state as the page goes: read by the last listener to run.
  await P.page.evaluate(() => { const G = Scattering.Game; addEventListener('pagehide', () => { const f = G.tbfight; sessionStorage.setItem('left', JSON.stringify({ acted, pending: f.pendingTurnKey || null, round: f.round, health: Math.round(G.state.scholar.health) })); }); });
  await P.page.reload();
  await P.page.waitForFunction(() => document.body && document.body.innerText.includes('New Expedition'), null, { timeout: 120000 });
  const left = await P.page.evaluate(() => JSON.parse(sessionStorage.getItem('left')));
  t('the page went away on an enemy\u2019s turn', left.acted.length >= 2, left);
  await watch(P);
  await P.tap('[data-load]'); await mine();
  const s = await now(P), all = left.acted.concat(s.acted);
  t('Continue: whoever was up next acts first' + (left.pending ? ', the one already named' : ''), s.acted.length > 0 && (!left.pending || s.acted[0] === left.round + ' ' + left.pending), { left, s });
  t('nobody\u2019s turn is taken twice', new Set(all).size === all.length, all);
  const owed = s.order.filter(k => k !== 'p' && !s.dead.includes(k)), took = all.map(x => x.split(' ')[1]);
  t('and nobody\u2019s is lost: everyone still in it acted before your turn came', owed.every(k => took.includes(k)), { owed, all });
  await P.shot('left-on-enemy-turn-' + name);
};
