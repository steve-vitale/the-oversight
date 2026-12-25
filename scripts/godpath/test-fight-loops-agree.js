#!/usr/bin/env node
'use strict';
// The phone paces a fight's turns with timers (tbAdvanceAsync); every sim runs
// them at once (tbAdvance). They were two loops, with a third for people who
// come at you, and they drifted apart where no sim could see it: a person who
// attacked you never took a turn on a phone (2026-12-24). They share one now. Same seed, same
// fight, same choices through both: the same turns in the same order, the same
// damage, the same words and the same ending. Each side of each fight is its own
// process; this test drives the timers.
// The dice are dealt afresh for each turn, round and choice, so a remark that draws one early or
// late in one loop cannot change a blow: what differs is who acts, on what.
// Usage: node scripts/godpath/test-fight-loops-agree.js [seed] [--scene name+name]
const K = require('./lib'), { spawn } = require('child_process');
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7, only = arg('scene');

// Each scene builds a fight through the game's own opening and says how to start it.
const people = (G) => G.state.village.roster.filter(x => x !== G.villagerId && G.npcAge(x) >= 18);
const alien = (pid) => (G) => { G.startAlienCombat(G.apBuildFighter(pid, 6, 4)); };
const SCENES = {
  beast: G => { G.startCombat('hushwolf', { pack: 1 }); },
  pack: G => { G.startCombat('hummice'); },
  chorus: G => { G.startCombat('belltoad'); },
  titan: G => { G.titanAlone = () => true; const t = G.data.monsters.find(m => G.isTitan(m.id)); G.startCombat(t.id); },
  stranger: alien('howl'),
  'another stranger': alien('kess'),
  betrayal: G => { G.startBetrayalCombat(people(G)[0], { aggressor: 'npc' }); },
  'you turn on them': G => { G.startBetrayalCombat(people(G)[1], { aggressor: 'player' }); },
  'betrayal, your party beside you': (G, o) => { G.state.village.party = people(G).slice(2, 4); o.command = 'v'; G.startBetrayalCombat(people(G)[0], { aggressor: 'npc' }); },
  uprising: G => { for (const id of people(G).slice(-2)) G.state.village.trust[id] = 80; G.startVillageUprising('you took from the stores'); },
  'a command, your extra turn': (G, o) => { o.command = 'v'; G.startCombat('hushwolf'); },
  'your turn lost': (G, o) => { o.stun = 3; G.startCombat('hummice'); },
  'your party joins': G => { G.state.village.party = people(G).slice(-2); G.startCombat('hushwolf'); },
};
// Neither side is helped: each runs as the game runs it, the sims' turns at
// once and the phone's on timers, and nothing is excused.
const BANNER = /'s turn$/; // who is up: the paced loop shows it on the board

// Many modules keep the Math.random they loaded with. One they all share, whose
// dice this test can change, so none is dealt from a pile the last scene used.
let dice = null, lent = null;
function shareDice() {
  const one = () => (lent || dice)();
  Object.defineProperty(Math, 'random', { configurable: true, get: () => one, set: (f) => { if (f === one) lent = null; else if (!dice) dice = f; else lent = f; } });
}

async function side(mode) {
  shareDice();
  const G = await K.load({ seed }), B = require('../lib/fight-choice-bot'), out = {};
  const mul = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const L = require('../lib/fight-ledger')(G);
  const real = setTimeout, queue = [];
  let rec = null, o = {}, r = null;
  const deal = (what) => { let h = seed >>> 0; for (const c of what) h = Math.imul(h ^ c.charCodeAt(0), 16777619); r = mul(h); }; dice = () => r(); lent = null; deal('load');
  const turn = (c) => { rec.turns.push([G.tbfight.round, c.key]); deal(rec.name + G.tbfight.round + c.key + rec.turns.filter(t => t[0] === G.tbfight.round && t[1] === c.key).length); };
  for (const k of ['tbVillagerTurn', 'tbMonsterTurn', 'tbHostileTurn', 'tbAlienTurn']) {
    const f = G[k]; let deep = 0;
    G[k] = function (c) {
      if (rec && c && !rec.inside) { rec.inside = c.key; turn(c); deep = 1; }
      const me = deep; deep = 0;
      try { return f.apply(this, arguments); } finally {
        if (me && rec) { rec.inside = null; if (o.command && c.kind === 'villager' && this.tbfight && !o.said && this.tbfight.round >= 2) o.said = this.tbCommandPlayer(c, 'Now'); }
      }
    };
  }
  const bt = G.tbBeginTurn; G.tbBeginTurn = function () { const f = this.tbfight, c = this.tbCurrent(); if (rec && f && c && c.kind === 'player') { turn(c); if (o.stun && f.round === o.stun) { c.stunned = 1; c.stunFull = 1; o.stun = 0; } } return bt.apply(this, arguments); };
  const rw = G.tbRoundWrap; G.tbRoundWrap = function (f) { if (rec) deal(rec.name + 'round' + f.round); return rw.apply(this, arguments); };
  const dm = G.tbDamage; G.tbDamage = function (key, n, label, by) { const r = dm.apply(this, arguments); if (rec) rec.damage.push([key, r, by || null]); return r; };
  const say = G.say; G.say = function (t) { if (rec && !BANNER.test(String(t))) rec.says.push(String(t)); return say.apply(this, arguments); };
  const sys = G.sysSay; G.sysSay = function (t) { if (rec && !BANNER.test(String(t))) rec.says.push('S ' + t); return sys.apply(this, arguments); };
  const end = G.tbEnd; G.tbEnd = function (r) { const f = this.tbfight; if (rec && f && !rec.end) rec.end = { result: r, round: f.round, bodies: f.fighters.map(x => [x.key, Math.round(x.hp), !!x.alive, !!x.fled]) }; return end.apply(this, arguments); };
  if (mode === 'paced') { globalThis.window = { dispatchEvent() {}, addEventListener() {} }; globalThis.setTimeout = (fn) => { queue.push(fn); return queue.length; }; }
  const settle = (f0) => {
    for (let g = 0; g < 4000 && G.tbfight === f0 && !f0.over; g++) {
      if (queue.length) { queue.shift()(); continue; }
      if (G.tbIsPlayerTurn()) return;
      const p = G.tbFighter('p'); if (G.over || !p) return;
      if (mode === 'paced') G.tbAdvanceAsync(); else G.tbAdvance();
    }
  };
  if (only === 'control') {
    // The count's own control: starts refused in one place, a fight let go with no ending, and the same one begun again.
    K.newRun(G); G.state.scholar.mx = 4; G.state.scholar.my = 4; L.clear();
    for (let i = 0; i < 4; i++) G.startCombat('hushwolf');
    const live = L.read(); G.tbfight = null; G.startCombat('hushwolf'); const lost = L.read(); G.tbEnd('fled');
    out.control = { live, lost, shut: L.read() };
  }
  for (const name of Object.keys(SCENES)) {
    if (only && !only.split('+').includes(name)) continue;
    queue.length = 0; G._waitLineCount = 0; G.turnErrors = []; G.over = false; G.tbfight = null; o = {}; rec = null;
    deal(name);
    K.newRun(G); const s = G.state.scholar; s.day = 12; s.knackChosen = true; s.mx = 4; s.my = 4; G.state.systemArrived = true; G.state.village.party = [];
    G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
    rec = { name, turns: [], damage: [], says: [], end: null, threw: [] }; L.clear();
    try {
      G.tbHeld(() => SCENES[name](G, o)); const f0 = G.tbfight;
      if (!f0) rec.threw.push('no fight');
      else {
        rec.who = f0.fighters.map(x => x.key); settle(f0);
        let picks = 0; const st = B.state({}), P = { fightChoices: () => G.fightChoices(), fightChoose: (id) => { deal(name + f0.round + id + ++picks); const q = G.fightChoose(id); last = id; settle(f0); return q; } }; let last = '';
        for (let g = 0; g < 120 && G.tbfight === f0 && !f0.over && !G.over && f0.round < 40; g++) {
          const at = () => { const p = G.tbFighter('p'); return JSON.stringify([f0.round, p && [p.mx, p.my, p.moveLeft, p.acted]]); }, was = at();
          // A free press (free:swap, free:order) changes neither place nor turn, and that is right.
          last = ''; const ok = B.turn(P, st); if ((!ok || (was === at() && !/^free:/.test(last))) && G.tbfight === f0 && !f0.over && G.tbIsPlayerTurn()) G.tbPlayerWait();
          settle(f0);
        }
        if (!rec.end) rec.end = { result: 'still on', round: f0.round, bodies: f0.fighters.map(x => [x.key, Math.round(x.hp), !!x.alive, !!x.fled]) };
      }
    } catch (e) { rec.threw.push(e.stack.split('\n').slice(0, 3).join(' ')); }
    rec.ledger = L.read(); delete rec.inside; rec.errors = G.turnErrors; out[name] = rec; rec = null;
  }
  globalThis.setTimeout = real;
  process.stdout.write('\n@@' + JSON.stringify(out) + '\n', () => process.exit(0));
}

const sorted = (l) => l.slice().sort();
function run(mode, scene) {
  return new Promise((done, fail) => {
    const p = spawn(process.execPath, [__filename, String(seed), '--side', mode, '--scene', scene], { stdio: ['ignore', 'pipe', 'pipe'] }); let o = '', e = '';
    p.stdout.on('data', d => { o += d; }); p.stderr.on('data', d => { e = (e + d).slice(-2000); });
    p.on('close', () => { const l = o.split('\n').find(x => x.startsWith('@@')); if (l) done(JSON.parse(l.slice(2))[scene]); else fail(new Error(mode + ' ' + scene + ': ' + e.slice(-600))); });
  });
}
function first(a, b) { const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) return `#${i} of ${a.length}/${b.length}: plain ${JSON.stringify(a[i])} phone ${JSON.stringify(b[i])}`; return null; }

if (arg('side')) side(arg('side')).catch(e => { console.error(e); process.exit(1); });
else (async () => {
  const T = K.reporter('fight-loops-agree'), names = Object.keys(SCENES).filter(n => !only || only.split('+').includes(n)), got = {}, todo = names.flatMap(n => [['plain', n], ['paced', n]]);
  await Promise.all([0, 1, 2].map(async () => { while (todo.length) { const [m, n] = todo.shift(); got[m + n] = await run(m, n); } }));
  for (const n of names) {
    const a = got['plain' + n], b = got['paced' + n]; T.section(`${n} (${a.end ? a.end.result + ', round ' + a.end.round : '-'}; ${a.turns.length} turns, ${a.damage.length} blows)`);
    T.ok('a fight, and nothing threw', !a.threw.length && !b.threw.length && !b.errors.length && !a.errors.length, JSON.stringify([a.threw, b.threw, a.errors.slice(0, 2), b.errors.slice(0, 2)]).slice(0, 500));
    const foes = (a.who || []).filter(k => k !== 'p'), party = foes.filter(k => k.startsWith('v'));
    T.ok('everyone in it took a turn', foes.length > 0 && foes.every(k => b.turns.some(t => t[1] === k)) || a.end && a.end.round < 2, JSON.stringify(foes.filter(k => !b.turns.some(t => t[1] === k))));
    const same = (what, d) => T.ok(what, !d, d);
    same('the same turns in the same order', first(a.turns, b.turns));
    same('the same damage', first(a.damage, b.damage));
    same('the same words', first(sorted(a.says), sorted(b.says)));
    same('said in the same order', first(a.says, b.says));
    same('the same ending', first([a.end], [b.end]));
    const l = (x) => x.ledger, kept = (x) => l(x).begun === 1 && !l(x).open.length && !l(x).again.length && !l(x).refused && l(x).ended + l(x).on === 1;
    T.ok('one beginning, and its ending on record', kept(a) && kept(b), JSON.stringify([l(a), l(b)]).slice(0, 500));
  }
  if (!only || only === 'control') {
    const c = await run('plain', 'control'); T.section('the count of beginnings and endings, by its own control');
    T.ok('refused starts are counted by place, and are not beginnings', c.live.begun === 1 && c.live.on === 1 && c.live.refused === 3 && c.live.worst.times === 3, JSON.stringify(c.live));
    T.ok('a fight let go with no ending, and begun again, is caught', c.lost.begun === 2 && c.lost.open.length === 1 && c.shut.ended === 1 && c.shut.open.length === 1, JSON.stringify([c.lost, c.shut]));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
