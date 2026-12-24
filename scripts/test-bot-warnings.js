#!/usr/bin/env node
// test-bot-warnings.js: the bots heed what the game warns (lead 2026-12-17,
// from w7's death anatomy, evidence/2026-12-17/fights-monsters-w7):
//   A. a bearer warned by the bars (food at a quarter, water under 30) with
//      nothing in the pack turns for home and eats and drinks from the
//      stores; fed at Haven, they carry a day's food out (capable).
//   T. a bearer standing in a shown telegraph's cells (a windup's line, a
//      raised beam's lane) steps out of them (capable's grid), and the card
//      player steps aside from a windup it cannot place yet (fight-choice-bot).
//   H. at Haven the grid bearer judges stay or run as anywhere (capable).
//   C. the hardest blow seen (the log line, or the HP bar over a turn or
//      between turns), landing once more, would take the bearer under the
//      line they run at anyway: they run now (capable).
// Usage: node scripts/test-bot-warnings.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const F = require(path.join(ROOT, 'scripts', 'lib', 'fight-fixture.js'));
const FB = require(path.join(ROOT, 'scripts', 'lib', 'fight-choice-bot.js'));
const CAP = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));
const C = require(path.join(ROOT, 'scripts', 'policies', 'competent.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }
const packKcal = (G) => (G.state.scholar.inventory || []).filter(i => (i.kcalEach || 0) > 0 && (i.units || 0) > 0 && i.edible !== false).reduce((t, i) => t + i.kcalEach * i.units, 0);

// The card player (fight-choice-bot): a foe winding up to land next.
function cardView(o) {
  const tell = o.tell === undefined ? { landsNext: true, beam: !!o.beam, winding: true } : o.tell;
  const choices = (o.choices || ['move:side:left', 'move:back', 'act:strike:m_0', 'end:done']).map(id => ({ id, group: id.split(':')[0] === 'move' ? 'move' : id.split(':')[0], label: id, promise: '' }));
  return { mine: true, round: o.round || 1, moveLeft: o.moveLeft == null ? 3 : o.moveLeft, acted: false, choices,
    scene: { you: { hp: 90, maxHp: 100, kcal: 2000 }, foes: [{ key: 'm_0', id: 'gallowdeer', look: 'unhurt', dist: 1, dx: 1, dy: 0, tell }], allies: [], signs: [] } };
}
function cardPress(o, st) {
  const pressed = [];
  const P = { fightChoices: () => cardView(o), fightChoose: (id) => { pressed.push(id); return { ok: true }; } };
  FB.turn(P, st || FB.state({}));
  return pressed[0] || null;
}

(async () => {
  // ---- T (card): the windup the card cannot place yet ----
  ok('card: a beam winding up to land next is stepped aside from', cardPress({ beam: true }) === 'move:side:left');
  ok('card: another windup landing next is stepped back from', cardPress({ beam: false }) === 'move:back');
  ok('card: no windup, the blow in reach is struck', cardPress({ tell: null }) === 'act:strike:m_0');
  ok('card: a windup not landing yet is struck through', cardPress({ tell: { landsNext: false, beam: true } }) === 'act:strike:m_0');
  ok('card: FB_NOTELLSTEP=1 stands and strikes', withEnv('FB_NOTELLSTEP', '1', () => cardPress({ beam: true })) === 'act:strike:m_0');
  {
    const st = FB.state({});
    cardPress({ beam: false }, st);
    const second = cardPress({ beam: false, choices: ['move:close:m_0', 'end:done'] }, st);
    ok('card: after the step, the same turn does not close back in', second === 'end:done', String(second));
  }
  ok('card: "Out of" is still taken first when the card offers it', cardPress({ beam: true, choices: ['move:clear', 'move:side:left', 'act:strike:m_0'] }) === 'move:clear');
  // The card at Haven (check.leavesHaven): a slow losing race is fought
  // down, not handed to the people at home; a fast one is a run.
  {
    const race = (leaves, hps, env) => withEnv('FB_HAVEN_ANYWHERE', env, () => {
      const st = FB.state({});
      let last = null;
      hps.forEach((hp, i) => {
        const v = { mine: true, round: i + 1, moveLeft: 3, acted: false,
          choices: [{ id: 'escape:haul', group: 'escape', label: 'Run', promise: '', check: { kind: 'escape', clear: true, blows: [], leavesHaven: leaves } },
            { id: 'act:strike:m_0', group: 'act', label: 'Strike', promise: '' }, { id: 'end:done', group: 'end', label: 'Done', promise: '' }],
          scene: { you: { hp, maxHp: 100, kcal: 2000 }, foes: [{ key: 'm_0', id: 'wild_boar', hp: 1 - 0.05 * i, dist: 1, dx: 1, dy: 0 }], allies: [], signs: [] } };
        const pressed = [];
        FB.turn({ fightChoices: () => v, fightChoose: (id) => { pressed.push(id); return { ok: true }; } }, st);
        last = pressed[0] || null;
      });
      return last;
    });
    ok('card: a slow lost race away from Haven is run from', race(false, [90, 80, 70]) === 'escape:haul');
    ok('card: the same race at Haven, the home would meet it: struck on', race(true, [90, 80, 70]) === 'act:strike:m_0');
    ok('card: at Haven a race lost within three turns is run from', race(true, [90, 65, 40]) === 'escape:haul');
    ok('card: FB_HAVEN_ANYWHERE=1 runs the slow race at Haven', race(true, [90, 80, 70], '1') === 'escape:haul');
  }

  // Re-seeded 2026-12-23 (a cast without repeats gives people other stories): on 61901 a real blow of 6
  // now lands inside the "logged blow" turn and is rightly read. The assertions are unchanged.
  const Game = await K.load({ seed: 61902 });
  await K.H.quietLog(async () => {
    // ---- T (grid): out of a shown line ----
    const grid = (env) => withEnv('CAP_NODODGE', env, () => {
      const mf = F.meet(Game, 'gallowdeer', { i: 0, known: false, kit: { weapon: 'hunting_spear' } });
      const f = Game.tbfight, p = Game.tbFighter('p');
      if (!mf || !f || !p) return { skip: true };
      const m = f.fighters.find(x => x.kind === 'monster');
      const cells = [{ cx: p.mx, cy: p.my }];
      for (let k = 1; k <= 3; k++) cells.push({ cx: p.mx + k * Math.sign(m.mx - p.mx || 1), cy: p.my });
      m.telegraph = { kind: 'line', cells, dmg: [80, 90], turnsLeft: 1, seen: true, attackName: 'Ocular Discharge' };
      const ctx = { notes: [] };
      const at0 = p.mx + ',' + p.my;
      let r = null;
      try { r = CAP.dodgeShownLine(Game, ctx, f, p, [m]); } catch (e) { r = 'err ' + e.message; }
      const q = Game.tbFighter('p');
      const inLine = cells.some(c => q && c.cx === q.mx && c.cy === q.my);
      const out = { r, inLine, from: at0, to: q && (q.mx + ',' + q.my), ctx };
      if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
      return out;
    });
    const on = grid(null), off = grid('1');
    ok('grid: the bearer standing in a shown line steps out of it', !on.skip && on.r === true && !on.inLine && on.ctx.capDodge_moved === 1, JSON.stringify(on));
    ok('grid: CAP_NODODGE=1 stays in the line', !off.skip && off.r === false && off.inLine, JSON.stringify(off));
    {
      const mf = F.meet(Game, 'gallowdeer', { i: 0, known: false, kit: { weapon: 'hunting_spear' } });
      const f = Game.tbfight, p = Game.tbFighter('p');
      const m = f && f.fighters.find(x => x.kind === 'monster');
      if (m) m.telegraph = { kind: 'line', cells: [{ cx: p.mx, cy: p.my }], turnsLeft: 1, seen: false };
      const ctx = { notes: [] };
      const r = m ? CAP.dodgeShownLine(Game, ctx, f, p, [m]) : 'skip';
      ok('grid: a telegraph not drawn for the player is not read', !!mf && r === false, String(r));
      if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
    }
    // Wired: the capable fight turn steps out before it swings.
    {
      const mf = F.meet(Game, 'gallowdeer', { i: 0, known: false, kit: { weapon: 'hunting_spear' } });
      const f = Game.tbfight, p = Game.tbFighter('p');
      const m = f && f.fighters.find(x => x.kind === 'monster');
      let res = { skip: true };
      if (m && Game.tbIsPlayerTurn()) {
        Game.state.scholar.health = p.hp = p.maxHp || 100;
        const cells = [{ cx: p.mx, cy: p.my }];
        m.telegraph = { kind: 'line', cells, dmg: [80, 90], turnsLeft: 1, seen: true };
        const ctx = { notes: [] };
        CAP.capable.fight(Game, ctx);
        const q = Game.tbFighter('p');
        res = { moved: ctx.capDodge_moved || 0, inLine: !!q && q.mx === cells[0].cx && q.my === cells[0].cy, flee: ctx.capFleeDecisions || 0 };
      }
      ok('grid, wired: capable\'s fight turn steps out of the shown line', !res.skip && (res.moved === 1 || res.flee >= 1) && !res.inLine, JSON.stringify(res));
      if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
    }

    // ---- H: at Haven, stay or run as anywhere ----
    {
      const H = C.DIR_FLEE_HAVEN;
      K.newRun(Game);
      Game.map.px = H.x; Game.map.py = H.y;
      const d = CAP.havenFleeDir(Game);
      ok('Haven: a side out of the Haven tile is found, not into danger', !!d && !d.danger && (d.dx || d.dy), JSON.stringify(d));
      ok('Haven: CAP_HAVEN_HOLD=1 holds', withEnv('CAP_HAVEN_HOLD', '1', () => CAP.havenFleeDir(Game)) === null);
      Game.map.px = H.x + 1;
      ok('Haven: away from the Haven tile it leaves the choice to competent', CAP.havenFleeDir(Game) === null);
      // Wired: a losing flee on the Haven tile runs instead of holding.
      const mf = F.meet(Game, 'gallowdeer', { i: 0, known: false, kit: { weapon: 'hunting_spear' } });
      let w = { skip: true };
      if (mf && Game.tbfight && Game.tbIsPlayerTurn()) {
        Game.map.px = H.x; Game.map.py = H.y;
        const f = Game.tbfight, p = Game.tbFighter('p');
        const ctx = { notes: [] }, st = { fleeing: false, why: 'low-hp' };
        const r = CAP.realFlee(Game, ctx, st, f, p);
        w = { r, from: ctx.capFleeFromHaven || 0, held: ctx.capFleeHeld || 0 };
      }
      ok('Haven, wired: a flee decided on the Haven tile runs, not holds', !w.skip && w.r === true && w.from === 1 && !w.held, JSON.stringify(w));
      if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
    }

    // ---- H2: the people at home meet what you leave ----
    {
      const NOTE = 'It stays at Haven: the people at home meet it without you.';
      const stub = (note) => ({ state: {}, data: { monsters: [] }, havenLeaveNote: () => note });
      const flee1 = (note, hp, env) => withEnv('CAP_HAVEN_ANYWHERE', env, () => {
        const ctx = {}, st = { turn: 1, hpHist: [], fleeing: false };
        const r = CAP.shouldFlee(stub(note), ctx, st, { fighters: [] }, { hp, maxHp: 100 }, [{ hp: 300, maxHp: 300 }]);
        return { r, why: st.why || null, held: ctx.capHavenStayForHome || 0 };
      });
      const a = flee1('', 90), b = flee1(NOTE, 90), c = flee1(NOTE, 90, '1'), d = flee1(NOTE, 30);
      ok('H2: a fight it outmatches, nothing at the door: run on the first look', a.r === true && a.why === 'outmatched', JSON.stringify(a));
      ok('H2: the same fight at Haven, the people at home would meet it: fight it down', b.r === false && b.held === 1, JSON.stringify(b));
      ok('H2: CAP_HAVEN_ANYWHERE=1 runs at Haven as anywhere', c.r === true && c.why === 'outmatched', JSON.stringify(c));
      ok('H2: under the floor at Haven: run (a death leaves it at the door just the same)', d.r === true && d.why === 'low-hp', JSON.stringify(d));
      // Wired: a fresh boar it outmatches on the Haven tile (the real
      // engine's note), capable's fight turn holds for the home.
      const H = C.DIR_FLEE_HAVEN;
      K.newRun(Game);
      const s = Game.state.scholar;
      if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
      Game.tbfight = null;
      Game.map.px = H.x; Game.map.py = H.y; Game.state.journey = null;
      for (const m of Game.worldMonsters().filter(m => m.tx === H.x && m.ty === H.y)) Game.removeWorldMonster(m);
      s.monster = null; s.health = 100;
      const md = (Game.data.monsters || []).find(m => m.id === 'dustboar');
      const wm = Game.spawnWorldMonster(md, H.x, H.y, { mx: 6, my: 4 });
      Game.startCombat(wm.id);
      const f0 = Game.tbfight;
      let g = 0; while (f0 && Game.tbfight === f0 && !f0.over && !Game.tbIsPlayerTurn() && g++ < 40) Game.tbAdvance();
      let w = { skip: true };
      if (f0 && Game.tbfight === f0 && !f0.over && Game.tbIsPlayerTurn()) {
        for (const x of f0.fighters) if (x.kind === 'monster') { x.maxHp = x.hp = 400; }
        const note = Game.havenLeaveNote(f0);
        const run = (env) => withEnv('CAP_HAVEN_ANYWHERE', env, () => { const ctx = { notes: [] }; const st = CAP.fightState(Game, ctx, f0); const p = Game.tbFighter('p'); st.turn = 1; return { flee: CAP.shouldFlee(Game, ctx, st, f0, p, f0.fighters.filter(x => x.kind === 'monster' && x.alive !== false)), held: ctx.capHavenStayForHome || 0 }; });
        w = { note: !!note, home: run(undefined), anywhere: run('1') };
      }
      ok('H2, wired: the engine says the home meets it, and capable stays to fight it down', !w.skip && w.note && w.home.flee === false && w.home.held === 1, JSON.stringify(w));
      ok('H2, wired: CAP_HAVEN_ANYWHERE=1 runs from the same fight', !w.skip && w.anywhere.flee === true, JSON.stringify(w));
      if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
      Game.tbfight = null;
    }

    // ---- R: a held take's food read from the place's lore (state) ----
    {
      K.newRun(Game);
      const x = Game.map.px + 1, y = Game.map.py;
      Game.map.px = x;
      const k0 = CAP.heldKcalRead(Game);
      Game.placeTellYield('forage', x, y, { kcal: 640, items: { berries: 4 } });
      const k1 = CAP.heldKcalRead(Game);
      Game.placeTellYield('forage', x, y, { units: 5, items: { leaves: 5 } });
      const k2 = CAP.heldKcalRead(Game);
      ok('R, wired: a take whose kcal the bearer could read files it in the place lore, and capable reads it there', k1 - k0 === 640, JSON.stringify({ k0, k1 }));
      ok('R, wired: an unnamed take files no kcal', k2 === k1, JSON.stringify({ k1, k2 }));
    }

    // ---- C: the blow a player has seen ----
    {
      const line = (t) => { const e = new String(t); e.text = t; return e; };
      // Before the first turn: the bar outside the fight against the bar at
      // the first turn (an ambush). The narration is not read (sims silence it).
      let barNow = 59;
      const G = { tbFighter: () => ({ hp: barNow }), state: { scholar: { health: 100 } }, log: [line('Eulogy hits you for 90.')] };
      const ctx = {}, st = {};
      CAP.forgetBlows(G, ctx);
      ok('C: between fights the bar a fight starts from is kept', ctx._capHpOut === 100, JSON.stringify(ctx));
      ok('C: the drop before the first turn is read as a blow, not the log line', CAP.readBlows(G, ctx, st) === 41, JSON.stringify(st));
      barNow = 20;
      ok('C: it is read once a fight (later drops are the turn reads)', CAP.readBlows(G, ctx, st) === 41);
      const c2 = { _capHpOut: 50 };
      barNow = 80;
      ok('C: a heal before the fight is not a blow', CAP.readBlows(G, c2, {}) === 0);
      const f = { fighters: [] }, mons = [{ hp: 200, maxHp: 200 }];
      const flee = (hp, blow) => { const s = { turn: 2, hpHist: [100, hp], maxBlow: blow }; const r = CAP.shouldFlee({ state: {} }, {}, s, f, { hp, maxHp: 100 }, mons); return r && s.why; };
      ok('C: one more of that blow would put you under the running line: run', flee(71, 41) === 'one-blow');
      ok('C: healthy enough to take it once more: stay', flee(90, 41) === false);
      ok('C: CAP_NOBLOWREAD=1 stays', withEnv('CAP_NOBLOWREAD', '1', () => flee(71, 41)) === false);
      // Wired: a real fight turn reads the blow from the HP bar before its
      // first turn and between turns; a log line alone moves nothing.
      const wired = (how) => {
        K.newRun(Game);
        const mf = F.meet(Game, 'gallowdeer', { i: 0, known: false, kit: { weapon: 'hunting_spear' } });
        if (!(mf && Game.tbfight && Game.tbIsPlayerTurn())) return { skip: true };
        const ff = Game.tbfight, p = Game.tbFighter('p');
        p.hp = Game.state.scholar.health = 100;
        const cx = { notes: [] };
        CAP.forgetBlows(Game, cx);
        const s = CAP.fightState(Game, cx, ff); s.turn = 1;
        if (how === 'log') { p.hp = Game.state.scholar.health = 80; cx._capHpOut = 80; Game.log.push(line('The deer hits you for 60.')); }
        else if (how === 'before') { p.hp = Game.state.scholar.health = 40; }
        else { p.hp = Game.state.scholar.health = 80; cx._capHpOut = 80; s.outRead = true; s.hpEnd = 100; p.hp = Game.state.scholar.health = 55; }
        CAP.capable.fight(Game, cx);
        const w = { why: s.why, blow: s.maxBlow, end: s.hpEnd, notes: cx.notes };
        if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
        return w;
      };
      const wo = wired('before');
      ok('C, wired: capable\'s fight turn reads the bar\'s drop before its first turn and runs', !wo.skip && wo.why === 'one-blow' && wo.blow === 60, JSON.stringify(wo));
      const wl = wired('log');
      ok('C, wired: a logged blow the bar never showed moves nothing (browser and sims read alike)', !wl.skip && !wl.blow, JSON.stringify(wl));
      const wb = wired('bar');
      ok('C, wired: the HP bar\'s drop between turns is read as a blow, and the turn end is kept', !wb.skip && wb.why === 'one-blow' && wb.blow === 45 && wb.end !== 100, JSON.stringify(wb));
      // Over our own turn: the bar's drop goes in, and starts the next read.
      {
        const st0 = { f: { over: false } }, c0 = { _cap: st0 };
        const G0 = { tbFighter: () => ({ hp: 37 }) };
        CAP.recordTurnEnd(G0, c0, st0.f, 80);
        ok('C: a blow taken while acting (a move returned) is read', st0.maxBlow === 43 && st0.hpEnd === 37, JSON.stringify(st0));
      }
    }

    // ---- A: the warnings ----
    const fresh = () => {
      K.newRun(Game);
      const s = Game.state.scholar;
      s.inventory = (s.inventory || []).filter(i => !((i.kcalEach || 0) > 0));
      s.water = [];
      const v = Game.state.village;
      v.pantry = [{ name: 'Smoked fish', kcalEach: 300, units: 20, foodState: 'smoked' }, { name: 'Raw venison', plantId: 'meat_deer', kcalEach: 400, units: 20, foodState: 'raw' }];
      return s;
    };
    {
      const s = fresh();
      if (!Game.playerAtHaven()) { Game.map.px = C.DIR_FLEE_HAVEN.x; Game.map.py = C.DIR_FLEE_HAVEN.y; }
      s.kcal = Game.kcalCap() * 0.2; s.hydration = 80;
      const ctx = { notes: [] };
      const r = CAP.heedWarnings(Game, ctx);
      ok('A: warned at Haven, the bearer eats from the stores', r === 'home' && s.kcal > Game.kcalCap() * 0.5 && ctx.capHeedAte === 1, JSON.stringify({ r, kcal: s.kcal, ctx }));
      const s2 = fresh();
      s2.kcal = Game.kcalCap() * 0.6; s2.hydration = 80;
      ok('A: not warned, nothing is done', CAP.heedWarnings(Game, {}) === null);
      s2.kcal = Game.kcalCap() * 0.2;
      ok('A: CAP_NOHEED=1 heeds nothing', withEnv('CAP_NOHEED', '1', () => CAP.heedWarnings(Game, {})) === null);
    }
    {
      // Away, hungry, nothing carried: home, then eat.
      const s = fresh();
      const H = C.DIR_FLEE_HAVEN;
      Game.map.px = Math.min(8, H.x + 2); Game.map.py = H.y;
      s.kcal = Game.kcalCap() * 0.1; s.hydration = 80;
      const away = !Game.playerAtHaven();
      const ctx = { notes: [] };
      const r = CAP.heedWarnings(Game, ctx);
      ok('A: warned away with an empty pack, the bearer turns for home and eats', away && ctx.capHeedHome === 1 && r === 'home' && Game.playerAtHaven() && s.kcal > Game.kcalCap() * 0.5, JSON.stringify({ away, r, kcal: s.kcal, at: [Game.map.px, Game.map.py], ctx }));
      // Away, hungry, food carried: eat it, stay out.
      const s2 = fresh();
      Game.map.px = Math.min(8, H.x + 2); Game.map.py = H.y;
      s2.inventory.push({ name: 'Smoked fish', kcalEach: 300, units: 6, foodState: 'smoked' });
      s2.kcal = Game.kcalCap() * 0.1; s2.hydration = 80;
      const c2 = { notes: [] };
      const r2 = CAP.heedWarnings(Game, c2);
      // Starved beside home with rubble across the way (33011, days 15-18):
      // competent's walk will not clear it below 40 kcal; the game lets anyone
      // clear it, and the food is on the other side.
      {
        const blocked = (kcal, env) => withEnv('CAP_NOHEEDCLEAR', env, () => {
          const s3 = fresh();
          const hx = C.DIR_FLEE_HAVEN.x, hy = C.DIR_FLEE_HAVEN.y;
          const ht = Game.tileAt(hx - 1, hy), bf0 = ht.blockFrom;
          ht.blockFrom = { type: 'rubble', dx: -1, dy: 0 };
          Game.map.px = hx - 2; Game.map.py = hy;
          s3.kcal = kcal; s3.hydration = 80;
          const tw0 = C.thirstWalkHome; C.thirstWalkHome = () => {}; // competent's refusal at 0 kcal
          const cx = { notes: [] };
          let r;
          try { r = CAP.heedWarnings(Game, cx); } finally { C.thirstWalkHome = tw0; }
          const out = { r, home: Game.playerAtHaven(), at: [Game.map.px, Game.map.py], cleared: cx.capHeedCleared || 0, blocked: cx.capHeedHomeBlocked || 0, kcal: Math.round(s3.kcal), rubble: !!ht.blockFrom };
          if (ht.blockFrom) ht.blockFrom = bf0; else if (bf0) ht.blockFrom = bf0;
          return out;
        });
        const b0 = blocked(0), bn = blocked(0, '1');
        ok('A: starving with rubble across the way home, the bearer clears it, gets home and eats', b0.cleared === 1 && b0.home && b0.r === 'home' && !b0.rubble && b0.kcal > 0, JSON.stringify(b0));
        ok('A: CAP_NOHEEDCLEAR=1 leaves the bearer outside, blocked', !bn.home && bn.blocked === 1 && bn.rubble, JSON.stringify(bn));
      }
      ok('A: warned away with food carried, the bearer eats it and stays out', r2 === 'ate' && !c2.capHeedHome && s2.kcal > Game.kcalCap() * 0.25, JSON.stringify({ r2, kcal: s2.kcal, c2 }));
    }
    {
      // Carry out: fed at Haven, a day's food from the stores, cooked or kept first.
      const s = fresh();
      Game.map.px = C.DIR_FLEE_HAVEN.x; Game.map.py = C.DIR_FLEE_HAVEN.y;
      try { Game.enterBuilding(); } catch (e) { console.warn('enter', e.message); }
      s.kcal = Game.kcalCap(); s.hydration = 90;
      const ctx = { notes: [] };
      const took = CAP.carryOut(Game, ctx);
      const raw = (s.inventory || []).some(i => i.plantId === 'meat_deer');
      ok('A: fed at Haven, the bearer carries a day\'s food out, never raw meat', took >= 1 && packKcal(Game) >= CAP.CARRY_KCAL && !raw, JSON.stringify({ took, pack: packKcal(Game), raw, acc: Game.havenStoresAccess() }));
      const s2 = fresh();
      Game.map.px = C.DIR_FLEE_HAVEN.x; Game.map.py = C.DIR_FLEE_HAVEN.y;
      try { Game.enterBuilding(); } catch (e) { console.warn('enter', e.message); }
      s2.kcal = Game.kcalCap() * 0.5;
      ok('A: hungry at Haven, the meal comes before packing', CAP.carryOut(Game, {}) === 0);
      // Only raw food in the stores: plant food is carried, raw meat never.
      const s3 = fresh();
      Game.state.village.pantry = [{ name: 'Raw venison', plantId: 'meat_deer', kcalEach: 400, units: 20, foodState: 'raw' }, { name: 'Blackberries', plantId: 'blackberry', kcalEach: 200, units: 20, foodState: 'raw' }];
      Game.map.px = C.DIR_FLEE_HAVEN.x; Game.map.py = C.DIR_FLEE_HAVEN.y;
      try { Game.enterBuilding(); } catch (e) { console.warn('enter', e.message); }
      s3.kcal = Game.kcalCap(); s3.hydration = 90;
      const t3 = CAP.carryOut(Game, {});
      const raw3 = (s3.inventory || []).some(i => i.plantId === 'meat_deer');
      ok('A: with only raw food stored, berries are carried and raw meat is not', t3 >= 1 && !raw3, JSON.stringify({ t3, raw3, pack: packKcal(Game) }));
    }
    {
      // Wired: the policy's upkeep heeds the warning.
      const s = fresh();
      Game.map.px = C.DIR_FLEE_HAVEN.x; Game.map.py = C.DIR_FLEE_HAVEN.y;
      s.kcal = Game.kcalCap() * 0.15; s.hydration = 80;
      global.__policyRandom = global.__policyRandom || (() => 0.5);
      const ctx = { notes: [] };
      try { CAP.capable.upkeep(Game, ctx); } catch (e) { ctx.err = e.message; }
      ok('A, wired: capable\'s upkeep heeds the warning', (ctx.capWarned || 0) >= 1 && (ctx.capHeedAte || 0) >= 1, JSON.stringify({ warned: ctx.capWarned, ate: ctx.capHeedAte, err: ctx.err }));
    }
  });

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
