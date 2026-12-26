'use strict';
// What a talk is about comes from what its line is, never from words in it
// (w10, w16 2026-12-26): "Share food at their fire", said of the neighbours,
// was taken for talk about plants, and the next lesson drew other numbers.
const K = require('./lib'), T = K.reporter('green talk');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const vid = G.state.village.roster.filter(x => x !== G.villagerId)[0], c = G.convoGet(vid), plants = G.data.plants;
  const note = (thread, want, pid) => { c.thread = thread; c.want = want || null; c.floraMentioned = null; G.convoNoteFlora(vid, pid); return c.floraMentioned; };
  T.section('1. What counts');
  T.ok('a line about one plant names that plant', (note('trade', null, plants[3].id) || {}).pid === plants[3].id);
  T.ok('a favour to forage or for food is green talk', ['forage_help', 'food_share'].every(kind => (note('want', { id: 'ask_favor', favor: { kind } }) || {}).pid === null));
  T.ok('a favour of water is not', note('want', { id: 'ask_favor', favor: { kind: 'water_haul' } }) === null);
  T.ok('nor is a village, a past, a neighbour or what follows a remembered lesson', ['village', 'past', 'gossip', 'request', 'small', 'taughtref'].every(t => note(t) === null));
  T.ok('green talk does not outlast the line', (note('trade', null, plants[3].id), c.thread = 'past', G.convoNoteFlora(vid), c.floraMentioned) === null);

  T.section('2. Wording changes nothing');
  // The same sitting twice from one saved moment. PREPARED: the opener's words.
  G.state.scholar.energy = 100; G.state.scholar.kcal = 3000; G.state.village.trust[vid] = 60;
  const pid = plants.find(p => !(G.plantsKnownBy(vid) || []).includes(p.id)).id;
  G.state.codex.plants = { [pid]: { level: 2, identifiedDay: 1 } };
  const at = JSON.stringify(G.state), open = G.convoOpening, resume = G.convoResumeOpener;
  const sit = (words) => {
    G.state = JSON.parse(at); const real = Math.random; let x = 11, n = 0;
    Math.random = () => { n++; x = (x * 16807) % 2147483647; return x / 2147483647; };
    G.convoResumeOpener = () => null; G.convoOpening = () => ({ line: words, thread: 'village' });
    try { G.startConvo(vid); G.convoTurn(vid, 'teach'); } finally { Math.random = real; G.convoOpening = open; G.convoResumeOpener = resume; }
    const t = G.convoGet(vid).transcript, you = t.filter(e => e.who === 'you').map(e => e.text).join(' ');
    return { n, you, taught: ((G.state.village.taughtByPlayer || {})[vid] || []).join() };
  };
  const plain = sit('"They keep to themselves over there."'), food = sit('"Share food at their fire."'), named = sit(`"They trade ${plants.find(p => p.id !== pid).name} over there."`);
  T.ok('the lesson happened', plain.taught === pid && /show you something/.test(plain.you), JSON.stringify(plain));
  T.ok('"food" in a line about the neighbours: same draws, same lesson', JSON.stringify(food) === JSON.stringify(plain), JSON.stringify([plain, food]));
  T.ok('nor does a plant named in passing move it', JSON.stringify(named) === JSON.stringify(plain), JSON.stringify([plain, named]));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
