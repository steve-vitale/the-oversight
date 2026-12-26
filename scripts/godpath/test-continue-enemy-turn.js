#!/usr/bin/env node
'use strict';
// A phone can close the game at any moment, and the 30-second save and the save
// on leaving do not wait for your turn. For each moment of an enemy phase this
// saves there, throws the fight away, reads the save back and presses on as the
// title's Continue does, then compares with the same phase left alone: the same
// turns, each once, the same blows, and the same fight handed back to you.
// The dice are dealt afresh for each turn, so a load that draws one cannot
// change a blow: what differs is who acts, on what. Then what a fight remembers
// about itself, at its real endings: the titan you ran from, the second life you
// have spent, the ground the Moderator holds, the terms of a duel.
// Usage: node scripts/godpath/test-continue-enemy-turn.js [seed] [--scene name]
const fs = require('fs'), path = require('path'), K = require('./lib');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;
const only = process.argv.includes('--scene') ? process.argv[process.argv.indexOf('--scene') + 1] : null;

const people = (G) => G.state.village.roster.filter(x => x !== G.villagerId && G.npcAge(x) >= 18);
const you = (G) => G.tbFighter('p');
const SCENES = {
  'one beast': { start: G => G.startCombat('hushwolf', { pack: 1 }) },
  'a pack': { start: G => G.startCombat('hummice') },
  'reinforcements on the way': { start: G => G.startCombat('belltoad') },
  'a titan': { start: G => { G.titanAlone = () => true; G.startCombat(G.data.monsters.find(m => G.isTitan(m.id)).id); } },
  'a stranger': { start: G => G.startAlienCombat(G.apBuildFighter('howl', 6, 4)) },
  'one of your own': { start: G => G.startBetrayalCombat(people(G)[0], { aggressor: 'npc' }) },
  'an uprising': { start: G => { for (const id of people(G).slice(-2)) G.state.village.trust[id] = 80; G.startVillageUprising('you took from the stores'); } },
  'your next turn is lost': { start: G => G.startCombat('hummice'), ready: G => { you(G).stunned = 1; you(G).stunFull = 1; } },
  'you are bleeding and slowed': { start: G => G.startCombat('hummice'), ready: G => { G.applyStatus(you(G), 'bleed', { turns: 3 }); G.applyStatus(you(G), 'slow', { turns: 3 }); } },
  'an ally calls an extra turn': { start: G => G.startCombat('hushwolf'), ready: G => { G.commandAfter = 1; } },
  'the blow that ends you': { start: G => G.startCombat('hummice'), ready: G => { G.state.scholar.health = 1; you(G).hp = 1; you(G).speed = 0; let n = 0; for (const f of G.tbfight.fighters) { if (f.kind === 'villager') { f.alive = false; f.hp = 0; } else if (f.kind === 'monster') { f.mx = you(G).mx + [1, -1, 0, 0][n % 4]; f.my = you(G).my + [0, 0, 1, -1][n++ % 4]; } } }, ends: true },
  'the last foe falls on its own turn': { start: G => G.startCombat('hushwolf', { pack: 1 }), ready: G => { const f = G.tbfight; for (const m of f.fighters) if (m.kind === 'monster') { if (m.key !== 'm_0') { m.alive = false; m.hp = 0; } else { m.hp = 1; G.applyStatus(m, 'bleed', { turns: 3 }); } } }, ends: true },
  'the Moderator': { start: G => G.startCombat('moderator') },
};

// Modules keep the Math.random they loaded with: give them one they all share.
let dice = null, lent = null;
function shareDice() {
  const one = () => (lent || dice)();
  Object.defineProperty(Math, 'random', { configurable: true, get: () => one, set: f => { if (f === one) lent = null; else if (!dice) dice = f; else lent = f; } });
}
const deck = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let r = null;
const deal = (what) => { let h = seed >>> 0; for (const c of what) h = Math.imul(h ^ c.charCodeAt(0), 16777619); r = deck(h); dice = () => r(); };

const store = new Map();
globalThis.localStorage = { getItem: k => store.has(String(k)) ? store.get(String(k)) : null, setItem: (k, v) => { store.set(String(k), String(v)); }, removeItem: k => { store.delete(String(k)); }, key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };

(async () => {
  const T = K.reporter('continue-enemy-turn');
  shareDice();
  const G = await K.load({ seed }); lent = null; deal('load');
  // What Continue does is read from the title's own handler, not written again here.
  const app = fs.readFileSync(path.join(K.ROOT, 'src/js/app.js'), 'utf8');
  const line = app.match(/const f = Game\.tbfight, p = f && Game\.tbFighter\('p'\);\s*\n\s*(if \(f && !f\.over[^\n]+Game\.tbAdvanceAsync\(\);)/);
  T.ok('the title’s Continue restarts the turn it finds', !!line);
  if (!line) return T.done();
  const goOn = new Function('Game', `const f = Game.tbfight, p = f && Game.tbFighter('p'); ${line[1]}`);

  let rec = null; const queue = [];
  for (const k of ['tbVillagerTurn', 'tbMonsterTurn', 'tbHostileTurn', 'tbAlienTurn']) {
    const f = G[k];
    G[k] = function (c) {
      const mine = rec && c && !rec.inside;
      if (mine) { rec.inside = c.key; rec.turns.push(this.tbfight.round + ' ' + c.key); deal(rec.turns.join()); }
      try { return f.apply(this, arguments); } finally {
        if (mine) { rec.inside = null; if (G.commandAfter && c.kind === 'villager' && this.tbfight) { G.commandAfter = 0; this.tbCommandPlayer(c, 'Now'); } }
      }
    };
  }
  const bt = G.tbBeginTurn; G.tbBeginTurn = function () { if (rec) { rec.turns.push(this.tbfight.round + ' begin ' + ((this.tbCurrent() || {}).key)); deal(rec.turns.join()); } return bt.apply(this, arguments); };
  const wrap = G.tbRoundWrap; G.tbRoundWrap = function (f) { if (rec) { rec.turns.push('round ' + f.round); deal(rec.turns.join()); } return wrap.apply(this, arguments); };
  const dm = G.tbDamage; G.tbDamage = function (key, n) { const out = dm.apply(this, arguments); if (rec) rec.blows.push([key, n]); return out; };
  const end = G.tbEnd; G.tbEnd = function (how) { if (rec) rec.ends.push(how); return end.apply(this, arguments); };

  const real = globalThis.setTimeout;
  globalThis.window = { dispatchEvent() {}, addEventListener() {} };
  globalThis.CustomEvent = globalThis.CustomEvent || class { constructor(t, i) { this.type = t; this.detail = i && i.detail; } };
  globalThis.setTimeout = (fn) => { queue.push(fn); return queue.length; };

  // The fight as a player meets it. Left out: what only draws (whose name is lit,
  // the timer's own counters), where a mover started, which only trails it, and
  // which threat has been sounded: after Continue it is sounded once more.
  const DRAWN = new Set(['actingKey', 'asyncRunning', 'asyncGen', 'mdef', '_turnStartMx', '_turnStartMy', 'aggroFiredFor']);
  const plain = (x) => JSON.stringify(x, (k, v) => DRAWN.has(k) || v === null || v === false || v === 0 || typeof v === 'function' ? undefined : v && v.constructor === Object ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v);
  const at = () => { const f = G.tbfight, s = G.state.scholar || {}; return { fight: f && !f.over ? JSON.parse(plain({ ...f, fighters: f.fighters.map(x => ({ ...x, monsterId: x.monsterId || (x.mdef || {}).id })) })) : 'over', who: G.villagerId, health: Math.round((s.health || 0) * 1e6) / 1e6, kcal: Math.round((s.kcal || 0) * 1e6) / 1e6, yours: !!(f && !f.over && G.tbIsPlayerTurn()), over: !!G.over }; };
  // What a save cannot hold: a function, a Set, anything built by a class, a
  // loop, and a live object of the game's or another fighter: it would come
  // back as a copy that nothing else moves. mdef and the corpse are put back
  // by load(); aggroFiredFor is its own fighter's threat, remembered as sounded.
  const PUT_BACK = new Set(['mdef', '_deathCorpse', 'aggroFiredFor']);
  const unsavable = (f) => {
    const live = new Map(), out = [];
    const note = (x, at, deep) => { if (!x || typeof x !== 'object' || live.has(x)) return; live.set(x, at); if (deep) for (const k of Object.keys(x)) note(x[k], at + '.' + k, deep - 1); };
    for (const x of f.fighters) note(x, 'fighter ' + x.key, 0);
    for (const k of Object.keys(G.state)) if (k !== 'run') note(G.state[k], 'state.' + k, 3);
    for (const k of Object.keys(G.data)) note(G.data[k], 'data.' + k, 2);
    const walk = (x, at, over, top) => {
      if (typeof x === 'function') { out.push(at + ' is a function'); return; }
      if (!x || typeof x !== 'object') return;
      if (over.includes(x)) { out.push(at + ' is a loop'); return; }
      if (!top && live.has(x)) { out.push(at + ' is ' + live.get(x)); return; }
      if (!Array.isArray(x) && Object.getPrototypeOf(x) !== Object.prototype && Object.getPrototypeOf(x) !== null) { out.push(at + ' is a ' + x.constructor.name); return; }
      for (const k of Object.keys(x)) if (!PUT_BACK.has(k)) walk(x[k], at + '.' + k, over.concat([x]), false);
    };
    for (const k of Object.keys(f)) if (k === 'fighters') f.fighters.forEach(x => walk(x, x.key, [], true)); else walk(f[k], 'fight.' + k, [], false);
    return out;
  };
  const stop = () => { const f = G.tbfight; return !f || f.over || (G.tbIsPlayerTurn() && !queue.length); };
  const fresh = (bytes, key) => { queue.length = 0; G.tbfight = null; G._pendingPack = null; G.over = false; store.clear(); for (const [k, v] of bytes) store.set(k, v); return G.load(key); };
  const differ = (a, b) => { const bad = []; const go = (x, y, at) => { if (JSON.stringify(x) === JSON.stringify(y)) return; const o = v => v && typeof v === 'object'; if (o(x) && o(y)) { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) go(x[k], y[k], at ? at + '.' + k : k); } else bad.push(`${at}: ${JSON.stringify(x)} became ${JSON.stringify(y)}`.slice(0, 160)); }; go(a, b, ''); return bad.length ? bad.slice(0, 12).join(' | ') : null; };

  const begin = (name) => { queue.length = 0; G.over = false; G.tbfight = null; store.clear(); deal(name); K.newRun(G); const s = G.state.scholar; s.day = 12; s.knackChosen = true; s.mx = 4; s.my = 4; s.health = 100; s.kcal = 2400; G.state.systemArrived = true; G.state.village.party = []; G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass')); return s; };
  {
    begin('kinds'); G.startCombat('hushwolf', { pack: 1 }); queue.length = 0;
    const f = G.tbfight, loop = {}; loop.me = loop; class Thing {}
    const bad = { aFunction: () => 1, aSet: new Set([1]), aThing: new Thing(), aLoop: loop, aFighter: f.fighters[0], inside: { deep: [G.state.scholar] } };
    T.ok('the check for what a save cannot hold finds each kind, and nothing in a plain fight', !unsavable(f).length && Object.entries(bad).every(([k, v]) => { f[k] = v; const n = unsavable(f); delete f[k]; return n.length === 1 && n[0].includes(k); }), unsavable(f).join('; '));
  }
  const sizes = [];
  for (const name of Object.keys(SCENES)) {
    if (only && only !== name) continue;
    T.section(name);
    queue.length = 0; G.over = false; G.tbfight = null; G.commandAfter = 0; rec = null; store.clear(); deal(name);
    K.newRun(G); const s = G.state.scholar; s.day = 12; s.knackChosen = true; s.mx = 4; s.my = 4; s.health = 100; s.kcal = 2400; G.state.systemArrived = true; G.state.village.party = [];
    G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
    SCENES[name].start(G);
    for (let i = 0; i < 400 && !stop(); i++) { if (queue.length) queue.shift()(); else break; }
    if (!G.tbfight || !G.tbIsPlayerTurn()) { T.ok('the fight reached your turn', false); continue; }
    if (SCENES[name].ready) SCENES[name].ready(G);
    G.tbfight.id = G.tbfight.id || 'fight'; // fights between people start without one, and get one when read back
    T.ok('nothing in it is of a kind a save cannot hold', !unsavable(G.tbfight).length, unsavable(G.tbfight).join());
    const start = G.tbfight.fighters.filter(x => x.alive && !x.fled && (x.kind === 'monster' || x.kind === 'hostile')).map(x => ({ key: x.key, kind: x.kind }));
    const command = G.commandAfter, key = G.state.runKey;
    G.save(); const bytes = [...store];

    // Plays the phase from the same save. leaveAt: how many of the phone's
    // timers have run when the game is closed. Each turn has two: it is said,
    // then done.
    const play = (leaveAt) => {
      G.commandAfter = 0; if (!fresh(bytes, key)) throw new Error('the first save did not load');
      G.commandAfter = command; rec = { turns: [], blows: [], ends: [] }; deal(name);
      G.tbPlayerWait();
      let n = 0, saved = null;
      for (let g = 0; g < 400; g++) {
        if (n === leaveAt) {
          if (stop()) return null; // the phase was over before that
          const f = G.tbfight; saved = f.pendingTurnKey ? 'said, not done' : 'done, the next not said';
          const was = rec; rec = null;
          const ok = G.save(), left = [...store], more = G.commandAfter;
          if (ok !== true || !fresh(left, key)) return { saved, broke: 'save ' + ok };
          G.commandAfter = more; rec = was; goOn(G);
        }
        if (stop() || !queue.length) break;
        queue.shift()(); n++;
      }
      const out = { turns: rec.turns, blows: rec.blows, ends: rec.ends, ...at(), stuck: !stop() };
      rec = null; return { saved, n, out };
    };
    G.turnErrors = [];
    const alone = play(-1), kinds = { 'said, not done': 0, 'done, the next not said': 0 };
    const twice = play(-1);
    T.ok('the comparison repeats itself when nothing is interrupted', !differ(alone.out, twice.out), differ(alone.out, twice.out));
    // A person who attacks you takes their turn too (it stopped on an error once, on a phone only).
    const against = start.filter(x => x.kind === 'hostile').map(x => x.key);
    T.ok(`every foe still standing took a turn, and none broke off${against.length ? ` (${against.length} of them people)` : ''}`, start.every(x => alone.out.over || alone.out.fight === 'over' || alone.out.fight.fighters.some(f => f.key === x.key && (!f.alive || f.fled)) || alone.out.turns.some(q => q.endsWith(' ' + x.key))) && !(G.turnErrors || []).length, JSON.stringify([start.map(x => x.key), alone.out.turns, (G.turnErrors || []).slice(0, 2)]));
    let bad = null, held = 0;
    for (let at = 0; at < alone.n; at++) {
      const p = play(at); if (!p) continue;
      kinds[p.saved]++; held++;
      const d = p.broke || differ(alone.out, p.out);
      if (d && !bad) bad = `closed after ${at} of ${alone.n} (${p.saved}): ${d}`;
    }
    T.ok(`closed at ${held} moments (${kinds['said, not done']} with a turn said and not done, ${kinds['done, the next not said']} between turns), ${alone.out.blows.length} blows, ${alone.out.ends[0] || 'handed back'}: same turns, once each, same end`, held > 0 && !bad, bad);
    // Played on, to see what later turns put on it.
    let odd = [], most = 0;
    fresh(bytes, key); G.commandAfter = 0;
    const B = require('../lib/fight-choice-bot'), st = B.state({ committed: true }), f0 = G.tbfight;
    for (let i = 0; i < 40 && G.tbfight === f0 && !f0.over && f0.round < 9; i++) {
      if (!B.turn(G, st)) G.tbPlayerWait();
      for (let g = 0; g < 200 && queue.length && !stop(); g++) queue.shift()();
      if (G.tbfight === f0 && !f0.over) { odd = odd.concat(unsavable(f0)); most = Math.max(most, JSON.stringify(G.tbSignatureState(f0)).length); }
    }
    T.ok('nor after rounds of play', !odd.length, [...new Set(odd)].slice(0, 6).join('; '));
    sizes.push([name, f0.fighters.length, most]);
    if (SCENES[name].ends) T.ok('and it did end there', alone.out.fight === 'over', JSON.stringify([alone.out.ends, alone.out.health]));
  }

  // Close and Continue, whoever's turn it is.
  const again = () => { const key = G.state.runKey, ok = G.save(), left = [...store]; return ok === true && fresh(left, key); };
  if (!only || only === 'after') {
    T.section('what the fight remembers, at its real endings');
    begin('titan'); G.titanAlone = () => true;
    const tid = G.data.monsters.find(m => G.isTitan(m.id)).id;
    G.state.worldMonsters = []; const big = G.spawnWorldMonster({ id: tid }, G.map.px, G.map.py, { titan: true });
    G.startCombat(tid); const lifted = big && !G.worldMonsters().some(m => m.id === tid);
    const told = again(); G.tbEnd('fled');
    T.ok('a titan you run from after Continue is still in the world', !!lifted && told && G.worldMonsters().filter(m => m.id === tid).length === 1, JSON.stringify([!!big, lifted, told, G.worldMonsters().map(m => m.id)]));

    // Everything used once a fight, by its own rule: used, closed, tried again.
    // `older` is the same save as the game wrote it before it kept these marks.
    const older = () => { const key = G.state.runKey; G.save(); const st = JSON.parse(store.get(key)), t = st.run.tbfight; delete t.whole; for (const k of Object.keys(t.signatureState)) if (!/^(?:sig|fi|cx|ed|rr|ts|ni|sp|buf)[A-Z]/.test(k)) delete t.signatureState[k]; for (const m of t.fighters) if (m.modField) m.modFieldSet = {}; store.set(key, JSON.stringify(st)); return fresh([...store], key); };
    const beside = () => { const v = G.tbfight.fighters.find(f => f.kind === 'villager'); v.mx = you(G).mx + 1; v.my = you(G).my; return v; };
    const foe = () => G.tbfight.fighters.find(f => f.kind === 'monster' && f.alive), ready = () => { const p = you(G), f = G.tbfight; f.turnIdx = f.order.indexOf('p'); p.acted = false; };
    const heard = (re, act) => { let n = 0; const s1 = G.say; G.say = function (x) { if (re.test(String(x))) n++; return s1.apply(this, arguments); }; try { act(); } finally { G.say = s1; } return n > 0; };
    const ONCE = {
      'Rally': { go: () => { ready(); return G.tbPlayerRally() !== false && G.tbfight.rallyUsed === true; } },
      'the war cry': { go: () => { ready(); return G.tbPlayerWarCry() !== false; } },
      'the Iron Warden\u2019s step in': { set: () => { const h = G.hasEvoFlag; G.hasEvoFlag = function (x) { return x === 'intercept_ally' || h.apply(this, arguments); }; return () => { G.hasEvoFlag = h; }; }, go: () => heard(/step into the blow meant for your ally/, () => { you(G).hp = 100; G.tbDamage(beside().key, 5, 'bite', foe().key); }) },
      'Scar Tissue': { set: () => { K.giveAbility(G, 'survivor', { force: true }); }, go: () => heard(/refuse a new one/, () => { const p = you(G); p.hp = 30; for (let i = 0; i < 6 && p.hp >= 25; i++) G.tbDamage('p', 8, 'bite', foe().key, { undodgeable: true }); }) },
      'Ember Heart': { set: () => { K.giveAbility(G, 'ember_heart', { force: true }); }, go: () => heard(/EMBER HEART/, () => G.addHealth(-500)) },
    };
    for (const [what, o] of Object.entries(ONCE)) for (const [how, close, runs] of [['left open', () => true, false], ['closed and continued', again, false], ['closed by the game before this fix', older, false]]) {
      begin('once' + what); G.startCombat('hushwolf', { pack: 1 }); for (const f of G.tbfight.fighters) { f.hp = f.maxHp = 100; }
      queue.length = 0; const undo = o.set && o.set(); let one, two, threw = '';
      try { one = o.go(); T.ok(`${what}, ${how}: it opens`, close() === true); two = o.go(); } catch (e) { threw = e.stack.split('\n').slice(0, 2).join(' '); }
      if (undo) undo();
      T.ok(`${what}, ${how}: once and not again`, one === true && two === false, JSON.stringify([one, two]) + threw);
    }
    // Every ability the bearer can use on their turn: what the card offers after
    // using it is the same whether or not the game was closed in between.
    const off = [], used = []; const card = () => { ready(); return G.fightChoices().choices ? G.fightChoices().choices : G.fightChoices(); };
    const said = (l) => JSON.stringify((Array.isArray(l) ? l : []).map(c => [c.id, c.label, c.off || c.disabled || '', c.promise]));
    for (const a of G.data.abilities) {
      begin('ability' + a.id); if (!K.giveAbility(G, a.id, { force: true })) continue;
      G.startCombat('hushwolf', { pack: 1 }); queue.length = 0; if (!G.tbfight) continue;
      for (const f of G.tbfight.fighters) f.hp = f.maxHp = 100; foe().mx = you(G).mx + 1; foe().my = you(G).my;
      const mine = card().filter(c => c.id.includes(a.id + '.')); if (!mine.length) continue;
      deal(a.id); G.fightChoose(mine[0].id); queue.length = 0; if (!G.tbfight || G.tbfight.over) continue;
      used.push(a.id); const w = said(card()); if (!again()) { off.push(a.id + ' did not open'); continue; }
      const n = said(card()); if (w !== n) off.push(a.id + ': ' + w.slice(0, 200) + ' became ' + n.slice(0, 200));
    }
    T.ok(`${used.length} abilities used in a fight: the card offers the same after Continue`, used.length >= 15 && !off.length, off.slice(0, 4).join(' | '));

    // Every mark the code puts on a fight, by name, read from the source: none
    // needs to be named in the save, and a new one is in this list by itself.
    const src = fs.readdirSync(path.join(K.ROOT, 'src/js')).filter(x => x.endsWith('.js')).map(x => K.readSrc('src/js/' + x)).join('\n'), marks = new Set();
    for (const x of src.matchAll(/\b(?:tbfight|_f|_ff|f)\.(\w*(?:Used|UsedBy|Set|Owed|OwedV|Uses|Fired|Hold|Open|Behind|Busy|Refused|Taken|Said|Told|Announced))\s*(?:=(?!=)|\|\|)/g)) marks.add(x[1]);
    begin('marks'); G.startCombat('hushwolf', { pack: 1 }); queue.length = 0; const put = [...marks].filter(x => G.tbfight[x] === undefined); for (const x of put) G.tbfight[x] = 1;
    const back = again() ? put.filter(x => !G.tbfight[x]) : ['did not open'];
    T.ok(`${put.length} marks the code can put on a fight all come back, but the one that only runs now`, put.includes('rallyUsed') && back.join() === '_aegisBusy', back.join());

    // A fight saved by the older game, mid-turn, in every kind: it opens and goes on.
    const broke = [];
    for (const name of Object.keys(SCENES)) { begin('older' + name); SCENES[name].start(G); G.turnErrors = []; try { if (!older()) throw new Error('did not open'); goOn(G); for (let i = 0; i < 400 && queue.length && !stop(); i++) queue.shift()(); if (!stop() || (G.turnErrors || []).length) throw new Error('stuck ' + JSON.stringify(G.turnErrors).slice(0, 200)); } catch (e) { broke.push(name + ': ' + e.message); } }
    T.ok('a fight saved by the older game opens and goes on to your turn, in every kind', !broke.length, broke.join(' | '));
    begin('wall'); G.startCombat('hushwolf', { pack: 1 }); queue.length = 0; G.tbfight.terraform = { '1,1': 'warden_wall' }; older(); for (let i = 0; i < 4; i++) { G.tbfight.round++; G.tbRoundWrap(G.tbfight); }
    T.ok('a raised wall in it falls, and does not stand for good', !(G.tbfight.terraform || {})['1,1'], JSON.stringify(G.tbfight.terraform));

    begin('ember'); K.giveAbility(G, 'ember_heart', { force: true }); G.startCombat('hushwolf', { pack: 1 });
    G.addHealth(-500); const you1 = G.villagerId, first = G.state.scholar.health; again(); G.addHealth(-500);
    T.ok('a second life spent in this fight is still spent after Continue', first > 0 && first < 100 && (G.over || G.villagerId !== you1), JSON.stringify([first, G.state.scholar.health, G.villagerId === you1]));

    begin('moderator'); G.startCombat('moderator');
    const m = () => G.tbfight.fighters.find(f => G.modIs(f)), p0 = you(G); m().mx = p0.mx + 1; m().my = p0.my; G.modProjectField(m(), 2, 'mod_field');
    const was = G.modPlayerInField(m()), ok = again(); let is; try { is = G.modPlayerInField(m()); } catch (e) { is = e.message; }
    T.ok('the ground the Moderator holds is still held, and can be asked about', was === true && ok && is === true, JSON.stringify([was, ok, is]));

    begin('duel'); const them = people(G)[0]; G.remember(them, 'you_challenged', 'dared'); G.startBetrayalCombat(them, { aggressor: 'player' });
    const terms = JSON.stringify(G.tbfight.duel); again();
    T.ok('a duel is still a duel to the yield', !!terms && JSON.stringify(G.tbfight.duel) === terms, terms + ' ' + JSON.stringify(G.tbfight.duel));
  }
  globalThis.setTimeout = real;
  for (const [n, who, c] of sizes) console.log(`  size ${n}: ${who} in it, ${c} characters kept besides them`);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
