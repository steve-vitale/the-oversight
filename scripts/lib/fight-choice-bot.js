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

// Before its attack is survived, a foe's health is only how it looks
// (fightChoices.js health_earned): read the words as a rough fraction.
const LOOK = { unhurt: 1, hurt: 0.82, 'badly hurt': 0.55, staggering: 0.27, 'nearly down': 0.07 };
function seen(f) { return f.hp != null ? f.hp : (LOOK[f.look] != null ? LOOK[f.look] : 1); }

// committed: a fight chosen with an army behind you (a titan muster, a
// campaign node). It does not read the race to leave early; it leaves only
// when low, as the grid player does with the same commitment.
function state(o) {
  o = o || {};
  return { turn: 0, round: -1, used: {}, log: [], dodged: false, closed: false, backed: false, flipped: false, hist: [], committed: !!o.committed };
}

// Start of a new turn of yours: remember how the fight looked.
function sample(v, st) {
  if (v.round === st.round) return;
  st.round = v.round; st.turn++; st.dodged = false; st.closed = false; st.backed = false; st.flipped = false;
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

function turn(P, st) {
  const v = P.fightChoices();
  if (!v || !v.mine) return false;
  sample(v, st);
  const C = v.choices;
  const by = (id) => C.find(c => c.id === id);
  const pre = (p) => C.filter(c => c.id.startsWith(p));
  const you = v.scene.you;
  const hpf = you.maxHp ? you.hp / you.maxHp : 1;
  const foes = v.scene.foes;
  const foeHp = foes.length ? Math.max(...foes.map(seen)) : 0;
  const press = (c) => { st.log.push(c.id); P.fightChoose(c.id); return true; };

  // Run when it is lost, read off the scene the way a person would: how
  // the foes look over the last turns says who falls first, or you are low
  // and it is still strong, or the body says it is deadly and it will not
  // weaken; and the card says running gets clear.
  const h = st.hist, n = h.length;
  let losing = false;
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
    losing = (n >= 3 && ((rtd < 10 && rtd < rtk * 0.85) || (deadly && rtk > 20))) || (death && rtk > 20 && (n >= 3 || z.hp < 0.8));
  }
  const low = st.committed ? hpf < 0.35 : (hpf < 0.3 && foeHp > 0.4);
  if (low || losing) {
    const runs = pre('escape:').filter(c => c.check);
    const run = runs.filter(c => c.check.clear)
      .sort((a, b) => (a.check.blows.length - b.check.blows.length) || (a.id === 'escape:haul' ? -1 : 1))[0];
    // Turning your back within its reach gives it a free blow: step out of
    // reach first when the card says that move does it.
    const back = by('move:back');
    if (run && run.check.blows.length && back && /out of its reach/.test(back.promise) && !st.backed) { st.backed = true; return press(back); }
    if (run && (!run.check.blows.length || hpf > 0.15)) return press(run);
    // Not clear yet, but the card says it tires: run anyway and wear it down
    // (the grid's chase: a faster chaser gives up after its pursuits).
    const wear = runs.find(c => c.id === 'escape:haul' && /tires after/.test(c.promise));
    if (wear && (losing || low) && hpf > 0.2) return press(wear);
  }
  // Dodge first: the card promised it misses you there.
  if (!st.dodged && by('move:clear')) { st.dodged = true; return press(by('move:clear')); }
  // What you know works on it, once per foe per fight (the trick, as the
  // card names it); a strike it names is the target below.
  st.ctr = st.ctr || {};
  const trick = C.find(c => c.counter && !/^act:strike:/.test(c.id) && !st.ctr[c.id] && (c.group !== 'move' || v.moveLeft > 0) && (c.group === 'move' || !v.acted));
  if (trick) { st.ctr[trick.id] = st.turn; return press(trick); }
  if (!v.acted) {
    // Mend when hurt (a food-priced ability that heals).
    const mend = pre('act:ability:').find(c => /heal|mend|patch|tend|bandage/i.test(c.label + ' ' + (c.promise || '')));
    if (hpf < 0.45 && mend && !st.used[mend.id]) { st.used[mend.id] = st.turn; return press(mend); }
    // The monster's own counter, when the card offers one (not every turn
    // the same: a verb pressed last turn waits a turn).
    const sig = pre('act:sig:').filter(c => !c.risky && !(st.used[c.id] >= st.turn - 1))[0];
    if (sig) { st.used[sig.id] = st.turn; return press(sig); }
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
  if (v.moveLeft > 0 && !v.acted && !st.closed) {
    const closes = pre('move:close:');
    const close = closes[0];
    if (close) { st.closed = true; return press(close); }
  }
  // Out of reach and nothing else: an offensive ability now and then.
  if (!v.acted) {
    const atk = pre('act:ability:').find(c => !st.used[c.id] && !/heal|mend|patch|tend|bandage/i.test(c.label));
    if (atk && foeHp > 0.5 && (st.turn - (st.lastAbility || -9)) >= 3) { st.used[atk.id] = st.turn; st.lastAbility = st.turn; return press(atk); }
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
      if ((!ok || before === pos()) && Game.tbfight === f0 && !f0.over && Game.tbIsPlayerTurn()) Game.tbPlayerWait();
    } else Game.tbAdvance();
  }
  return st;
}

module.exports = { state, turn, drive, seen, LOOK };
