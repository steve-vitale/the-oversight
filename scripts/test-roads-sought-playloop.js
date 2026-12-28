#!/usr/bin/env node
// A power learned from someone, said at the fire (ledger C6, done-when 2:
// "Their paths compete and cooperate with the player's in visible ways").
// Steve 2026-12-15: "Each villager needs to pursue their own path to success
// and power. To varying degree of selfishness depending on personality."
// The engine has villagers seek what fits their build (villager-build.js
// villagerSeekKnowledge) and pick up what the bearer holds in a held talk
// (npcLearnFromTalk). The classic said it only as a log line a quarter of the
// time at Haven ("X has been asking you about Y. Planning something."). Now
// the fire's "Their own roads" says it every time, in the learner's words:
// whose it was (the bearer, another villager, the System), never the power's
// name, voiced by their sharing temperament (the selfish take it, the
// generous give it back to Haven). When their calling is the bearer's own
// road they also say so, as rival or company (playloop-roads SAME_ROAD).
// Usage: node scripts/test-roads-sought-playloop.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('roads-sought');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering;
  K.newRun(G);
  G.state.systemArrived = true;
  const v = G.state.village;
  const people = v.roster.filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const setSharing = (vid, sh) => { G.getPerson(vid).personality = Object.assign({}, G.getPerson(vid).personality, { sharing: sh }); };
  const [a, b, c] = people;
  setSharing(a, 'selfish'); setSharing(b, 'generous'); setSharing(c, 'pragmatic');
  G.endDay();
  T.ok('scene: the dawn recorded, nothing said yet', G.villagerRoadsTonight().length === 0);

  // The bearer holds a power the villagers do not know (a magic ability).
  const magic = (G.data.abilities || []).filter(d => d.lane === 'magic' && d.path);
  const mine = magic.find(d => people.slice(0, 2).every(id => G.abilityKnowledge(id, d.id) < 2));
  G.state.scholar.abilities = (G.state.scholar.abilities || []).concat([{ id: mine.id }]);
  const nameOf = id => (G.abilityDef(id) || {}).name || id;

  // A held talk teaches a (selfish) and b (generous) what the bearer holds.
  const la = G.npcLearnFromTalk(a, 'player'), lb = G.npcLearnFromTalk(b, 'player');
  T.ok('a held talk teaches them what the bearer holds (npcLearnFromTalk)', !!la && !!lb, JSON.stringify([la, lb]));
  let news = G.villagerRoadsTonight();
  const of = id => news.find(r => r.vid === id);
  T.ok('each learner says it at the fire tonight', of(a) && of(a).kind === 'sought' && of(b) && of(b).kind === 'sought', JSON.stringify(news));
  T.ok('from the bearer, it is said as yours ("you")', /\byou\b/i.test(of(a).text) && /\byou\b/i.test(of(b).text), of(a).text + ' | ' + of(b).text);
  T.ok('the selfish take it for themselves', /I have it too now/.test(of(a).text) && !/Haven/.test(of(a).text.split('.')[0]), of(a).text);
  T.ok('the generous give it back to Haven', /Haven has two of us/.test(of(b).text), of(b).text);
  T.ok('felt, never named: no power name in the line', ![la, lb].some(id => news.some(r => r.text.includes(nameOf(id)))), JSON.stringify(news.map(r => r.text)));

  // Another villager's lesson, sought on their own (villagerSeekKnowledge).
  const before = (G.state.telemetry || []).length;
  const r = G.villagerSeekKnowledge(c);
  const tel = (G.state.telemetry || []).slice(before).find(e => e.type === 'villager_seek_knowledge');
  T.ok('a villager seeks what fits their build on their own (villagerSeekKnowledge)', !!r && !!tel, JSON.stringify(r));
  news = G.villagerRoadsTonight();
  const cl = news.find(x => x.vid === c);
  if (r && r.teacher !== 'player' && r.teacher !== 'system') {
    const tn = String(G.displayName(r.teacher));
    const shown = /^(A|An|The|Someone)\b/.test(tn) ? tn : tn.split(' ')[0];
    T.ok("a lesson from another villager names them, the learner's words", cl && cl.kind === 'sought' && cl.text.includes(shown) && /showed me/.test(cl.text), cl && cl.text);
  } else {
    T.ok('a lesson from the bearer or the System says whose it was', cl && cl.kind === 'sought' && (r.teacher === 'player' ? /\byou\b/i : /System/).test(cl.text), cl && cl.text);
  }

  // The fire's section carries it (what playloop.js draws).
  const sec = S.PlayLoopRoads.nightSec(G, s => String(s), 5);
  T.ok("the fire's Their own roads carries the lessons", sec.includes('Their own roads') && sec.includes(of(a).text), sec.slice(0, 300));

  // The bearer's own teaching leads the fire over a lesson between villagers.
  const ra = news.find(x => x.vid === a), rc = news.find(x => x.vid === c);
  T.ok("the bearer's teaching outranks a lesson between villagers", !(rc && r && r.teacher !== 'player') || news.indexOf(ra) < news.indexOf(rc), JSON.stringify(news.map(x => [x.vid, x.weight])));
  // Only today's: after the next dawn, yesterday's lesson is not said again.
  G.endDay();
  news = G.villagerRoadsTonight();
  T.ok("tomorrow, yesterday's lesson is not said again", !news.some(x => x.kind === 'sought'), JSON.stringify(news));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
