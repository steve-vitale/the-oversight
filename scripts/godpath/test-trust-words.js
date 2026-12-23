// test-trust-words: the evening says trust in words, never as a number.
//
// Found in the play-loop saves (w10 2026-12-23): a refused call for help read
// "asks a lot for trust 22", and the fire's link rows read "Trust +6, the
// food forgone". The number stays in the engine; the screen says how the
// bond feels (hierarchy.js trustWord: firm, steady, cooling, fraying) and
// which way a choice moves it (trustShiftWords).
//
// 1. The words themselves, at each band and each direction.
// 2. A neighbour refuses the signal fire (trust under the ask): the line
//    names the bond in a word and carries no trust number.
// 3. Sending grain: the line says trust grows, with no number.
// 4. The fire's link rows (forgive an old debt): words, no number.
// 5. Every ask and choice in havenLife.js's source: no "trust +N" / "trust -N".
// Control: the detector catches the old lines ("asks a lot for trust 22",
// "Trust +6", "(Trust +8.)", "trust −10", "−4 trust").
//
// Run: node scripts/godpath/test-trust-words.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-trust-words');

// A trust number on screen: "trust 22", "Trust +6", "trust −10", "−4 trust".
const NUMBERED = /trust\s*[+\-−]?\s*\d|[+\-−]\d+\s*trust/i;

(async () => {
  T.section('control: the detector catches the old lines');
  for (const old of ['"The Bloodied asks a lot for trust 22," says Ana.', 'Trust +6, the food forgone', 'remember who fed her. (Trust +8.)', 'Refuse aloud (trust −10)', 'Refuse aloud (−4 trust)']) {
    T.ok('caught: ' + old, NUMBERED.test(old));
  }
  T.ok('control: words pass', !NUMBERED.test('Trust grows a little, the food forgone') && !NUMBERED.test('trust between us is cooling'));

  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const S = G.state;
  S.systemArrived = true;

  T.section('1. the words');
  T.ok('bands: firm, steady, cooling, fraying', G.trustWord(80) === 'firm' && G.trustWord(55) === 'steady' && G.trustWord(30) === 'cooling' && G.trustWord(12) === 'fraying');
  T.ok('shifts: grows, grows a little, falls a little, falls', G.trustShiftWords(8) === 'trust grows' && G.trustShiftWords(3) === 'trust grows a little' && G.trustShiftWords(-4) === 'trust falls a little' && G.trustShiftWords(-12) === 'trust falls');

  T.section('2. a refused call for help');
  const ovs = (S.otherVillages || []).filter(o => o && o.id !== 'haven' && !o.extinct);
  ovs.forEach(o => { o.generated = true; o.rumored = true; o.crisis = null; });
  S.networkLive = true;
  G._formLink(ovs[0].id, {}, null);
  const link = G.linkWith(ovs[0].id);
  link.trust = 22;
  S.aidCrisis = null;
  G.raiseAidCrisis('Something at the door', 4);
  let said = K.captureSays(G);
  G.callForHelp('signal');
  said.restore();
  const refusal = said.find(l => /asks a lot/.test(l));
  T.ok('the neighbour refused: the line is there', !!refusal, said.join(' / '));
  T.ok('the refusal names the bond in a word', refusal && /fraying/.test(refusal), refusal);
  T.ok('no trust number in the refusal', refusal && !NUMBERED.test(refusal), refusal);
  T.ok('the engine still holds the number', link.trust === 22);
  S.aidCrisis = null;

  T.section('3. sending grain');
  S.village.pantry = [{ name: 'Foraged food', kcalEach: 500, units: 10, safe: true }];
  said = K.captureSays(G);
  G.tendLink(link.id);
  said.restore();
  const grain = said.find(l => /sends .*kcal/.test(l));
  T.ok('the grain went: the line is there', !!grain, said.join(' / '));
  T.ok('the grain line says trust grows', grain && /Trust grows/.test(grain), grain);
  T.ok('no trust number in the grain line', grain && !NUMBERED.test(grain), grain);

  T.section('4. the fire\'s link rows');
  link.arrears = 2000; link.arrearsCalled = false;
  const rows = (G.havenGatherings() || []).filter(r => /^(forgive|arrears|grain):/.test(String(r.id)));
  const forgive = rows.find(r => /^forgive:/.test(r.id));
  T.ok('the forgive row is offered', !!forgive, rows.map(r => r.id).join(','));
  T.ok('the forgive row says it in words', forgive && /^Trust grows/.test(forgive.sub), forgive && forgive.sub);
  T.ok('no link row carries a trust number', rows.every(r => !NUMBERED.test(r.label + ' ' + r.sub + ' ' + (r.why || ''))), rows.map(r => r.sub).join(' | '));

  T.section('5. every ask and choice in the source');
  const src = K.readSrc('src/js/havenLife.js');
  const hits = src.split('\n').filter(l => !/^\s*\/\//.test(l) && /ch\(|sub:|label:|why:/.test(l) && /(trust\s*[+\-−]\d|[+\-−]\d+\s*trust|Need \d+\+ trust)/i.test(l));
  T.ok('no ask or choice in havenLife.js prints a trust number', hits.length === 0, hits.map(h => h.trim().slice(0, 120)).join(' | '));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
