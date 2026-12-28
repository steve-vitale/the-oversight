#!/usr/bin/env node
// test-fight-party-status.js — the party and every status, on the play loop's
// screens (ledger C11: party, statusEffects). The classic view showed each
// companion's health and sickness out of a fight (party.js partyHud, its
// panel partyPanelHTML) and in one (allyStripHTML: the fallen greyed, never
// dropped), and a bearer's afflictions as chips (afflictionRow), symptom
// until diagnosed. The fight card reads them from Game.partyRows and the
// scene's statuses (statusEffects seShown); this proves the data they draw.
//
//   node scripts/test-fight-party-status.js
//   node scripts/test-fight-party-status.js --control   # seShown says nothing: must fail
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('fight-party-status' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: 9102 });
  if (CONTROL) Game.seShown = function () { return []; };
  const mf = F.meet(Game, 'gallowdeer', { i: 0, known: true, party: 2 });
  T.ok('a fight with two of yours is met on the place screen', !!mf && Game.fightInPlace());
  const f = Game.tbfight;
  const allies = f.fighters.filter(x => x.kind === 'villager' && x.villagerId);
  T.ok('two of yours stand in it', allies.length === 2, allies.map(a => a.villagerId));
  const foe = f.fighters.find(x => x.kind === 'monster' && x.alive) || f.fighters.find(x => x.kind !== 'player' && x.kind !== 'villager');
  const p = Game.tbFighter('p');

  // What each carries.
  Game.applyStatus(foe, 'slow', { source: 'test' });
  Game.applyControl(foe, 'blind', 2, { source: 'test' });
  Game.applyStatus(p, 'fear', { source: 'test' });
  Game.applyStatus('scholar', 'gutrot', { source: 'test' }); // undiagnosed: its symptom, never its name
  const [a1, a2] = allies;
  Game.applyStatus(a1, 'burn', { source: 'test' });
  a1.hp = Math.max(1, Math.round(a1.maxHp * 0.15));
  const v = Game.state.village;
  v.sick = v.sick || {}; v.sick[a1.villagerId] = { name: 'bad water', daysLeft: 3, severity: 1 };
  a2.hp = 0; a2.alive = false; // the fallen stay on the list

  // A look writes nothing (a fighter with no statuses is not given a list).
  const snap = () => JSON.stringify([f.fighters.map(x => [x.key, x.statuses, x.diagnosed]), Game.state.scholar.statuses, Game.state.scholar.diagnosed]);
  const s0 = snap(); Game.fightScene(); Game.partyRows();
  T.ok('reading the card and the list changes nothing', snap() === s0);
  const sc = Game.fightScene();
  const fRow = sc.foes.find(x => x.key === foe.key);
  const ids = (l) => (l || []).map(x => x.id);
  T.ok('the foe\'s slow and blindness are on its row', fRow && ids(fRow.statuses).includes('slow') && ids(fRow.statuses).includes('blind'), fRow && fRow.statuses);
  T.ok('your fear is on your row', ids(sc.you.statuses).includes('fear'), sc.you.statuses);
  const gr = (sc.you.statuses || []).find(x => x.id === 'gutrot');
  T.ok('what you brought into the fight is on your row by its symptom', gr && gr.label === 'Nauseous', gr);
  T.ok('bleeding is not said twice (it has its own line)', !ids(sc.you.statuses).includes('bleed'));
  // A control state set straight on the field, outside applyControl, still shows while it holds.
  foe.hesitate = 1;
  T.ok('a hesitation set on the field is shown', ids(Game.fightScene().foes.find(x => x.key === foe.key).statuses).includes('hesitate'));

  const rows = Game.partyRows();
  const r1 = rows.find(r => r.vid === a1.villagerId), r2 = rows.find(r => r.vid === a2.villagerId);
  T.ok('in a fight the list holds everyone on your side', rows.length === 2, rows.map(r => r.vid));
  T.ok('the burned one: badly hurt, burning, sick', r1 && r1.cond === 'critical' && ids(r1.statuses).includes('burn') && r1.sick === 'sick', r1);
  T.ok('sickness is not named before it is diagnosed', r1 && r1.sick !== 'bad water');
  T.ok('the fallen one is listed as down, not dropped', r2 && r2.cond === 'down', r2);
  T.ok('health is the live fighter\'s', r1 && r1.hp === Math.round(a1.hp), { row: r1 && r1.hp, live: a1.hp });

  // Out of a fight: the party, once the System has made it one.
  Game.tbfight = null;
  const ps = Game.partyState();
  ps.partyUnlocked = true; ps.partyMax = 3; Game.state.systemArrived = true; Game.state.scholar.codexUnlocked = true;
  ps.party = [a1.villagerId];
  v.health = v.health || {}; v.health[a1.villagerId] = 40;
  const out = Game.partyRows();
  T.ok('out of a fight the list is the party', out.length === 1 && out[0].vid === a1.villagerId, out);
  T.ok('their health is the village record, hurt in words', out[0] && out[0].hp === 40 && out[0].cond === 'hurt', out[0]);
  v.partyRoles = { [a1.villagerId]: 'healer' };
  T.ok('their role in a named party is on their row (the classic card\'s chip)', Game.partyRows()[0].role === 'Healer', Game.partyRows()[0]);
  // Asking someone along is the play loop's conversation (havenTalk, the
  // classic convoTurn): the ask is there once it is earned.
  const third = (v.roster || []).find(id => id !== Game.villagerId && !ps.party.includes(id));
  v.discoveries = v.discoveries || {}; v.discoveries.party = true;
  v.trust = v.trust || {}; v.trust[third] = 90;
  const talk = Game.havenTalk(third);
  const has = () => (Game.havenTalkState(third).choices || []).find(c => c.id === 'invite_party' || c.id === 'dlg:invite');
  // They may open with a question of their own: answered, the talk goes on.
  for (let i = 0; talk.ok && i < 4 && !has() && Game.havenTalkState(third).active; i++) {
    const c = (Game.havenTalkState(third).choices || []).find(x => /^ans:/.test(x.id)) || (Game.havenTalkState(third).choices || []).find(x => x.id !== 'leave' && x.id !== 'silence');
    if (!c) break;
    Game.havenTalkReply(third, c.id);
  }
  const offered = !!(talk.ok && has());
  T.ok('the play loop\'s conversation offers to ask them along', offered, (Game.havenTalkState(third).choices || []).map(c => c.id));
  if (offered) {
    const said0 = (Game.havenTalkState(third).said || []).length;
    Game.havenTalkReply(third, has().id);
    T.ok('asked, the engine answers (inviteToParty): in the party, or their answer is in the talk', Game.inParty(third) || (Game.havenTalkState(third).said || []).length > said0, { inParty: Game.inParty(third) });
  }
  Game.havenTalkEnd(third);
  ps.partyUnlocked = false;
  T.ok('before the System makes it a party there is no list (classic partyHud)', Game.partyRows().length === 0);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
