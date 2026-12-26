#!/usr/bin/env node
'use strict';
// The others act when your whole action is finished (wholeAction.js, game.js
// tbGo, 2026-12-24). A sim used to run the opening turns inside the call that
// built the fight, before the party had joined it.
// Usage: node scripts/godpath/test-whole-action.js [seed]
const fs = require('fs'), path = require('path');
const K = require('./lib'), T = K.reporter('whole-action');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

// Every Game function in the source that asks for one of these, by name.
const ASKS = /\b(tickAction|monsterTurn|tbGo|tbAfterPlayerAction|spendCombatAction|startCombat|startAlienCombat|startBetrayalCombat|startVillageUprising|strangerFight|npcBetrays|playerAttacks|endPlayerTurn)\s*(\(|\.(call|apply)\()/;
const HEAD = /^\s*(?:async\s+)?(?:(?:G|Game|g|gm)\.)?([A-Za-z_$][\w$]*)\s*(?:=\s*(?:async\s*)?function\b[^(]*\(|\((?:[^()]|\([^()]*\))*\)\s*\{\s*(?:\/\/.*)?$|:\s*function\s*\()|^\s*function\s+([\w$]+)\s*\(/;
const WORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'try', 'else']);
function askers() {
  const dir = path.join(K.ROOT || path.join(__dirname, '../..'), 'src/js'), out = new Map();
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.js') && !/^(app|playloop.*|debug-scenarios)\.js$/.test(f))) {
    let at = [];
    for (const raw of fs.readFileSync(path.join(dir, file), 'utf8').split(/\r?\n/)) {
      const m = raw.match(HEAD), deep = raw.length - raw.trimStart().length, name = m && (m[1] || m[2]);
      if (name && !WORDS.has(name)) { at = at.filter(x => x[1] < deep); at.push([name, deep]); }
      const line = raw.split('//')[0], rest = m && name && !WORDS.has(name) ? line.replace(name, '') : line;
      if (at.length && ASKS.test(rest)) out.set(at[at.length - 1][0], file);
    }
  }
  return out;
}

(async () => {
  const told = [], warn = console.warn; console.warn = (...a) => { told.push(a.join(' ')); };
  const G = await K.load({ seed }), found = askers(), auto = Object.keys(G).filter(n => G[n] && G[n].__whole).length;
  // The harness puts its own counters round a few (startCombat, sleep); round them again.
  G.wholeActions();
  const held = [...found].filter(([n]) => typeof G[n] === 'function' && !['tbHeld', 'tbBeginTurn', 'tbHostileTurn'].includes(n));
  const loose = held.filter(([n]) => !G[n].__whole);
  console.warn = warn;
  T.ok('setting them reads nothing that has not loaded', !told.some(t => /not loaded/.test(t)), told.slice(0, 2).join(' | '));
  T.ok('the scan finds them', held.length > 120, held.length);
  T.ok('everything of yours that can open a fight or spend your turn finishes first (add a missing one to ALSO in wholeAction.js)', !loose.length, JSON.stringify(loose));
  T.ok('they are set as the game loads', auto > 120, auto);
  T.ok('so do the ways into them', ['fightChoose', 'useAbility', 'standoffMove', 'heldAct', 'cellInteract'].every(n => G[n].__whole));
  const n = G.wholeActions(); T.ok('asked again, nothing is wrapped twice', G.wholeActions() === n && !G.startCombat.__whole.__whole, n);

  const s = () => G.state.scholar;
  const fresh = () => { G.tbfight = null; G.over = false; K.newRun(G); s().day = 12; s().mx = 4; s().my = 4; G.state.systemArrived = true; G.state.village.party = []; G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass')); };
  const people = () => G.state.village.roster.filter(x => x !== G.villagerId && G.npcAge(x) >= 18);
  let turns = [];
  for (const k of ['tbVillagerTurn', 'tbMonsterTurn', 'tbHostileTurn']) { const f = G[k]; G[k] = function (c) { const t = this.tbfight; turns.push({ key: c.key, round: t.round, order: t.order.slice(), who: t.fighters.map(x => x.key) }); return f.apply(this, arguments); }; }

  fresh(); const party = G.state.village.party = people().slice(-2); turns = [];
  G.startCombat('hushwolf');
  const f = G.tbfight, first = turns[0], opening = turns.filter(t => t.round === 1).map(t => t.key);
  T.ok('a pack opens before you', !!first && opening.length > 0, JSON.stringify(opening));
  T.ok('your party is in it before anybody\'s first turn', party.every(id => f.fighters.some(x => x.villagerId === id && first.who.includes(x.key))), JSON.stringify(first && first.who));
  T.ok('the order is drawn once', turns.every(t => t.round > 1 || t.order.join() === f.order.join()), JSON.stringify([first && first.order, f.order]));
  T.ok('and everyone ahead of you in it has opened, once', opening.join() === f.order.slice(0, f.order.indexOf('p')).join() && G.tbIsPlayerTurn(), JSON.stringify([opening, f.order]));

  // One action, whatever it is made of.
  const count = () => { turns = []; }, p = () => G.tbFighter('p'), foes = () => G.tbfight.fighters.filter(x => x.kind === 'monster' && x.alive && !x.fled);
  const strong = () => { for (const x of G.tbfight.fighters) x.hp = x.maxHp = 9000; };
  strong(); count(); let during = -1;
  G.tbHeld(() => { p().moveLeft = 0; p().acted = true; G.tbAfterPlayerAction(); G.tbGo(); during = turns.length; });
  T.ok('nobody acts while yours is running', during === 0, during);
  T.ok('and one round follows it, not two', turns.length > 0 && new Set(turns.map(t => t.key)).size === turns.length && G.tbIsPlayerTurn(), JSON.stringify(turns.map(t => t.round + t.key)));
  strong(); count(); let threw = false;
  try { G.tbHeld(() => { p().moveLeft = 0; p().acted = true; G.tbAfterPlayerAction(); throw new Error('mid'); }); } catch (e) { threw = e.message === 'mid'; }
  T.ok('an action that breaks after your turn is spent still leaves the others theirs', threw && turns.length > 0 && G.tbIsPlayerTurn());

  // A turn you lose whole.
  strong(); count(); const r0 = G.tbfight.round; p().stunned = 1; p().stunFull = 1;
  G.tbPlayerWait();
  const rounds = new Set(turns.map(t => t.round));
  T.ok('a turn lost whole passes to the next, and yours comes round again', G.tbIsPlayerTurn() && !p().acted && G.tbfight.round === r0 + 2 && rounds.size >= 2 && foes().length > 0, JSON.stringify([r0, G.tbfight.round, [...rounds]]));
  G.tbfight = null; T.done();
})().catch(e => { console.error(e); process.exit(1); });
