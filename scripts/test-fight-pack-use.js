#!/usr/bin/env node
// test-fight-pack-use.js — what you carry is usable in a fight on the place
// screen (ledger C11, C15). The classic pack let a bearer use a first-aid kit,
// sutures or medicine mid-fight, at the cost of the action (game.js useItem,
// spendCombatAction). The play loop's pack closes in a fight, so the fight
// card offers them itself: one 'Use from your pack' row that opens every
// usable thing (Game.isUsable), never a bonded one, run through useItem.
//
//   node scripts/test-fight-pack-use.js
//   node scripts/test-fight-pack-use.js --control   # the card drops the pack: must fail
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('fight-pack-use' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: 9101 });
  if (CONTROL) { const base = Game.isUsable; Game.isUsable = function (it) { return Game.inCombat() ? false : base.call(this, it); }; }
  const mf = F.meet(Game, 'gallowdeer', { i: 0, known: true });
  T.ok('a fight is met on the place screen', !!mf && Game.fightInPlace());
  const s = Game.state.scholar, items = Game.data.items;
  const give = (id, units, more) => { const d = items.find(x => x.id === id); s.inventory.push(Object.assign({ itemId: id, name: d.name, units, kg: d.kg || 0.2 }, more)); return s.inventory.length - 1; };
  give('field_sutures', 2);
  give('surgeons_kit', 1, { bonded: true }); // yours: never used up
  give('gravel', 3);                          // not a thing you use
  const p = Game.tbFighter('p');
  p.hp = Math.max(1, Math.round(p.maxHp * 0.4)); s.health = p.hp;
  const v = Game.fightChoices();
  const use = v.choices.filter(c => /^act:use:/.test(c.id));
  T.ok('the sutures are offered, under one row that opens what you carry', use.some(c => /:field_sutures$/.test(c.id) && c.fold && c.fold.key === 'act:use'), use.map(c => c.id));
  T.ok('what is bonded to you is not offered', !use.some(c => /:surgeons_kit$/.test(c.id)));
  T.ok('what is not usable is not offered', !use.some(c => /:gravel$/.test(c.id)));
  const row = use.find(c => /:field_sutures$/.test(c.id));
  T.ok('the row says what it does and what it costs', row && /Heals up to 40/.test(row.promise) && /Your action/.test(row.promise), row && row.promise);
  const hp0 = p.hp, n0 = s.inventory.find(x => x.itemId === 'field_sutures').units;
  const r = row ? Game.fightChoose(row.id) : { ok: false };
  const q = Game.tbFighter('p'), left = (s.inventory.find(x => x.itemId === 'field_sutures') || { units: 0 }).units;
  T.ok('pressed, it is used: one fewer', r.ok && left === n0 - 1, { r, n0, left });
  T.ok('it heals the fighter', q && q.hp > hp0, { before: hp0, after: q && q.hp });
  T.ok('it costs the action, as the classic pack did', !Game.tbIsPlayerTurn() || (q && q.acted));
  // A row for a thing no longer where it was is refused, saying so.
  if (Game.tbfight && !Game.tbfight.over) {
    while (!Game.tbIsPlayerTurn() && Game.tbfight && !Game.tbfight.over) Game.tbAdvance();
    const again = Game.fightChoices().choices.find(c => /:field_sutures$/.test(c.id));
    if (again) {
      const idx = +again.id.split(':')[2];
      s.inventory.splice(idx, 1);
      const r2 = Game.fightChoose(again.id);
      T.ok('a thing gone from the pack is not used', !r2.ok, r2);
    }
  }
  // The play-loop sim player uses it too (fight-choice-bot st.pack, set by
  // scripts/policies/playloop.js): hurt, with sutures, its turn presses them.
  {
    const B = require('./lib/fight-choice-bot');
    const bot = (pack) => {
      F.meet(Game, 'gallowdeer', { i: 0, known: true });
      const d = items.find(x => x.id === 'field_sutures');
      Game.state.scholar.inventory.push({ itemId: 'field_sutures', name: d.name, units: 2, kg: d.kg || 0.2 }); // (a new run: its own pack)
      const me = Game.tbFighter('p');
      me.hp = Math.max(1, Math.round(me.maxHp * 0.35)); Game.state.scholar.health = me.hp;
      while (!Game.tbIsPlayerTurn() && Game.tbfight && !Game.tbfight.over) Game.tbAdvance();
      const st = B.state({ pack });
      for (let i = 0; i < 4 && Game.tbfight && !Game.tbfight.over && Game.tbIsPlayerTurn() && !Game.tbFighter('p').acted; i++) B.turn(Game, st);
      return st.log;
    };
    const withPack = bot(true), without = bot(false);
    T.ok('the play-loop player, hurt, uses the sutures from the pack', withPack.some(id => /^act:use:\d+:field_sutures$/.test(id)), withPack);
    T.ok('the parity arm (no pack) does not', !without.some(id => /^act:use:/.test(id)), without);
    // Through the play loop's own fight (choiceFight builds the bot with the
    // pack on and counts plPackUsed when it is used).
    const PL = require('./policies/playloop');
    F.meet(Game, 'gallowdeer', { i: 0, known: true });
    const d = items.find(x => x.id === 'field_sutures');
    Game.state.scholar.inventory.push({ itemId: 'field_sutures', name: d.name, units: 2, kg: d.kg || 0.2 });
    const me = Game.tbFighter('p');
    me.hp = Math.max(1, Math.round(me.maxHp * 0.35)); Game.state.scholar.health = me.hp;
    while (!Game.tbIsPlayerTurn() && Game.tbfight && !Game.tbfight.over) Game.tbAdvance();
    const P = PL.field.surface(Game), ctx = { _quiet: true };
    for (let i = 0; i < 4 && Game.tbfight && !Game.tbfight.over && Game.tbIsPlayerTurn() && !Game.tbFighter('p').acted; i++) PL.averse.choiceFight(P, ctx);
    T.ok('the play loop\'s own fight uses the pack and counts it (plPackUsed)', (ctx.plPackUsed || 0) >= 1 && ((ctx.plFight || {}).st || { log: [] }).log.some(id => /^act:use:/.test(id)), { used: ctx.plPackUsed, log: ((ctx.plFight || {}).st || {}).log });
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
