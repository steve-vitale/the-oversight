#!/usr/bin/env node
// Haven's social life in the play loop's evening (ledger C12,
// src/js/havenLife.js). Steve 2026-12-15: "So many social mechanics."
// Proves on the real engine (shared harness):
// - content is not cut: every beat of the classic row (app.js beatsRowHTML,
//   data-beat) and every verb of the classic Haven panel has its place in
//   havenLife.js (an ask kind, a gathering or a person's verb);
// - an ask runs the classic answer (a beg refused: answerBeg clears it);
// - a person's conversation opens, takes a reply and ends (startConvo,
//   convoTurn, endConvo);
// - a use-name is bestowed on an adult resident who trusts you, through
//   the naming rite; a stranger is not offered one;
// - the fire's gatherings run: respects at a grave, a feast (hostFeast).
// Usage: node scripts/test-haven-talk.js [seed]
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
const ROOT = path.join(__dirname, '..');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;

  // 1. Nothing of the classic screens is cut.
  const app = fs.readFileSync(path.join(ROOT, 'src', 'js', 'app.js'), 'utf8');
  const hl = fs.readFileSync(path.join(ROOT, 'src', 'js', 'havenLife.js'), 'utf8');
  const rowSrc = app.slice(app.indexOf('function beatsRowHTML()'), app.indexOf('function statusBars('));
  const beats = [...new Set([...rowSrc.matchAll(/data-beat="([a-z]+)/g)].map(m => m[1]))];
  const BEAT_TO = { aid: ['aid'], aidbeg: ['aidbeg'], aidoffer: ['aidoffer'], aq: ['aqoffer', 'aqactive'], beg: ['beg'], fav: ['favor'], fold: ['fold'], lingerer: ['lingerer'],
    nch: ['kin'], nve: ['roadvillage'], pet: ['pet'], raiddef: ['raiddef'], rel: ['relief'], shelter: ['shelter'], succ: ['succ'], sw: ['relay', 'relayscene'] };
  const kinds = new Set([...hl.matchAll(/kind: '([a-z]+)'/g)].map(m => m[1]));
  const unmapped = beats.filter(b => !BEAT_TO[b] || !BEAT_TO[b].every(k => kinds.has(k)));
  ok('every beat of the classic row is an evening ask (' + beats.length + ' beats)', beats.length >= 15 && !unmapped.length, unmapped.join(', '));
  const relayVerbs = ['switchboardLog', 'confrontSwitchboard', 'relayProbe', 'relayReroute', 'relayDeepen', 'relayCommune', 'relayTranslate', 'relaySanctuary', 'relayAdvocate', 'relayRewrite', 'relaySkim', 'relaySight', 'relayCarry'];
  ok('the relay holder\'s and the bearer\'s relay verbs are gatherings', relayVerbs.every(f => hl.includes("'" + f + "'") || hl.includes('G.' + f + '(')), relayVerbs.filter(f => !hl.includes(f)).join(', '));
  // The Haven panel's verbs (app.js Haven panel handlers) and where each lives now.
  const PANEL = ['payTribute', 'tendLink', 'callInArrears', 'forgiveArrears', 'repayAidDebt', 'requestAid', 'renegotiateLink', 'bidForPrimacy', 'breakLink', 'drawLeaguePool',
    'proposeLink', 'proposeCovenant', 'proposeTrade', 'raidVillage', 'proposeAlliance', 'sowFeud', 'aidVillage', 'answerRaid', 'answerCounter', 'answerDemand', 'answerDefenseCall',
    'answerTradeCall', 'answerCovenantCrisis', 'answerRenegotiation', 'answerAccord', 'answerNationalChoice', 'answerGlobalChoice', 'answerStageChoice', 'tableFacilitate',
    'feastBundleBuyOut', 'ladderDeliverCapstone', 'acceptApplication', 'refuseApplication', 'buildShelter', 'hostFeast', 'payGraveRespects', 'examineGrave',
    'startConvo', 'convoTurn', 'endConvo', 'giveFood', 'assignTask', 'askAbout', 'bestowUseName', 'comfort', 'makeAmends', 'mediateConflict', 'askSupport', 'rallyVillage',
    'confrontGossip', 'completeVillageQuest', 'yieldChallenge', 'standGround', 'justiceRespond', 'titanSelfDo'];
  const missing = PANEL.filter(f => !new RegExp('\\b(G|this)\\.' + f + '\\(').test(hl));
  ok('the Haven panel\'s and the person card\'s verbs are all called (' + PANEL.length + ')', !missing.length, missing.join(', '));

  const { Game: G } = await loadGame({ seed, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village;

  // 2. An ask runs the classic answer.
  const ov = (G.state.otherVillages || [])[0];
  G.state.pendingBeg = { speaker: 'Mara', villageId: ov.id, amount: 1500, day: G.state.scholar.day };
  const ask = (G.havenAsks() || []).find(a => a.kind === 'beg');
  ok('a beg at the gate is an evening ask, in the beat\'s words', !!ask && /begs food/.test(ask.text) && ask.choices.some(c => c.id === 'give') && ask.choices.some(c => c.id === 'refuse'), JSON.stringify(ask));
  const r1 = await quietLog(() => G.havenAnswer('beg', 'refuse'));
  ok('refusing runs answerBeg: the beg is gone', r1.ok && !G.state.pendingBeg, JSON.stringify(r1));
  ok('an unknown choice is refused, nothing runs', !G.havenAnswer('beg', 'nope').ok);

  // 3. The people and a conversation.
  const ppl = G.havenPeople();
  ok('Haven\'s people tonight are listed with what you can do', ppl.length > 0 && ppl.every(p => p.name && p.acts.some(a => a.id === 'talk')));
  const vid = ppl[0].vid;
  const t0 = await quietLog(() => G.havenPersonDo(vid, 'talk'));
  const st0 = G.havenTalkState(vid);
  ok('talking opens the conversation (startConvo)', t0.ok && st0.active && st0.choices.length > 0, JSON.stringify(st0).slice(0, 300));
  const n0 = ((G.convoUI(vid) || {}).transcript || []).length;
  const pick = st0.choices.find(c => c.id !== 'leave');
  const tr = await quietLog(() => G.havenTalkReply(vid, pick.id));
  const n1 = ((G.convoUI(vid) || {}).transcript || []).length;
  ok('a reply is a turn of the conversation (convoTurn): the transcript grows', tr.ok && n1 > n0, JSON.stringify({ n0, n1 }));
  await quietLog(() => G.havenTalkEnd(vid));
  ok('ending it closes the conversation (endConvo)', !G.havenTalkState(vid).active);
  ok('the talk is counted', G.havenLifeLog().talks >= 1 && G.havenLifeLog().replies >= 1);

  // 4. A use-name for an adult who trusts you; none for a stranger.
  const adult = ppl.map(p => p.vid).find(id => G.npcAge(id) >= 18 && !(G.getPerson(id) || {}).calledName);
  const other = ppl.map(p => p.vid).find(id => id !== adult && G.npcAge(id) >= 18);
  v.trust = v.trust || {};
  v.trust[adult] = 95; v.trust[other] = 0;
  G.state.systemArrived = true;
  ok('an adult who trusts you is offered a use-name', G.havenPersonActs(adult).some(a => a.id === 'usename'));
  ok('a stranger is not', !G.havenPersonActs(other).some(a => a.id === 'usename'));
  const ask1 = await quietLog(() => G.havenPersonDo(adult, 'usename'));
  ok('asking goes through the naming rite (askAbout usename)', ask1.ok, JSON.stringify(ask1));
  const r4 = await quietLog(() => G.havenPersonDo(adult, 'usename', 'Wren'));
  ok('the name is bestowed and they carry it', r4.ok && (G.getPerson(adult) || {}).calledName === 'Wren' && /Wren/.test(G.displayName(adult)), JSON.stringify(r4));
  ok('their true name stays on the record', !!(G.getPerson(adult) || {}).name && (G.getPerson(adult) || {}).name !== 'Wren');

  // 4b. Ask for help: a person who says no (assignTask refused) is not ok,
  // a yes is, and they take the duty (the play-loop bot staffs through this).
  {
    const real = G.checkObedience;
    G.checkObedience = () => ({ ok: false, reason: 'Not today.' });
    const no = await quietLog(() => G.havenPersonDo(adult, 'ask', 'water'));
    G.checkObedience = real;
    ok('an ask the person refuses is not ok, and no duty is taken', !!no && no.ok === false && !(v.assignments || {})[adult], JSON.stringify(no));
    const yes = await quietLog(() => G.havenPersonDo(adult, 'ask', 'water'));
    ok('an ask they accept is ok, and they take the duty', !!yes && yes.ok === true && ((v.assignments || {})[adult] || {}).task === 'water', JSON.stringify(yes));
  }

  // 5. The fire: respects at a grave, a feast.
  const dead = ppl[ppl.length - 1].vid;
  let gr = [];
  // The marker the village raises when a person is buried (graves.js createGrave, from buryCorpse).
  await quietLog(() => G.createGrave({ kind: 'villager', villagerId: dead, cause: 'the cold' }));
  gr = G.graves();
  ok('a burial raises a marker by the fire', gr.length === 1);
  {
    const g = G.havenGatherings().find(x => /^respects:/.test(x.id));
    ok('an unpaid grave offers a few words', !!g);
    const r5 = await quietLog(() => G.havenGatherDo(g.id));
    ok('the words are said (payGraveRespects)', r5.ok && !G.havenGatherings().some(x => x.id === g.id));
  }
  G.stockPantry(20000, 'test', {});
  const feast = G.havenGatherings().find(x => x.id === 'feast');
  const pk0 = G.pantryKcal();
  const r6 = await quietLog(() => G.havenGatherDo('feast'));
  ok('the feast is hosted from the pantry (hostFeast)', feast && r6.ok && G.pantryKcal() < pk0, JSON.stringify({ r6: r6.result && r6.result.ok, pk0, pk: G.pantryKcal() }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
