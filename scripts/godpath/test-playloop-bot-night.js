'use strict';
// THE PLAYLOOP BOT PLAYS THE NIGHT (C1, lane long 2026-12-28). The knowing
// lane's C4 screening (evidence/2026-12-28/knowing-time-of-day) found the
// play-loop bot met nothing at night: the night out, the trouble card, the
// line walker meeting and the pack in a fight were proven only by tests and
// touch. scripts/policies/playloop.js now uses them as a sensible player:
// - sleepOut: past dusk with home two legs or more away, sleep where you
//   stand (journeys nightOutRead/nightOutDo) instead of walking the dark;
//   controls: home one leg away, still dusk, hurt;
// - meetTrouble: the trouble card's choice (journeys troubleRead/troubleDo);
//   control: nothing pending;
// - fieldStores: speak with another haven's line walker met on this ground;
//   food for their fire only when Haven is well stocked;
// - packInFight: a healing item (else a ration) when badly hurt, a gravity
//   well when two or more are in reach; control: healthy, nothing pressed.
const K = require('./lib'), T = K.reporter('playloop-bot-night');
const PL = require('../policies/playloop');
const N = PL.night;

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 777) });
  K.newRun(G);
  const P = PL.field.surface(G), s = G.state.scholar;
  K.standWild(G);
  s.health = 100; s.kcal = 2000;
  const j3 = { kind: 'home', path: [{}, {}, {}], at: 0 }, j1 = { kind: 'home', path: [{}], at: 0 };

  T.section('a night out');
  while ((G.dayPart || 0) < 2) G.endDayPart();
  let ctx = {}, day = s.day;
  T.ok('control: at dusk the bot walks on (the night out waits for night)', N.sleepOut(P, ctx, j3, false) === false && s.day === day, G.dayPart);
  while ((G.dayPart || 0) < 3) G.endDayPart();
  T.ok('setup: the night is offered here', !!(P.nightOutRead() || {}).ok, JSON.stringify(P.nightOutRead()));
  T.ok('control: home one leg away, the bot walks it', N.sleepOut(P, ctx, j1, false) === false && s.day === day && ctx.plNightOutNear === 1, JSON.stringify(ctx));
  s.health = 30;
  T.ok('control: hurt below the mark, the bot does not lie out', N.sleepOut(P, ctx, j3, false) === false && s.day === day && ctx.plNightOutHurt === 1);
  s.health = 100;
  const slept = N.sleepOut(P, ctx, j3, false);
  T.ok('home three legs away at night: the bot sleeps where it stands and wakes out there', slept === true && s.day === day + 1 && !G.journeyAtHome() && ctx.plNightOut === 1, JSON.stringify({ slept, day: s.day, ctx }));

  T.section('trouble that will not go around');
  ctx = {};
  T.ok('control: nothing pending, nothing pressed', N.meetTrouble(P, ctx) === false && !ctx.plTrouble);
  G.pendingEncounter = true; G.pendingMonsterId = (G.data.monsters.find(m => m && m.id && !m.titan && (m.hp || 0) < 80) || G.data.monsters[0]).id;
  const met = N.meetTrouble(P, ctx);
  T.ok('a thing out of the thicket: the card\'s Face it is pressed and the fight starts', met === true && G.inCombat() && ctx.plTrouble_thicket_face === 1, JSON.stringify(ctx));

  T.section('a line walker met on this ground (stub screen)');
  const presses = [];
  const stub = (acts, days) => ({
    fieldStoreActions: () => acts, fieldStoreDo: (id) => { presses.push(id); return { ok: true }; }, fieldStoreBuryOptions: () => [],
    snaresOnMap: () => [], status: () => ({ pantryDays: days }), st: () => ({ scholar: { day: 9 } }),
  });
  let c2 = {};
  N.fieldStores(stub([{ id: 'meet:v1', label: 'Speak with Ada of Elm' }, { id: 'meetgift:v1' }], 3), c2);
  T.ok('the bot speaks with them; Haven short, it keeps its food', presses.join() === 'meet:v1' && c2.plLineMeet === 1 && !c2.plLineGift, presses.join());
  presses.length = 0; c2 = {};
  N.fieldStores(stub([{ id: 'meetgift:v1' }], 20), c2);
  N.fieldStores(stub([{ id: 'meetgift:v1' }], 20), c2);
  T.ok('Haven well stocked: food for their fire, once a week', presses.join() === 'meetgift:v1' && c2.plLineGift === 1, presses.join());

  T.section('the pack in a fight (stub card)');
  const fp = [];
  const FP = { fightChoose: (id) => fp.push(id) };
  const card = (hp, foes, extra) => ({ mine: true, acted: false, scene: { you: { hp, maxHp: 100, x: 0, y: 0 }, foes }, choices: [{ id: 'act:use:2:bandage', promise: 'Heals up to 10. Your action.' }, { id: 'act:use:4:salve', promise: 'Heals up to 30. Your action.' }, { id: 'act:eat' }].concat(extra || []) });
  let c3 = { plFight: {} };
  T.ok('control: healthy, nothing from the pack', N.packInFight(FP, c3, card(80, [{ dist: 3 }])) === false && fp.length === 0);
  T.ok('badly hurt: the item that heals most', N.packInFight(FP, c3, card(30, [{ dist: 1 }])) === true && fp[0] === 'act:use:4:salve', fp.join());
  fp.length = 0;
  const v2 = card(30, [{ dist: 1 }]); v2.choices = [{ id: 'act:eat' }];
  T.ok('badly hurt with no healing item: a ration', N.packInFight(FP, c3, v2) === true && fp[0] === 'act:eat', fp.join());
  T.ok('a ration the card does not take is not pressed again that turn (no endless eating)', N.packInFight(FP, c3, v2) === false && fp.length === 1, fp.join());
  fp.length = 0;
  T.ok('two in reach and a gravity well carried: the well, once a fight', N.packInFight(FP, c3, card(80, [{ dist: 1 }, { dist: 1 }], [{ id: 'act:well' }])) === true && fp[0] === 'act:well' && N.packInFight(FP, c3, card(80, [{ dist: 1 }, { dist: 1 }], [{ id: 'act:well' }])) === false, fp.join());
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
