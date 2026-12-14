#!/usr/bin/env node
// PROOF TEST (journey-endgame r335, 2026-12-05): after the table
// resolves and the run is over, ordinary verbs stay silent — no
// epilogue bleed past the Oversight coda.
//
// WILD (r326 filing, reproduced r335 pilot): post-coda SAY lines on
// every won seed — r326: corpse-stripping (+trauma, fever) and
// food-acceptance after "You won"; r335: keepsake surge-arming
// ("💛 You hold … The feast was the weapon") 4 lines on 118602,
// 2 on 118604, after the galaxy applauds.
//
// OWNER (code read, prereg Q6): runDays breaks on Game.over and
// app.js offers no nearby actions when over, so a phone player
// cannot act past the ending. The bleed is the sim policy
// continuing its routine in the same call after the table
// resolves, through engine verbs lacking the over-guard most
// verbs already carry. Named verbs: channelSentiment
// (progression.js), lootCorpse (corpses.js), answerAidOffer
// (safetynets.js).
//
// FIX: entry over-guard on the three named verbs, house pattern
// (silent null return). Zero effect while the run is live.
//
// RED on old code: each verb speaks / mutates state with over=true.
// GREEN after: each verb is silent and state-unchanged with
// over=true, and still works with over=false (control).
// Usage: node scripts/test-journey-endgame-r335-epilogue-20261205.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

async function main() {
  const { Game } = await loadGame({ seed: 118602, mode: 'mvc' });
  await setupGame(Game);
  const s = Game.state.scholar;
  const said = [];
  const origSay = Game.say.bind(Game);
  Game.say = (t) => { said.push(String(t)); return origSay(t); };

  // Stage a keepsake + taught channeling + devotion lane.
  s.inventory.push({ id: 'r335keep', name: 'Test Keepsake', sentimental: true, units: 1 });
  const keepIdx = s.inventory.length - 1;
  const pg = Game.progState();
  pg.sentimentTaught = true; pg.surgeResonance = 99; s.trauma = 0;
  // Stage a corpse at the scholar's feet with one item.
  Game.state.corpses = [{ id: 'r335corpse', name: 'Test Dead', buried: false,
    node: { x: Game.map.px, y: Game.map.py }, mx: s.mx ?? 4, my: s.my ?? 4,
    dayDied: s.day || 1,
    items: [{ plantId: 'r335loot', name: 'Test Loot', units: 1, kg: 0.1 }] }];
  // Stage a pending aid offer.
  const stageOffer = () => { Game.state.pendingAidOffer =
    { villageId: 'nowhere', kind: 'food', amount: 1000, face: 'Test Face', offerDay: s.day || 1 }; };

  // --- over=true: every verb silent, no mutation ---
  Game.over = true; Game.won = true;
  said.length = 0;
  const r1 = Game.channelSentiment(keepIdx);
  ok('channelSentiment silent when over', said.length === 0 && !pg.feastSurge,
    `said=${JSON.stringify(said)} surge=${pg.feastSurge} ret=${r1}`);
  said.length = 0;
  const invBefore = s.inventory.length;
  const r2 = Game.lootCorpse('r335corpse', true);
  ok('lootCorpse silent when over', said.length === 0 && s.inventory.length === invBefore &&
    Game.state.corpses[0].items[0].units === 1,
    `said=${JSON.stringify(said)} ret=${JSON.stringify(r2)}`);
  said.length = 0; stageOffer();
  const r3 = Game.answerAidOffer('accept');
  ok('answerAidOffer silent when over', said.length === 0 &&
    !(Game.state.aidInbound || []).length && !!Game.state.pendingAidOffer,
    `said=${JSON.stringify(said)} ret=${r3}`);

  // --- control over=false: verbs still work ---
  Game.over = false; Game.won = false;
  said.length = 0;
  Game.channelSentiment(keepIdx);
  ok('channelSentiment works when live', said.some(t => t.includes('You hold Test Keepsake')),
    `said=${JSON.stringify(said)}`);
  said.length = 0;
  Game.lootCorpse('r335corpse', true);
  ok('lootCorpse works when live', said.length > 0 && Game.state.corpses[0].items[0].units === 0,
    `said=${JSON.stringify(said)}`);
  said.length = 0; stageOffer();
  const r6 = Game.answerAidOffer('accept');
  ok('answerAidOffer works when live', r6 === 'accepted' && said.some(t => t.includes('kcal on the road')),
    `said=${JSON.stringify(said)} ret=${r6}`);

  console.log(`\n${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('FATAL', e && e.stack || e); process.exit(1); });
