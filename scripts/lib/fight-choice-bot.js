// scripts/lib/fight-choice-bot.js — a player who sees only the fight's
// choices (ledger C11). It reads Game.fightChoices(): the choices' labels and
// promises and the scene (how the foes look, what they feel like), never the
// grid or the raw telegraph cells. Shared by scripts/fight-parity.js (the
// parity arm) and the play-loop sim policy (scripts/policies/playloop.js),
// so the policy fights the way the parity proof measured.
//
// It plays like a careful person reading the card: dodge what it has
// learned, use the monster's own counter when one is offered, strike the
// one that matters when in reach, close in otherwise, mend when hurt, and
// run when the fight is lost and the card says running gets clear.
//
//   const B = require('./fight-choice-bot');
//   const st = B.state({ committed });   // one per fight
//   B.turn(P, st)                        // one press; P = {fightChoices, fightChoose}
//   B.drive(Game, st)                    // a whole fight (sims: tbAdvance between turns)
'use strict';
// The grid player's ability plan (scripts/policies/capable.js ACTION_PLAN),
// fed only what the card shows: the same food-priced abilities in the same
// situations, so a sim plays its abilities either way.
const { ACTION_PLAN } = require('../policies/capable');
const ESCAPE = { 'peacemaker.walk_in': 1, 'animal_ken.calm_beast': 1, 'scream_cheese.scream': 1, 'war_cry.bellow': 1, 'pocket_sand.throw_sand': 1, 'fear_aura.loom': 1, 'intimidating_presence.stare_down': 1, 'keepsake.hold': 1, 'keepsake.find_the_gap': 1, 'god.buy_passage': 1, 'raise_earth.raise': 1, 'landslide.quake': 1, 'bribe.pay_off': 1, 'blink.blink': 1, 'switcheroo.swap': 1, 'pack_hunt.sic': 1, 'coin_guard.coins': 1 };
const LOADS = /^(dead_aim|haymaker|ambush|patient_aim|rage|trade_of_blows)\./;

// Before its attack is survived, a foe's health is only how it looks
// (fightChoices.js health_earned): read the words as a rough fraction.
const LOOK = { unhurt: 1, hurt: 0.82, 'badly hurt': 0.55, staggering: 0.27, 'nearly down': 0.07 };
function seen(f) { return f.hp != null ? f.hp : (LOOK[f.look] != null ? LOOK[f.look] : 1); }

// committed: a fight chosen with an army behind you (a titan muster, a
// campaign node). It does not read the race to leave early; it leaves only
// when low, as the grid player does with the same commitment.
// build: an optional (v, st, planPick, strikesNow) => pick hook, the play
// loop's build kit (the abilities the bearer's build holds, ranked by the
// game's buildScore); without it the bot plays the grid player's plan alone.
function state(o) {
  o = o || {};
  return { build: typeof o.build === 'function' ? o.build : null, weapons: typeof o.weapons === 'function' ? o.weapons : null, turn: 0, round: -1, used: {}, abil: {}, log: [], dodged: false, closed: false, backed: false, flipped: false, hist: [], committed: !!o.committed, hp0: null, loaded: false, escTried: false };
}

// Start of a new turn of yours: remember how the fight looked.
function sample(v, st) {
  if (v.round === st.round) return;
  st.round = v.round; st.turn++;
  if (st.hp0 == null && v.scene && v.scene.you) st.hp0 = v.scene.you.hp; st.dodged = false; st.closed = false; st.backed = false; st.flipped = false;
  const sc = v.scene;
  if (!sc) return;
  const foes = {};
  for (const x of sc.foes) foes[x.key] = seen(x);
  st.hist.push({ hp: sc.you.maxHp ? sc.you.hp / sc.you.maxHp : 1, foes });
}

// The foe that matters most: the one the card says to strike (what you
// know works on it), else the one closest to falling.
function targetOf(foes, strikes) {
  const of = (c) => foes.find(x => c.id.endsWith(':' + x.key));
  const known = strikes.find(c => c.counter);
  if (known) return known;
  return strikes.slice().sort((a, b) => seen(of(a) || { hp: 1 }) - seen(of(b) || { hp: 1 }))[0];
}

// THE HAND (w6 r6, w10's sling question: since "Ready" really puts a sling
// in hand, a hunt can leave the bearer holding a sling with no stones, the
// blade stowed. The card then offers no Strike, and the bot never pressed
// the free swap, so it stood and took blows, or ran). weapons() reads the
// pack the way a player knows it: what is in hand (whether it can strike now,
// how hard it hits, ranged or not) and each weapon the card can swap to.
// - What is in hand cannot strike (no ammo) and something else can: take the
//   one that hits hardest. Fists are better than an empty sling.
// - Bare hands with a weapon in the pack: draw the one that hits hardest.
// - A ranged weapon in hand, a foe at arm's length, and a melee weapon that
//   hits harder ready to draw: draw it.
// Free on the card: it costs neither step nor action. Once a turn.
// FB_NOSWAP=1 is the old bot.
function handSwap(v, st) {
  if (process.env.FB_NOSWAP === '1' || !st.weapons || st.swapped === st.turn) return null;
  let w = null;
  try { w = st.weapons(); } catch (e) { console.warn('[choice-bot] weapons', e.message); return null; }
  if (!w || !w.held) return null;
  const swaps = (v.choices || []).filter(c => /^free:swap:/.test(c.id));
  const cand = (w.choices || []).filter(c => c.ready && swaps.some(s => s.id === 'free:swap:' + c.key));
  if (!cand.length) return null;
  const best = cand.slice().sort((a, b) => (b.bonus || 0) - (a.bonus || 0))[0];
  const near = ((v.scene || {}).foes || []).some(f => f.dist != null && f.dist <= 1 && !f.untouchable);
  let pick = null;
  if (!w.held.ready) pick = best;
  else if (w.held.unarmed && best.key !== 'hands' && (best.bonus || 0) > 0) pick = best;
  else if (w.held.type === 'ranged' && near) {
    const melee = cand.filter(c => c.type !== 'ranged' && c.key !== 'hands' && (c.bonus || 0) > (w.held.bonus || 0)).sort((a, b) => b.bonus - a.bonus)[0];
    if (melee) pick = melee;
  }
  if (!pick) return null;
  st.swapped = st.turn;
  return swaps.find(s => s.id === 'free:swap:' + pick.key) || null;
}

// A FREE PRESS (a weapon swap) changes neither place nor turn, and is not a
// refusal: whoever drives the bot must let the turn go on. Read as a refusal,
// it ended the turn, so the bot drew a blade and lost the blow it was drawn
// for (2026-12-24). FB_FREEENDS=1 is the A/B arm: the old reading.
function pressedFree(st) {
  if (process.env.FB_FREEENDS === '1') return false;
  return /^free:/.test(((st && st.log) || []).slice(-1)[0] || '');
}

// ASKING ONE OF THE PARTY (2026-12-24): free on the card, and it only offers
// what would do something, so the bot takes what it reads: somebody hurt to be
// got clear or drawn off, a blow to be stood, a way round behind it. Each once
// a turn. FB_NOASK=1 is the A/B arm.
function askParty(v, st) {
  if (process.env.FB_NOASK === '1') return null;
  if (st.askedTurn !== st.turn) { st.askedTurn = st.turn; st.asked = {}; }
  const c = (v.choices || []).find(x => /^free:order:/.test(x.id) && !x.again && !st.asked[x.id]);
  if (c) { st.asked[c.id] = 1; st.asks = (st.asks || 0) + 1; }
  return c || null;
}

// The card's ability choices scored by the grid player's plan. The plan's
// view is built from the card alone: foes as the scene draws them (how far,
// which way, how they look, whether a blow is winding up), allies, your
// health and food. outmatched: only the verbs that end or stall a fight.
function abilityPick(v, st, outmatched) {
  const sc = v.scene || {}, you = sc.you || {};
  const kcal = you.kcal || 0;
  if (kcal < 500) return null; // the hunger gate refuses everything
  const abil = (v.choices || []).filter(c => /^act:ability:/.test(c.id));
  if (!abil.length) return null;
  const foes = (sc.foes || []).filter(x => !x.untouchable);
  if (!foes.length) return null;
  const mons = foes.map(x => ({ key: x.key, mx: x.dx || 0, my: x.dy || 0, dist: x.dist, hp: Math.round(seen(x) * 100), maxHp: 100,
    telegraph: x.tell ? { turnsLeft: x.tell.landsNext ? 1 : 2 } : null, stunned: x.stunned ? 1 : 0, mdef: { id: x.id } }));
  const allies = (sc.allies || []).map(a => ({ key: a.key, kind: a.kind || 'ally', alive: true, fled: false, hp: Math.round((a.hp || 0) * 100), maxHp: 100, dist: a.dist, mx: a.dx || 0, my: 0 }));
  const dist = (x) => (x.dist != null ? x.dist : Math.max(Math.abs(x.mx || 0), Math.abs(x.my || 0)));
  const inReach = (m) => (v.choices || []).some(c => c.id === 'act:strike:' + m.key);
  const I = {
    f: { fighters: allies }, p: { key: 'p', mx: 0, my: 0, hp: you.hp, maxHp: you.maxHp }, s: { kcal, fightDamageTaken: Math.max(0, (st.hp0 || you.hp || 0) - (you.hp || 0)) },
    mons, turn: st.turn, hp: (you.hp || 0) / Math.max(1, you.maxHp || 100),
    strongest: mons.slice().sort((a, b) => b.hp - a.hp)[0], nearest: mons.slice().sort((a, b) => dist(a) - dist(b))[0],
    adj: mons.filter(m => dist(m) <= 1), dist,
    telegraphed: mons.some(m => m.telegraph && m.telegraph.turnsLeft <= 1),
    canLoad: !st.loaded && mons.some(m => inReach(m) && m.hp >= 25),
    outmatched: !!outmatched, n: (k) => st.abil[k] || 0, want: () => false,
  };
  let best = null;
  const seenKey = {};
  for (const c of abil) {
    const rest = c.id.slice('act:ability:'.length);
    const key = rest.split(':')[0];
    if (seenKey[key] || st.used['refused:' + key]) continue;
    seenKey[key] = 1;
    const plan = ACTION_PLAN[key];
    if (!plan) continue;
    if (outmatched && !ESCAPE[key]) continue;
    const kc = (c.cost && c.cost.kcal) || 0;
    if (kc && kcal < 500 + kc + 50) continue; // stay above the hunger gate after paying
    let r = null;
    try { r = plan(I); } catch (e) { console.warn('[choice-bot] plan ' + key, e.message); }
    if (r == null) continue;
    const sc2 = typeof r === 'number' ? r : r.s;
    const tgt = typeof r === 'number' ? null : r.t;
    const opts = abil.filter(x => x.id.slice('act:ability:'.length).split(':')[0] === key);
    const pick = (tgt && opts.find(x => x.id.endsWith(':' + tgt))) || opts[0];
    if (!best || sc2 > best.sc) best = { c: pick, key, sc: sc2 };
  }
  return best;
}

function turn(P, st) {
  const v = P.fightChoices();
  if (!v || !v.mine) return false;
  sample(v, st);
  // Somebody running from you is no longer the danger: let them go, and see to
  // whoever still means it. FB_CHASE=1 is the bot that runs them down.
  const gone = process.env.FB_CHASE === '1' ? [] : v.scene.foes.filter(x => x.running).map(x => ':' + x.key);
  const C = v.choices.filter(c => !gone.some(k => /^(act:strike|move:close):/.test(c.id) && c.id.endsWith(k)));
  const by = (id) => C.find(c => c.id === id);
  const pre = (p) => C.filter(c => c.id.startsWith(p));
  const you = v.scene.you;
  const hpf = you.maxHp ? you.hp / you.maxHp : 1;
  const foes = v.scene.foes;
  const foeHp = foes.length ? Math.max(...foes.map(seen)) : 0;
  const choose = (c) => { st.log.push(c.id); const r = P.fightChoose(c.id); if (/^act:strike:/.test(c.id)) st.loaded = false; return r; };
  const press = (c) => { choose(c); return true; };
  const pressAbility = (b) => {
    st.abil[b.key] = (st.abil[b.key] || 0) + 1;
    const r = choose(b.c);
    if (r && r.ok === false) st.used['refused:' + b.key] = 1;
    else if (LOADS.test(b.key) || b.loads) st.loaded = true;
    return true;
  };
  // The signature's pinned signs, once it is known: a count you can play
  // to. Boring (the focus group's walkout, the timeslot's bump): hold
  // still, no move, no blow. Quiet (the redactor's starving): nothing loud,
  // no blow and no ability; stepping is fine.
  const signs = (v.scene.signs || []).join(' | ');
  const boring = /BORED: \d\/3|BORING: (\d\/2|bumped|dropped)|STAY STILL: \d/.test(signs);
  const quiet = /QUIET: \d\/2|STARVING/.test(signs);

  // Run when it is lost, read off the scene the way a person would: how
  // the foes look over the last turns says who falls first, or you are low
  // and it is still strong, or the body says it is deadly and it will not
  // weaken; and the card says running gets clear.
  const h = st.hist, n = h.length;
  const homeBound = process.env.FB_HAVEN_ANYWHERE !== '1' && pre('escape:').some(c => c.check && c.check.leavesHaven);
  if (homeBound) st.homeBound = (st.homeBound || 0) + 1;
  let losing = false;
  const counting = boring || quiet;
  // How many more turns the count needs (the sign says where it stands).
  const need = (() => {
    let m;
    if (/STARVING/.test(signs)) return 1;
    if ((m = /QUIET: (\d)\/2/.exec(signs))) return 3 - +m[1];
    if ((m = /BORED: (\d)\/3/.exec(signs))) return 3 - +m[1];
    if ((m = /BORING: (\d)\/2/.exec(signs))) return 2 - +m[1];
    return 1;
  })();
  if (n >= 2 && !st.committed) {
    const a = h[Math.max(0, n - 4)], z = h[n - 1], turns = (n - 1) - Math.max(0, n - 4);
    // Progress on them: how much each one seen then has weakened since (one
    // gone counts whole); what is left is all of them now, newcomers too.
    let done = 0, left = 0;
    for (const k of Object.keys(a.foes)) done += Math.max(0, a.foes[k] - (z.foes[k] != null ? z.foes[k] : 0));
    for (const k of Object.keys(z.foes)) left += z.foes[k];
    const dHp = (a.hp - z.hp) / turns, dFoe = done / turns;
    const rtd = dHp > 0 ? z.hp / dHp : Infinity, rtk = dFoe > 0 ? left / dFoe : Infinity;
    const deadly = foes.some(f => /death|dangerous/.test(f.feel || ''));
    const death = foes.some(f => /death/.test(f.feel || ''));
    // A race needs three turns to read; a thing that feels like death and
    // that will not weaken is read in two.
    // A slow bleed is not a lost fight: the race counts only when you would
    // fall within ten turns at this rate.
    // The two-turn read of a deadly thing needs it to be hurting you.
    // Blows that leave you a few turns from falling are read at once.
    // At Haven the card says what running leaves (check.leavesHaven, w7
    // 4f2027f77): the monster goes on to the door and the people at home
    // meet it. A race you lose slowly is then fought down, not handed to
    // them: the race counts only when you would fall within three turns.
    // A thing that will not weaken, or a low bar, is a run as anywhere (you
    // soften nothing for them by staying). FB_HAVEN_ANYWHERE=1 is the A/B arm.
    const horizon = homeBound ? 3 : 10;
    losing = (n >= 3 && ((rtd < horizon && rtd < rtk * 0.85) || (deadly && rtk > 20))) || (death && rtk > 20 && (n >= 3 || z.hp < 0.8));
    // Playing to a count, the count is the progress: run only when you
    // would fall before it comes due.
    // The last blow is the rate to fear while you wait out a count.
    const last = Math.max(0, h[n - 2].hp - z.hp);
    const rtdLast = last > 0 ? z.hp / last : Infinity;
    if (counting) losing = Math.min(rtd, rtdLast) < need + 0.5;
  }
  // STALLED (2026-12-28, seed 9404's first Haven fight): alone, and three
  // turns of your own moves have not weakened anything. Every turn the
  // Hushpuppy's Harass showed it would land next, so the bot stepped back out
  // of reach (a Harass follows you: the step saves nothing), had nothing to
  // strike, threw sand and held still, for 50 rounds, and died with the wolf
  // unhurt. Then the stalling moves are not working: close and strike. Not
  // while playing to a count (that waiting is the progress), and not with
  // people beside you (their blows are progress the scene counts too, and
  // holding still for them is a choice). FB_NOSTALL=1 is the old bot.
  let stalled = false;
  if (process.env.FB_NOSTALL !== '1' && n >= 4 && !counting && foes.length && !((v.scene.allies || []).length)) {
    const a = h[n - 4], z = h[n - 1];
    let done = 0;
    for (const k of Object.keys(a.foes)) done += Math.max(0, a.foes[k] - (z.foes[k] != null ? z.foes[k] : 0));
    stalled = done <= 0;
  }
  if (stalled) st.stalls = (st.stalls || 0) + 1;
  const low = st.committed ? hpf < 0.35 : (hpf < 0.3 && foeHp > 0.4);
  if (low || losing) {
    // One try at a verb that ends or stalls the fight before running (the
    // grid player's escape ability).
    if (!st.escTried && !v.acted) {
      st.escTried = true;
      const esc = abilityPick(v, st, true);
      if (esc) return pressAbility(esc);
    }
    const runs = pre('escape:').filter(c => c.check);
    const run = waysOut(runs)[0], deadly = runs.some(c => c.check.finishes);
    // Turning your back within its reach gives it a free blow: step out of
    // reach first when the card says that move does it.
    const back = outOfReach(C);
    if (((run && run.check.blows.length) || deadly) && back && !st.backed) { st.backed = true; return press(back); }
    if (run && (!run.check.blows.length || hpf > 0.15)) return press(run);
    // Not clear yet, but the card says it tires: run anyway and wear it down
    // (the grid's chase: a faster chaser gives up after its pursuits).
    const wear = runs.find(c => c.id === 'escape:haul' && !c.check.finishes && /tires after/.test(c.promise));
    if (wear && (losing || low) && hpf > 0.2) return press(wear);
  }
  // The hand first: a free swap (no step, no action) before the dodge and
  // the blow it makes possible.
  const sw = handSwap(v, st);
  if (sw) return press(sw);
  const ask = askParty(v, st);
  if (ask) return press(ask);
  // Playing to the count: a still turn (boring), or a quiet one.
  if (boring && !v.acted && by('end:hold')) return press(by('end:hold'));
  // Dodge first: the card promised it misses you there.
  if (!st.dodged && by('move:clear')) { st.dodged = true; return press(by('move:clear')); }
  // A blow winding up to land next that the card cannot place yet (not yet
  // survived, so no "Out of ..." is offered): the scene shows the windup
  // (the Highbeam Deer's "MOVE"), so move. A beam or line is aimed down a
  // lane at you: a step to the side leaves it; anything else, a step back
  // (lead 2026-12-17, w7's death anatomy). Once a turn. FB_NOTELLSTEP=1 is
  // the A/B arm.
  if (!stalled && !st.dodged && v.moveLeft > 0 && process.env.FB_NOTELLSTEP !== '1' && foes.some(x => x.tell && x.tell.landsNext && !x.tell.firing)) {
    const beam = foes.some(x => x.tell && x.tell.landsNext && x.tell.beam);
    const mv = beam ? (pre('move:side:')[0] || by('move:back')) : (by('move:back') || pre('move:side:')[0]);
    if (mv) { st.dodged = true; return press(mv); }
  }
  // What you know works on it, once per foe per fight (the trick, as the
  // card names it); a strike it names is the target below.
  st.ctr = st.ctr || {};
  const trick = C.find(c => c.counter && !/^act:strike:/.test(c.id) && !st.ctr[c.id] && (c.group !== 'move' || v.moveLeft > 0) && (c.group === 'move' || !v.acted));
  if (trick) { st.ctr[trick.id] = st.turn; return press(trick); }
  if (quiet) {
    // Quiet is not standing in its reach: step back (a step is not loud).
    const back = by('move:back');
    if (back && v.moveLeft > 0 && !st.backed) { st.backed = true; return press(back); }
    const e = by('end:done') || by('end:hold');
    if (e) return press(e);
  }
  if (!v.acted) {
    // Somebody in reach is bleeding their last, and the card says so: hold it.
    const hold = C.find(c => c.check && c.check.kind === 'hold' && c.check.ends);
    if (hold) return press(hold);
    // The monster's own counter, when the card offers one (not every turn
    // the same: a verb pressed last turn waits a turn).
    const sig = pre('act:sig:').filter(c => !c.risky && !(st.used[c.id] >= st.turn - 1))[0];
    if (sig) { st.used[sig.id] = st.turn; return press(sig); }
    // A loaded blow (an aim, a haymaker) is spent on the next strike.
    const strikesNow = pre('act:strike:').filter(c => !c.risky);
    if (st.loaded && strikesNow.length) return press(targetOf(foes, strikesNow));
    // Stalled (above): the blow before any ability, and closing in for it.
    if (stalled) {
      if (strikesNow.length) return press(targetOf(foes, strikesNow));
      const close = pre('move:close:')[0];
      if (close && v.moveLeft > 0 && !st.closed) { st.closed = true; return press(close); }
    }
    // Food-priced abilities where the grid player would use them; a minor
    // one (a read, a stance) does not take the place of a blow in reach.
    const ab = abilityPick(v, st, false);
    // The build's own verbs before the general plan's, when the hook names one.
    let bk = null;
    if (st.build) { try { bk = st.build(v, st, ab, strikesNow); } catch (e) { console.warn('[choice-bot] build kit', e.message); } }
    if (bk) return pressAbility(bk);
    if (ab && (ab.sc >= 4 || !strikesNow.length)) return pressAbility(ab);
    // With people beside you, call them together once (rally, war cry).
    for (const id of ['act:warcry', 'act:rally']) { const c = by(id); if (c && foeHp > 0.5 && !st.used[id]) { st.used[id] = st.turn; return press(c); } }
    const strikes = pre('act:strike:').filter(c => !c.risky);
    if (strikes.length) return press(targetOf(foes, strikes));
  }
  // The card says striking is muted and a move flips it: move.
  if (v.blocked && v.blocked.strike && v.moveLeft > 0 && !st.flipped) {
    const mv = pre('move:side:')[0] || pre('move:close:')[0] || by('move:back');
    if (mv) { st.flipped = true; return press(mv); }
  }
  // Nothing to hit: close in on the one that matters (only if it ends
  // within reach, or toward it).
  if (v.moveLeft > 0 && !v.acted && !st.closed && !st.dodged) {
    const closes = pre('move:close:');
    const close = closes[0];
    if (close) { st.closed = true; return press(close); }
  }
  // Out of reach and nothing else.
  if (!v.acted) {
    const strikes = pre('act:strike:');
    if (strikes.length) return press(strikes[0]);
  }
  const end = by('end:done') || by('end:hold');
  if (end) return press(end);
  return false;
}

// One whole fight, for sims: turns until it ends (the engine plays the
// others' turns; tbAdvance steps them where a sim needs it).
function drive(Game, st) {
  const f0 = Game.tbfight;
  let g = 0;
  const P = { fightChoices: () => Game.fightChoices(), fightChoose: (id) => Game.fightChoose(id) };
  const pos = () => { const p = Game.tbFighter('p'); return JSON.stringify([f0.round, p && [p.mx, p.my, p.moveLeft, p.acted]]); };
  while (Game.tbfight === f0 && !f0.over && g++ < 400) {
    if (Game.over) break;
    if (Game.tbIsPlayerTurn()) {
      const before = pos();
      let ok = false;
      try { ok = turn(P, st); } catch (e) { console.warn('[choice-bot] turn', e.message); ok = false; }
      if (ok && pressedFree(st)) continue;
      if ((!ok || before === pos()) && Game.tbfight === f0 && !f0.over && Game.tbIsPlayerTurn()) Game.tbPlayerWait();
    } else Game.tbAdvance();
  }
  return st;
}

// Ways out that get clear, fewest blows first. One the card says would finish
// you (check.finishes: the free blow, once felt) is no way out.
function waysOut(choices) {
  return (choices || []).filter(c => /^escape:/.test(c.id) && c.check && c.check.clear && !c.check.finishes)
    .sort((a, b) => (a.check.blows.length - b.check.blows.length) || (a.id === 'escape:haul' ? -1 : 1));
}
// The step the card says takes you out of its reach, so there is no free blow.
function outOfReach(choices) {
  return (choices || []).find(c => c.id === 'move:back' && /out of (its|their) reach/.test(c.promise || '')) || null;
}

module.exports = { waysOut, outOfReach, state, turn, drive, seen, LOOK, handSwap, pressedFree, askParty };
