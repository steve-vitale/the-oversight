#!/usr/bin/env node
// test-aid-answer.js (F2, 2026-12-29). Steve: "Rivals need to play the game
// like any other village." Whether a linked village comes to Haven's call,
// and how the switchboard's hands treat a message, come from who and how
// they are, not rolls (comms.js aidAnswerOf, aidAskVillage, aidSystemRelay,
// switchboardRoute, confrontSwitchboard):
//   1. stores: a village in famine, or whose food will not last until the
//      party is home, stays home, said as its stores; with them it comes
//   2. people: everyone who would stand for it (grown, alive, willing by
//      temperament), less its leader, goes, no cap; a plea that sounds small
//      brings the champion alone; with nobody but the leader it stays home
//   3. no nerve line: a timid leader's people come to a wave 3 and to a plea
//      that sounds small, as a bold one's do; who walks is who would stand
//   4. the System's shout reaches the known stranger nearer Haven than every
//      linked fire, and nobody when every stranger is farther
//   5. the hands: an honest holder puts a plea first; a schemer softens a plea
//      and a refusal and sits on other news; a cautious one holds a refusal;
//      a known schemer owns the edits, one softened line is owned, several
//      from clean hands are denied
//   6. no roll: each of these is the same whatever the dice
// CONTROL: a trust-only answer accepts the ask of a village with no stores,
// which check 1 refuses. CONTROL 2: an answer with a leader's goBold nerve
// gate put back refuses the timid leader's wave 3 and small plea, which check
// 3 accepts.
// Usage: node scripts/test-aid-answer.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const G = await K.load({ seed: 777010 });
  K.newRun(G);
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const s = G.state.scholar;
  s.day = 20; G.state.systemArrived = true; G.state.networkLive = true;
  const hav = G.havenNodeXY();
  const POP = 10, DAY = POP * 2000;
  const people = (temper, leadTemper) => Array.from({ length: POP }, (_, i) => ({ id: 'p' + i, name: 'Name' + i + ' Ash', age: 30, temperament: i === 0 ? (leadTemper || temper) : temper, alive: true }));
  function ally(o) {
    const ov = { id: 'va', name: 'Ashford', x: hav.x + 2, y: hav.y, population: POP, day: 1, pantryKcal: o.kcal, opinion: 20, generated: true, rumored: true, roster: people(o.temper || 'bold', o.lead), faces: null, crisis: null, aidFaces: null };
    G.state.otherVillages = [ov];
    const m = G.mshipState(); m.links = [];
    G._formLink('va', {}, null);
    G.linkWith('va').trust = 70; G.linkWith('va').aidDebtKcal = 0;
    const f = G.ensureFaces(ov); f.leader = { name: 'Name0 Ash' }; f.champion = { name: o.champ || 'Name1 Ash' }; f.leaderTemper = o.lead || o.temper || 'bold';
    G.state.pendingHelp = [];
    return ov;
  }
  const ask = (o, via, msg, wave) => {
    ally(o);
    G.aidCrisis = () => ({ wave: wave || 1, calls: [] });
    said.length = 0;
    const r = G.aidAskVillage('va', via || 'runner', msg || {});
    return { r, help: (G.state.pendingHelp || [])[0] || null, said: said.join(' | ') };
  };
  const need = 2 * G.aidPartsFor('va') / 4;

  // 1. stores
  const hungry = ask({ kcal: DAY * need * 0.9 });
  ok('a village whose stores will not last until its people are home stays home, said as its stores', hungry.r === 'refused' && /own mouths/.test(hungry.said) && !hungry.help, J({ r: hungry.r, said: hungry.said.slice(0, 120) }));
  const fed = ask({ kcal: DAY * (need + 1) });
  ok('with the stores it comes', fed.r === 'accepted' && !!fed.help, J(fed.r));
  ally({ kcal: DAY * 30 }).famine = true; G.aidCrisis = () => ({ wave: 1, calls: [] });
  ok('a village in famine stays home whatever it holds today', G.aidAskVillage('va', 'runner', {}) === 'refused');
  // 2. people
  ok('everyone who would stand, less the leader who stays, goes: no cap', fed.help && fed.help.partySize === G.villageRaidParty(G.state.otherVillages[0]).length - 1 && fed.help.partySize === POP - 1, J(fed.help && fed.help.partySize));
  const one = ask({ kcal: DAY * 30, temper: 'anxious', lead: 'bold' });
  ok('the timid stay; their champion stands, so one comes', one.r === 'accepted' && one.help.partySize === 1, J(one.help && one.help.partySize));
  const two = ask({ kcal: DAY * 30, temper: 'anxious', lead: 'bold', champ: 'Name0 Ash' });
  ok('with nobody to stand but the leader (who is their champion too) it stays home: nobody to send', two.r === 'refused' && /nobody else/.test(two.said), J({ r: two.r, said: two.said.slice(0, 120) }));
  // 3. no nerve line
  const nerveChecks = () => {
    const timidBig = ask({ kcal: DAY * 30, temper: 'bold', lead: 'cautious' }, 'runner', {}, 3);
    const boldBig = ask({ kcal: DAY * 30, temper: 'bold', lead: 'bold' }, 'runner', {}, 3);
    const timidSmall = ask({ kcal: DAY * 30, temper: 'bold', lead: 'cautious' }, 'runner', { softened: true }, 1);
    return { timidBig, boldBig, timidSmall };
  };
  const nv = nerveChecks();
  const bigOk = (n) => n.timidBig.r === 'accepted' && n.boldBig.r === 'accepted' && n.timidBig.help.partySize === n.boldBig.help.partySize && n.timidBig.help.partySize === POP - 1;
  const smallOk = (n) => n.timidSmall.r === 'accepted' && n.timidSmall.help.partySize === 1;
  ok('a timid leader\'s people come to a wave 3, as many as a bold one\'s: who walks is who would stand', bigOk(nv), J([nv.timidBig.r, nv.boldBig.r, nv.timidBig.help && nv.timidBig.help.partySize]));
  ok('a softened plea to a timid leader brings their champion, as to a bold one', smallOk(nv), J([nv.timidSmall.r, nv.timidSmall.help && nv.timidSmall.help.partySize]));
  // CONTROL 2: put the old goBold gate back on the leader and both checks fail.
  const ab = G.aidAnswerOf;
  G.aidAnswerOf = function (id, via, msg, wave) {
    const o = ab.call(this, id, via, msg, wave);
    const goBold = ((this.data.migration || {}).raids || {}).goBold;
    if (o.ok && this.villageLeaderBold(this._otherVillage(id)) < (goBold != null ? goBold : 0.6) && (wave >= 3 || o.small)) { o.ok = false; o.why = 'people'; }
    return o;
  };
  const nc = nerveChecks();
  G.aidAnswerOf = ab;
  ok('control: with a leader\'s nerve gate put back, the timid leader\'s wave 3 and small plea are refused', !bigOk(nc) && !smallOk(nc) && nc.timidBig.r === 'refused' && nc.timidSmall.r === 'refused', J([nc.timidBig.r, nc.timidSmall.r]));
  const garbled = ask({ kcal: DAY * 30, temper: 'bold', lead: 'bold' }, 'system', { garbled: true }, 1);
  ok('a garbled "small teeth problem" brings their champion alone', garbled.r === 'accepted' && garbled.help.partySize === 1, J(garbled.help && garbled.help.partySize));
  const noChamp = ask({ kcal: DAY * 30, temper: 'bold', lead: 'bold', champ: 'Name0 Ash' }, 'system', { garbled: true }, 1);
  ok('and when the champion is the leader, nobody comes for something small', noChamp.r === 'refused', J(noChamp.r));
  // CONTROL: a trust-only answer (the old rule without its roll) sends help
  // from a village with no food, so check 1 tells the two apart.
  const aa = G.aidAnswerOf; G.aidAnswerOf = () => ({ ok: true, party: 3 });
  const ctl = ask({ kcal: 0 });
  G.aidAnswerOf = aa;
  ok('control: a trust-only answer sends help from a village with nothing to eat', ctl.r === 'accepted' && !!ctl.help, J(ctl.r));

  // 4. the System's shout
  const relay = (strangerAt) => {
    const ov = ally({ kcal: DAY * 30 });
    const st = { id: 'vs', name: 'Stranger', x: strangerAt.x, y: strangerAt.y, population: 5, pantryKcal: 0, opinion: 0, generated: true, rumored: true, roster: [] };
    G.state.otherVillages.push(st);
    G.knowsVillage = () => true;
    s.integration = 60; G.integrationStage = () => 2;
    G.aidCrisis = () => ({ wave: 1, calls: [] });
    said.length = 0;
    G.aidSystemRelay();
    return { st, said: said.join(' | ') };
  };
  const nearS = relay({ x: hav.x + 1, y: hav.y });
  const farS = relay({ x: hav.x + 4, y: hav.y + 4 });
  ok('the shout reaches a known stranger nearer Haven than the linked fire', /also told Stranger/.test(nearS.said) && nearS.st.opinion === -3, J(nearS.st.opinion));
  ok('a stranger farther than the linked fire does not hear it', !/also told Stranger/.test(farS.said) && farS.st.opinion === 0, J(farS.st.opinion));

  // 5. the hands
  const v = G.state.village;
  const holder = (v.roster || []).find(id => id !== G.villagerId);
  const pTemp = G.npcTemper;
  const hands = (honest, temper) => {
    G.state.switchboard = { holderId: holder, routed: 0, delayed: 0, edited: 0, log: [], stage: 'village relay' };
    G.repOf(holder).honest = honest;
    G.npcTemper = (id) => (id === holder ? temper : pTemp.call(G, id));
    const out = {
      plea: G.switchboardRoute({ kind: 'aid-call', text: 'plea' }).decision,
      refusal: G.switchboardRoute({ kind: 'return-news', accepted: false }).decision,
      news: G.switchboardRoute({ kind: 'return-news', accepted: true }).decision,
    };
    G.npcTemper = pTemp;
    return out;
  };
  const honest = hands(20, 'steady'), schemer = hands(-20, 'steady'), cautious = hands(0, 'cautious'), plain = hands(0, 'steady');
  ok('an honest holder puts a plea first and carries the rest', J(honest) === J({ plea: 'priority', refusal: 'routed', news: 'routed' }), J(honest));
  ok('a schemer softens the plea and the refusal and sits on good news', J(schemer) === J({ plea: 'edited', refusal: 'edited', news: 'delayed' }), J(schemer));
  ok('a cautious holder holds a refusal back; a plain one carries everything', J(cautious) === J({ plea: 'routed', refusal: 'delayed', news: 'routed' }) && J(plain) === J({ plea: 'routed', refusal: 'routed', news: 'routed' }), J([cautious, plain]));
  const confront = (honestV, edits) => {
    G.state.switchboard = { holderId: holder, routed: 0, delayed: 0, edited: edits, log: [], stage: 'village relay' };
    G.repOf(holder).honest = honestV;
    return G.confrontSwitchboard();
  };
  ok('a known schemer owns the edits; one softened line is owned; several from clean hands are denied', confront(-5, 4) === 'confessed' && confront(5, 1) === 'confessed' && confront(5, 4) === 'denied');

  // 6. no roll
  const rnd = Math.random;
  const same = (f) => { Math.random = () => 0.0001; const a = J(f()); Math.random = () => 0.9999; const b = J(f()); Math.random = rnd; return a === b; };
  ok('no roll: the answer is the same whatever the dice', same(() => [ask({ kcal: DAY * 30, temper: 'bold', lead: 'cautious' }, 'runner', {}, 3).r, ask({ kcal: DAY * 30 }, 'system', { garbled: true }).help.partySize]));
  ok('no roll: the hands are the same whatever the dice', same(() => [hands(-20, 'steady'), hands(0, 'cautious'), confront(5, 4)]));
  ok('no roll: the shout lands the same whatever the dice', same(() => relay({ x: hav.x + 1, y: hav.y }).st.opinion));

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
