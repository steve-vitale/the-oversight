#!/usr/bin/env node
// test-fights-lane-reach.js — what the census cannot see, proved in a
// play-loop game (ledger C11, C15; lane fights 2026-12-28).
//   exposure: live only through wrappers on endDay and npcGossipAbout; the
//     play-loop bot's days end through endDay, so the fire's naming runs.
//   party-formal: live only through wrappers on startCombat, tbDamage and
//     tbEnd; a fight on the place screen's card runs all three (its threat
//     check, a braced ally taking 0.6 of a blow, the per-fight orders cleared).
//   safety-nets: the System's aid quest, offered by the day's tick, is a Haven
//     ask in the play loop (havenAsks 'aqoffer') and taking it runs the same
//     answerAidQuest.
//   abilityActions / buildarounds: every action the classic ability bar
//     offers is somewhere in the play loop: explore, field and camp on the
//     place screen (placeSkillActions), social in the talk
//     (socialAbilityChoices), combat on the fight card (fightChoices).
//
//   node scripts/test-fights-lane-reach.js
'use strict';
const path = require('path');
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(__dirname, 'sim-harness.js'));
const { playloop } = require(path.join(__dirname, 'policies', 'playloop.js'));

(async () => {
  const T = K.reporter('fights-lane-reach');

  T.section('exposure: the fire hears it at the end of every play-loop day');
  {
    const { Game } = await loadGame({ seed: 9105 });
    await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
    let fires = 0, gossip = 0;
    const fire = Game.exposureFireTick; Game.exposureFireTick = function () { fires++; return fire.apply(this, arguments); };
    const day0 = Game.state.scholar.day;
    await quietLog(() => runDays(Game, playloop, { days: 3 }));
    const days = Game.state.scholar.day - day0;
    T.ok('the play-loop bot played days', days >= 2, { days });
    T.ok('exposure\'s endDay wrapper ran once a day', fires >= days, { fires, days });
    void gossip;
  }

  T.section('party-formal: a fight on the card runs its wrappers');
  {
    const Game = await K.load({ seed: 9106 });
    let threat = 0, formal = 0;
    const tc = Game.partyThreatCheck; Game.partyThreatCheck = function () { threat++; return tc.apply(this, arguments); };
    const mf = F.meet(Game, 'gallowdeer', { i: 0, known: true, party: 2 });
    T.ok('a fight with two of yours on the place screen', !!mf && Game.fightInPlace());
    T.ok('startCombat\'s wrapper ran (the threat check)', threat >= 1, { threat });
    const ally = Game.tbfight.fighters.find(x => x.kind === 'villager' && x.alive);
    ally.holding = true;
    const hp0 = ally.hp;
    Game.tbDamage(ally.key, 10, 'test blow', null, {});
    T.ok('tbDamage\'s wrapper: a braced ally takes 0.6 of the blow', !ally.holding && hp0 - ally.hp <= 6 && hp0 - ally.hp > 0, { took: hp0 - ally.hp });
    const st = Game.partyFormalState; Game.partyFormalState = function () { formal++; return st.apply(this, arguments); };
    ally.order = 'hold';
    // Ended as the card ends it: the way out pressed.
    const run = (Game.fightChoices().choices || []).find(c => c.group === 'escape');
    if (run) Game.fightChoose(run.id);
    if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
    T.ok('tbEnd\'s wrapper ran: orders cleared', formal >= 1 && ally.order == null, { formal, order: ally.order });
  }

  T.section('safety-nets: the aid quest is a Haven ask in the play loop');
  {
    const Game = await K.load({ seed: 9107 });
    K.newRun(Game);
    const st = Game.state;
    st.systemArrived = true; st.scholar.day = 10;
    // PREPARED: the village reads as struggling (the quest's own trigger).
    Game.aidQuestStruggle = () => ({ struggling: true, why: 'hunger', hunger: true });
    const q = Game.offerAidQuest();
    T.ok('the System offers a quest', !!q && !!st.pendingAidQuest);
    const ask = (Game.havenAsks() || []).find(a => a.kind === 'aqoffer');
    T.ok('it is a Haven ask with Take and Refuse', ask && ask.choices.some(c => c.id === 'accept') && ask.choices.some(c => c.id === 'refuse'), ask);
    if (ask) Game.havenAnswer(ask.id, 'accept');
    T.ok('taken there, the quest is active (answerAidQuest)', !!st.activeAidQuest && !st.pendingAidQuest);
  }

  T.section('abilityActions and buildarounds: every bar action has a place in the play loop');
  {
    const Game = await K.load({ seed: 9108 });
    K.newRun(Game);
    const s = Game.state.scholar;
    const all = Game.data.abilities.abilities || Game.data.abilities;
    s.abilities = (Array.isArray(all) ? all : Object.values(all)).map(a => a.id);
    s.kcal = 5000;
    const bar = (Game.activatableAbilities() || []).filter(a => a.available);
    const place = new Set(Game.placeSkillActions().map(a => a.id));
    const vid = (Game.state.village.roster || []).find(id => id !== Game.villagerId);
    Game.state.village.trust[vid] = 60;
    Game.havenTalk(vid);
    const talk = new Set(Game.socialAbilityChoices(vid).map(a => a.id.slice(8)));
    Game.havenTalkEnd(vid);
    const lost = bar.filter(a => !place.has(a.id) && !talk.has(a.id)).map(a => a.id + '[' + a.context + ']');
    T.ok('out of a fight: each is on the place screen or in the talk', bar.length > 10 && !lost.length, JSON.stringify(lost));
    T.ok('the build-around\'s verb (trophy_room\'s mark) is on the place screen', place.has('trophy_room.mark'));
    const mf = F.meet(Game, 'gallowdeer', { i: 0, known: true });
    T.ok('a fight on the card', !!mf && Game.fightInPlace());
    // (a new run for the fight: every ability again, and food to spend)
    Game.state.scholar.abilities = (Array.isArray(all) ? all : Object.values(all)).map(a => a.id);
    Game.state.scholar.kcal = 5000;
    while (!Game.tbIsPlayerTurn() && Game.tbfight && !Game.tbfight.over) Game.tbAdvance();
    const ids = (Game.fightChoices().choices || []).map(c => c.id).concat((Game.fightChoices().ground || []).map(c => c.id));
    const cb = (Game.combatBarAbilityActions() || []).filter(a => a.ok);
    const unseen = cb.filter(a => {
      if (ids.some(i => i === `act:ability:${a.aid}.${a.act}` || i.indexOf(`act:ability:${a.aid}.${a.act}:`) === 0)) return false;
      const tc = a.needsTarget && Game.abilityTargetChoices ? Game.abilityTargetChoices(a.aid, a.act) : null;
      return !(tc && !(tc.choices || []).length); // nothing to aim at: nothing to offer
    }).map(a => a.aid + '.' + a.act);
    T.ok('in a fight: each combat action the bar offers is on the card', cb.length > 5 && !unseen.length, JSON.stringify({ offered: cb.length, unseen }));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
