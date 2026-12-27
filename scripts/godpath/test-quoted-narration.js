'use strict';
// A line quoted back in a later talk holds only words somebody said, and a
// goodbye is never what a talk was about (w16 2026-12-26). Was: "We never
// finished talking about X. 'Go. But sit with what I said.'"
const K = require('./lib'), T = K.reporter('quoted narration');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const cg = G.data.characterGen, talk = cg.convo, vid = G.state.village.roster.filter(x => x !== G.villagerId)[0];
  G.state.village.trust[vid] = 50; G.state.village.memory = {}; G.state.village.convoSeeds = {}; // PREPARED: they trust you, and nothing else waits
  const all = f => Array.isArray(f) ? f : typeof f === 'string' ? [f] : Object.values(f || {}).flatMap(all);
  const goodbyes = [...all(talk.winddowns), ...all(talk.exits)];
  const openers = [...all(talk.openers), ...all(talk.reopeners), ...all(cg.moodTalk), ...all(cg.temperamentTalk), ...all(cg.intelOpeners), ...all(cg.talkTemplates)];
  const reacts = [...all(talk.silence), ...all(talk.jokeReacts), ...all(talk.agreeReacts)];
  const said = l => (l.match(/"[^"]*"/g) || []).map(x => x.slice(1, -1).trim()).join(' ');
  // What a later talk quotes of a line: kept, held and resumed by the game itself.
  const kept = l => {
    const c = G.convoGet(vid); Object.assign(c, { active: true, thread: 'past', threadLog: [], exchanges: 2, _resumedOnce: false });
    G.convoNoteBeat(vid, 'past', l);
    const sn = (c.threadLog[c.threadLog.length - 1] || {}).snippet;
    if (!sn) return null;
    const L = G.convoTopicLedger(vid); L.open = []; G.convoThreadOpen(vid, 'past', 'that', 'walked away mid-thread', sn);
    if (!L.open.length) return null;
    for (const o of L.open) o.day = G.state.scholar.day - 2;
    const real = Math.random; Math.random = () => 0.6;
    let op; try { op = G.convoResumeOpener(vid); } finally { Math.random = real; }
    const m = / '(.*)'/.exec((op && op.line) || ''); return m ? m[1] : null;
  };

  T.section('1. How they are written');
  const lines = [...goodbyes, ...openers, ...reacts];
  T.ok('every goodbye and opener is here', goodbyes.length > 100 && openers.length > 200 && reacts.length > 60, [goodbyes.length, openers.length, reacts.length].join(' '));
  const open = lines.filter(l => (l.match(/"/g) || []).length % 2);
  T.ok('every speech mark that opens closes', !open.length, open.join(' / '));
  // Speech never starts with what somebody is seen to do.
  const DEED = /^(Nods|Sits|Settles|Studies|Leans|Huffs|Grunt|Snorts|Laughs|Chuckles|Doubles|Giggles|Cackles|Explodes|Roars|Covers|Shakes|Grins|Smiles|Almost smiles|A (small|solid|sharp|careful|quiet|ghost of a|crack in|small, private) ?(wave|smile|chuckle|laugh|startled|giggle|the armor)?|The smallest smile|They're already)\b/;
  const deeds = lines.filter(l => (l.match(/"[^"]*"/g) || []).some(x => DEED.test(x.slice(1))));
  T.ok('nothing they are seen to do stands inside speech marks', !deeds.length, deeds.join(' / '));
  T.ok('control: the check sees the old writing', DEED.test("They're already drifting away. ") && DEED.test('Nods slowly. The quiet holds, easy.'));

  T.section('2. What a later talk can quote');
  const q1 = goodbyes.filter(kept);
  T.ok('no goodbye is kept as what the talk was about', !q1.length, q1.length + ' ' + q1.slice(0, 5).join(' / '));
  const voiced = goodbyes.filter(l => l[0] === '"' && l.length > 25).map(l => `"Hah. ${l.slice(1, -1)} Not that it matters."`).filter(kept);
  T.ok('nor one said in their own way', !voiced.length, voiced.length + ' ' + voiced.slice(0, 3).join(' / '));
  const rest = [...openers, ...reacts], q2 = rest.filter(kept);
  T.ok('openers still are', openers.filter(kept).length > 200, openers.filter(kept).length);
  const bad = q2.filter(l => !said(l).includes(kept(l).replace(/["…]/g, '').trim().slice(0, 60)));
  T.ok('of what is kept, every word was said', !bad.length, bad.slice(0, 5).map(l => l + ' => ' + kept(l)).join(' / '));
  const mixed = '"Ha!" They laugh so hard they snort. "Don\'t tell anyone."';
  T.ok('narration between two things said is not quoted as theirs', kept(mixed) === "Ha! Don't tell anyone.", kept(mixed));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
