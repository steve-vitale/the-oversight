#!/usr/bin/env node
// Part sets that could never feed their pair now have a trigger their own two
// parts cause (w13 2026-12-25, agent decisions with the lead), each paying the
// pair's own payoff: Paid to Leave pushes 2, Sand and Knuckles pushes 1 and
// binds a turn. Every check runs through real actions, with a control where
// one condition is missing. Also: the words a hesitate's caller says when a
// blow is already wound up, and the line for a foe that hesitates right after
// striking (words only, no rule changed).
'use strict';
const K = require('./godpath/lib.js');

(async () => {
  const T = K.reporter('pair-feed');
  const G = await K.load({ seed: 77631 });
  const withRandom = (r, fn) => { const R = Math.random; Math.random = () => r; try { return fn(); } finally { Math.random = R; } };
  const bearer = (gifts, pair) => {
    K.newRun(G);
    const v = G.state.village;
    v.party = [v.roster.find(i => i !== G.villagerId)];
    for (const g of gifts) K.giveAbility(G, g, { force: true });
    G.state.scholar.synergies = pair ? [pair] : [];
    G.recomputeActiveSynergies();
    G.state.scholar.kcal = 5000;
    return G.state.scholar;
  };
  const bound = m => (m.statuses || []).some(s => s && s.id === 'bound') || (m._bound || 0) > 0;
  const foesOf = () => G.tbfight.fighters.filter(x => x.kind === 'monster' && x.alive && !x.fled);
  // Everyone is in from the start, so the opening turns are played before a
  // check touches the board. This leaves only the two it is about in the way.
  const clearBoard = (...keep) => {
    let i = 0;
    for (const o of G.tbfight.fighters) if (o.kind !== 'player' && !keep.includes(o)) { o.mx = i++ % 9; o.my = 8; }
  };

  T.section('Paid to Leave (rally aura + sweetener): an emboldened ally\'s hit backs the foe off');
  {
    const run = (emboldened, pair) => {
      bearer(['rally_aura', 'sweetener'], pair ? 'paid_to_leave' : null);
      K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 5, my: 4, party: true });
      const ally = G.tbfight.fighters.find(x => x.kind === 'villager' && x.alive);
      const m = foesOf()[0];
      ally.rallyBuff = emboldened ? 2 : 0;
      clearBoard(ally, m);
      m.mx = 5; m.my = 4; ally.mx = 4; ally.my = 4; m.hp = m.maxHp = 500;
      const x0 = m.mx;
      G.tbDamage(m.key, 3, 'strike', ally.key);
      return { active: G.hasSynergy('paid_to_leave'), moved: Math.abs(m.mx - x0) };
    };
    const on = run(true, true), off = run(false, true), none = run(true, false);
    T.ok('an emboldened ally\'s blow pushes the foe two tiles', on.active && on.moved === 2, JSON.stringify(on));
    // The words say what happened: something standing behind the foe stops it.
    const told = (blockAt) => {
      bearer(['rally_aura', 'sweetener'], 'paid_to_leave');
      K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 5, my: 4, party: true });
      const ally = G.tbfight.fighters.find(x => x.kind === 'villager' && x.alive);
      const fs = foesOf(), m = fs[0];
      ally.rallyBuff = 2; m.mx = 5; m.my = 4; ally.mx = 4; ally.my = 4; m.hp = m.maxHp = 500;
      for (const x of fs) if (x !== m) { x.mx = 0; x.my = 0; }
      let wall = null;
      if (blockAt != null) { wall = fs[1] || Object.assign({}, m, { key: 'm_wall', statuses: [], telegraph: null }); if (!fs[1]) G.tbfight.fighters.push(wall); wall.alive = true; wall.mx = blockAt; wall.my = 4; }
      const L = K.captureSays(G);
      G.tbDamage(m.key, 3, 'strike', ally.key);
      L.restore();
      return { moved: Math.abs(m.mx - 5), line: L.find(l => /Paid to Leave/.test(l)) || '' };
    };
    const free = told(null), one = told(7), none0 = told(6);
    T.ok('Paid to Leave says two steps when it moved two', free.moved === 2 && /backs two steps out of the fight\./.test(free.line), JSON.stringify(free));
    T.ok('...a step, and what stopped it, when a foe stands two squares behind', one.moved === 1 && /backs a step out of the fight, and something behind it stops the rest/.test(one.line) && !/two steps/.test(one.line), JSON.stringify(one));
    T.ok('...and that it has nowhere to go when the square behind is taken', none0.moved === 0 && /wants to go, and has nowhere to/.test(none0.line) && !/backs/.test(none0.line), JSON.stringify(none0));
    T.ok('control: the same blow from an ally who is not emboldened moves nothing', off.moved === 0, JSON.stringify(off));
    T.ok('control: without the pair nothing moves', none.moved === 0, JSON.stringify(none));
  }

  T.section('Sand and Knuckles (blink + rage): a raging strike straight after a blink');
  {
    const run = (doBlink, doRage, pair) => {
      bearer(['blink', 'rage'], pair ? 'sand_and_knuckles' : null);
      K.fight(G, 'hushwolf', { px: 2, py: 4, mx: 6, my: 4 });
      const m = foesOf()[0], p = G.tbFighter('p');
      m.hp = m.maxHp = 500;
      // Rage takes the turn's action; the raging strike comes the turn after.
      if (doRage) G.useAbility('rage', 'unleash_rage');
      for (const x of foesOf()) if (x !== m) x.alive = false;
      p.hp = p.maxHp = 5000;
      G.tbPlayerEndTurn();
      if (!G.tbfight || G.tbfight.over || !m.alive) return { active: false, bound: false, adj: -1, why: 'fight ended' };
      const free = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => [m.mx + dx, m.my + dy]).find(([x, y]) => G.tbCanOccupy(p, x, y) || (p.mx === x && p.my === y));
      if (doBlink) G.useAbility('blink', 'blink', free[0] + ',' + free[1]);
      else { p.mx = free[0]; p.my = free[1]; }
      withRandom(0.5, () => G.tbPlayerStrike(m.key));
      return { active: G.hasSynergy('sand_and_knuckles'), bound: bound(m), adj: Math.max(Math.abs(p.mx - m.mx), Math.abs(p.my - m.my)) };
    };
    const on = run(true, true, true), noBlink = run(false, true, true), noRage = run(true, false, true);
    T.ok('blink beside it, rage, strike: the foe goes to one knee', on.active && on.bound, JSON.stringify(on));
    T.ok('control: the same raging strike without the blink binds nothing', !noBlink.bound, JSON.stringify(noBlink));
    T.ok('control: a blink and a strike without rage binds nothing', !noRage.bound, JSON.stringify(noRage));
  }

  T.section('Sand and Knuckles (turncoat + unbreakable): a blow taken on the brace');
  {
    const run = (brace, pair) => {
      bearer(['turncoat', 'unbreakable'], pair ? 'sand_and_knuckles' : null);
      K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 4, my: 4 });
      const m = foesOf()[0];
      if (brace) G.useAbility('unbreakable', 'brace');
      G.tbDamage('p', 10, 'bite', m.key, { undodgeable: true });
      return { braceLeft: !!G.state.scholar.braceActive, bound: bound(m) };
    };
    const on = run(true, true), off = run(false, true);
    T.ok('the brace takes the blow and the attacker goes to one knee', on.bound && !on.braceLeft, JSON.stringify(on));
    T.ok('control: the same blow with no brace binds nothing (armour is not a brace)', !off.bound, JSON.stringify(off));
    // A resident's brace raises the same event.
    K.newRun(G);
    const v = G.state.village, vid = v.roster.find(i => i !== G.villagerId);
    v.party = [vid]; v.npcAbilities = { [vid]: ['turncoat', 'unbreakable'] }; v.npcSynergies = { [vid]: ['sand_and_knuckles'] };
    K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 5, my: 4, party: true });
    const vf = G.tbfight.fighters.find(x => x.villagerId === vid), m = foesOf()[0];
    clearBoard(vf, m); vf.mx = 4; vf.my = 4; m.mx = 5; m.my = 4; m.hp = m.maxHp = 500;
    delete vf._unbreakableBraced; m.statuses = []; delete m._bound; // the opening turns may have spent the brace already
    vf.hp = vf.maxHp - 5; G.state.village.npcNeeds = G.state.village.npcNeeds || {};
    G.tbDamage(vf.key, 10, 'bite', m.key, { undodgeable: true });
    T.ok('a resident who braces puts the attacker on one knee too', vf._unbreakableBraced === true && bound(m), JSON.stringify({ braced: vf._unbreakableBraced, bound: bound(m) }));
  }

  T.section('Sand and Knuckles (nowhere man + cornered rat): a dodge (BROKEN-BUILDS candidate)');
  {
    const run = (pair, dodge) => {
      bearer(['nowhere_man', 'cornered_rat'], pair ? 'sand_and_knuckles' : null);
      K.fight(G, 'hushwolf', { px: 4, py: 4, mx: 5, my: 4 });
      // A prepared fight: four attackers on every side (a pack's size varies).
      const f0 = foesOf()[0];
      for (let i = foesOf().length; i < 4; i++) G.tbfight.fighters.push(Object.assign({}, f0, { key: 'm_c' + i, statuses: [], telegraph: null }));
      const foes = foesOf().slice(0, 4), p = G.tbFighter('p');
      for (const x of foesOf().slice(4)) x.alive = false;
      const ring = [[5, 4], [3, 4], [4, 5], [4, 3]];
      foes.forEach((m, i) => { const r = ring[i % ring.length]; m.mx = r[0]; m.my = r[1]; m.hp = m.maxHp = 500; });
      for (const m of foes) withRandom(dodge ? 0.001 : 0.999, () => G.tbDamage('p', 6, 'bite', m.key));
      return { foes: foes.length, bound: foes.filter(bound).length, hp: p.hp };
    };
    const on = run(true, true), miss = run(true, false), none = run(false, true);
    T.ok('surrounded, every attacker it slips is put on one knee: ' + on.bound + ' of ' + on.foes + ' in one round', on.bound >= 1 && on.bound === on.foes, JSON.stringify(on));
    T.ok('control: blows that land bind nothing', miss.bound === 0, JSON.stringify(miss));
    T.ok('control: without the pair a dodge binds nothing', none.bound === 0, JSON.stringify(none));
    // The pair held through another of its sets (blink + rage), with Cornered
    // Rat's own dodge: a dodge is not that set's payoff.
    {
      bearer(['cornered_rat', 'blink', 'rage'], 'sand_and_knuckles');
      K.fight(G, 'hushwolf', { px: 4, py: 4, mx: 5, my: 4 });
      const f0 = foesOf()[0];
      for (let i = foesOf().length; i < 4; i++) G.tbfight.fighters.push(Object.assign({}, f0, { key: 'm_c' + i, statuses: [], telegraph: null }));
      const foes = foesOf().slice(0, 4), p = G.tbFighter('p');
      for (const x of foesOf().slice(4)) x.alive = false;
      [[5, 4], [3, 4], [4, 5], [4, 3]].forEach((r, i) => { foes[i].mx = r[0]; foes[i].my = r[1]; foes[i].hp = foes[i].maxHp = 500; });
      const hp0 = p.hp;
      for (const m of foes) withRandom(0.001, () => G.tbDamage('p', 6, 'bite', m.key));
      T.ok('control: the pair held through blink + rage, its blows slipped, binds nothing (each set pays only its own way)', G.hasSynergy('sand_and_knuckles') && p.hp === hp0 && foes.every(m => !bound(m)), JSON.stringify({ hp0, hp: p.hp, bound: foes.filter(bound).length }));
    }
  }

  T.section('the fear aura goes through the status engine, the same one round, bearer or resident');
  // Foes may act as the fight opens and spend the round at once, so the
  // writes are read as they happen, and the push by what is said.
  const opening = (gifts, resident, pair) => {
    K.newRun(G);
    const v = G.state.village, others = v.roster.filter(i => i !== G.villagerId);
    v.party = [others[0]];
    // Which residents stand in the fight as it opens depends on where they
    // are, so every resident holds the set and the ones present are read.
    if (resident) {
      v.npcAbilities = v.npcAbilities || {}; v.npcSynergies = v.npcSynergies || {};
      for (const id of others) { v.npcAbilities[id] = gifts.slice(); v.npcSynergies[id] = pair ? [pair] : []; }
    } else {
      for (const g of gifts) K.giveAbility(G, g, { force: true });
      G.state.scholar.synergies = pair ? [pair] : []; G.recomputeActiveSynergies();
    }
    const log = [], ac = G.applyControl, says = K.captureSays(G);
    let present = null;
    G.applyControl = function (t, id, n, o) { if (present == null && G.tbfight) present = G.tbfight.fighters.filter(x => x.kind === 'villager' && x.alive).map(x => x.key); log.push({ t: t && t.key, id, n, mode: o && o.mode, by: o && o.by }); return ac.apply(this, arguments); };
    try { K.fight(G, 'hushwolf', { px: 2, py: 4, mx: 6, my: 4, party: true }); } finally { G.applyControl = ac; says.restore(); }
    const foes = G.tbfight.fighters.filter(x => x.kind === 'monster').map(x => x.key);
    const open = says.slice(0, Math.max(0, says.findIndex(x => /Turn-based now/.test(x))));
    const aura = log.filter(l => l.id === 'hesitate' && foes.includes(l.t));
    return { aura, foes, present: present || [], pushes: open.filter(x => /frightened and bought off/.test(x)).length };
  };
  {
    const b = opening(['fear_aura'], false), r = opening(['fear_aura'], true), n = opening([], false);
    const one = (o, by) => o.foes.length && o.foes.every(k => o.aura.some(l => l.t === k && l.n === 1 && l.mode === 'max' && l.by === by));
    T.ok('bearer: every foe is given one round of hesitation (max, as before), as the bearer\'s', one(b, 'p'), JSON.stringify(b.aura));
    T.ok('resident: the same one round for every foe, from each resident who holds it', r.present.length > 0 && r.present.every(k => one(r, k)), JSON.stringify(r));
    T.ok('control: without the aura no foe is given it', n.aura.length === 0, JSON.stringify(n.aura));
  }

  T.section('Paid to Leave answered by fear aura + hoarder: the same push at the same moment, bearer or resident');
  {
    const b = opening(['fear_aura', 'hoarder'], false, 'paid_to_leave'), r = opening(['fear_aura', 'hoarder'], true, 'paid_to_leave');
    const nb = opening(['fear_aura', 'hoarder'], false, null), nr = opening(['fear_aura', 'hoarder'], true, null);
    T.ok('bearer: every foe is bought off as the fight opens (' + b.pushes + ' of ' + b.foes.length + ')', b.pushes === b.foes.length && b.pushes > 0, JSON.stringify(b));
    T.ok('resident: the same, as the fight opens: every foe once for each resident holding it (' + r.pushes + ' = ' + r.foes.length + ' x ' + r.present.length + ')', r.present.length > 0 && r.pushes === r.foes.length * r.present.length, JSON.stringify({ pushes: r.pushes, present: r.present }));
    T.ok('control: without the pair nobody is bought off, bearer or resident', nb.pushes === 0 && nr.pushes === 0, JSON.stringify({ nb: nb.pushes, nr: nr.pushes }));
  }

  T.section('Landslide\'s slam stun is credited to whoever threw it');
  {
    const GP = globalThis.Scattering && globalThis.Scattering.Godpath;
    const def = G.abilityDef('landslide'), act = (def.actions || []).find(a => a.id === 'quake');
    for (const resident of [false, true]) {
      K.newRun(G);
      const v = G.state.village, vid = v.roster.find(i => i !== G.villagerId);
      v.party = [vid];
      if (resident) { v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[vid] = ['landslide']; } else K.giveAbility(G, 'landslide', { force: true });
      K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 6, my: 4, party: true });
      const thrower = resident ? G.tbfight.fighters.find(x => x.villagerId === vid) : G.tbFighter('p');
      const foes = foesOf(), m = foes[0];
      foes.slice(1).forEach((x, i) => { x.mx = 0; x.my = 8 - i; });
      m.hp = m.maxHp = 500; m.stunned = 0; m.statuses = []; m.mx = thrower.mx + 1; m.my = thrower.my;
      const can = G.tbCanOccupy;
      G.tbCanOccupy = function (f) { if (f === m) return false; return can.apply(this, arguments); };
      try { GP.VERBS.push(act, def, null, resident ? thrower : undefined); } finally { G.tbCanOccupy = can; }
      const st = (m.statuses || []).find(x => x && x.id === 'stun');
      T.ok((resident ? 'resident' : 'bearer') + ': the slammed foe is stunned, credited to the thrower', (m.stunned || 0) >= 1 && !!st && st.by === thrower.key, JSON.stringify({ stunned: m.stunned, by: st && st.by, key: thrower.key }));
    }
  }

  T.section('held magic missing is reported, once, never silently replaced');
  {
    const mt = G.magicTarget, W = console.warn, warned = [];
    console.warn = (...a) => warned.push(a.join(' '));
    try {
      G.magicTarget = undefined; G._heldMagicMissing = false;
      const a = G.heldMagic('player', 'healing.true_cure', 0, 7), b = G.heldMagic('player', 'social.intimidate', 0, 3);
      T.ok('without the reader: the old number, and one warning', a === 7 && b === 3 && warned.filter(w => /held magic not read/.test(w)).length === 1, JSON.stringify(warned));
    } finally { G.magicTarget = mt; console.warn = W; G._heldMagicMissing = false; }
    T.ok('with the reader: held magic is read', typeof G.magicTarget === 'function' && G.heldMagic('player', 'social.intimidate', 0, 99) !== 99);
  }

  T.section('words: a hesitate\'s caller says when a blow is already wound up');
  {
    const says = K.captureSays(G);
    // Each caller through its real action, a foe mid-windup against none.
    const CALLERS = [
      ['bribe', 'bribe', 'pay_off', 1, 5, m => m.key],
      ['gravity well', 'gravity_well', 'pull', 1, 4, () => undefined],
      ['live broadcast (third level)', 'live_broadcast', 'go_live', 3, 5, () => undefined],
    ];
    for (const [label, gift, act, level, mx, tgt] of CALLERS) {
      const run = (wound) => {
        bearer([], null);
        K.giveAbility(G, gift, { force: true, level });
        K.fight(G, 'hushwolf', { px: 3, py: 4, mx, my: 4, party: true });
        const foes = foesOf(), p = G.tbFighter('p');
        // The first foe one step off (in reach of every caller); the rest away.
        foes.forEach((m, i) => { if (i === 0) { m.mx = p.mx + 2; m.my = p.my; } else { m.mx = 0; m.my = 8 - i; } });
        for (const m of foes) m.telegraph = wound ? { kind: 'squares', squares: [[3, 4]], turnsLeft: 1, name: 'lunge' } : null;
        says.length = 0;
        const ok = G.useAbility(gift, act, tgt(foes[0]));
        return { ok, text: says.join(' | '), hes: foes.some(m => (m.hesitate || 0) > 0) };
      };
      const w = run(true), n = run(false);
      T.ok(label + ': a foe mid-windup hesitates, and the line says the blow is still coming', w.hes && /wound up (is|are) still coming/.test(w.text), JSON.stringify(w).slice(0, 400));
      T.ok(label + ' control: no windup, no such words', !/still coming/.test(n.text), n.text.slice(0, 300));
    }
    // A hesitate from the trigger bus (a data trigger's status op), for anyone holding it.
    {
      const run = (wound) => {
        bearer([], null);
        K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 5, my: 4 });
        const m = foesOf()[0];
        m.telegraph = wound ? { kind: 'squares', squares: [[3, 4]], turnsLeft: 1, name: 'lunge' } : null;
        says.length = 0;
        G.applyStatus(m, 'stun', { turns: 1, source: 'test', by: 'p' }); G.applyStatus(m, 'fear', { turns: 2, source: 'test', by: 'p' });
        G.applyStatus(m, 'stun', { turns: 1, source: 'test', by: 'p' }); // Cowed: fear + a shout adds a hesitate
        return says.join(' | ');
      };
      const w = run(true), n = run(false);
      T.ok('the status table (Cowed) says it too when a blow is wound up', /Cowed|cowed/.test(w) && /still coming/.test(w), w.slice(0, 400));
      T.ok('control: Cowed with no windup, no such words', /cowed/i.test(n) && !/still coming/.test(n), n.slice(0, 300));
    }
    T.ok('the shared helper speaks for one foe and for many', /The blow already wound up/.test(G.windupNote([{ alive: true, telegraph: {} }])) && /The blows already wound up/.test(G.windupNote([{ alive: true, telegraph: {} }, { alive: true, telegraph: {} }])) && G.windupNote([{ alive: true }]) === '');
    says.restore();
  }

  T.section('census: every hesitate written in the code says what a wound-up blow does');
  {
    // Callers too deep in a run to stage here (god verbs, last rites, a
    // resident's Dread, War Cry and Stare) are held by this census: each
    // applyControl(..., 'hesitate', ...) has the shared windupNote within a
    // few lines, or is named with the reason it needs none.
    const fs = require('fs'), path = require('path');
    const NEEDS_NONE = {
      'game.js:passive fear_aura': 'at fight start: no blow can be wound up yet',
      'godpath.js:switcheroo': 'the swap itself cancels the wind-up and says so',
    };
    const dir = path.join(__dirname, '..', 'src', 'js'), seen = [], missing = [];
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => path.join(dir, f)).concat([path.join(dir, 'engine', 'triggers.js')]);
    for (const file of files) {
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      lines.forEach((ln, i) => {
        if (!/applyControl\([^)]*'hesitate'/.test(ln) || /^\s*\/\//.test(ln)) return;
        const near = lines.slice(Math.max(0, i - 3), i + 24).join('\n');
        const base = path.basename(file);
        const named = (base === 'game.js' && (/hasFear && this\.tbfight/.test(ln) || /by: vf\.key/.test(ln))) ? 'game.js:passive fear_aura' : (base === 'godpath.js' && /fizzled/.test(lines.slice(Math.max(0, i - 3), i + 1).join(' '))) ? 'godpath.js:switcheroo' : null;
        seen.push(base + ':' + (i + 1));
        if (named) return;
        if (!/windupNote/.test(near)) missing.push(base + ':' + (i + 1) + ' ' + ln.trim().slice(0, 100));
      });
    }
    T.ok('every hesitate caller (' + seen.length + ' found) carries the note or a named reason', seen.length >= 10 && !missing.length, JSON.stringify(missing));
  }

  T.section('words: a foe that hesitates right after its blow lands does not follow up');
  {
    const says = K.captureSays(G);
    const turn = (wound) => {
      bearer([], null);
      K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 4, my: 4 });
      const m = foesOf()[0];
      for (const x of foesOf().slice(1)) { x.alive = false; }
      G.tbFighter('p').hp = 5000;
      // Let it wind up a real blow on its own turns, then hesitate as it lands.
      if (wound) for (let i = 0; i < 8 && !m.telegraph; i++) G.tbMonsterTurn(m);
      if (wound && !m.telegraph) return 'NO WINDUP';
      if (wound) m.telegraph.turnsLeft = 1;
      else m.telegraph = null;
      m.hesitate = 1;
      says.length = 0;
      G.tbMonsterTurn(m);
      return says.join(' | ');
    };
    const w = turn(true), n = turn(false);
    T.ok('the blow lands, then: it pulls back and doesn\'t follow up', /doesn't follow up/.test(w) && !/Something about you is wrong/.test(w), w.slice(0, 300));
    T.ok('control: with no blow this turn, it hesitates as before', /hesitates/.test(n) && !/doesn't follow up/.test(n), n.slice(0, 300));
    says.restore();
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
