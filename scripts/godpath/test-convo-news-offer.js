'use strict';
// test-convo-news-offer: "Have you heard? No? Good, I get to tell you first."
// is a promise of news (the share_news want). Its question hangs as a yes/no
// question, and every answer used to get a generic acknowledgment ("They nod.
// 'Okay.'"), so the news was never told (r3 conversation audit, 2026-10-20;
// recounted on the same 12 seeds and stages: 5 of 5 such openers). Now any
// yes/no answer tells the news (the want's own engageBeat) and engages the
// want; "I'd rather not say" stays a polite decline.
//
// The real opener path runs: the want comes from a seed (convoCheckSeeds), as
// in the sampled "About that news I was bursting to share —" openers, and the
// hook cycle is pointed at the "first" hook. Nothing else is stubbed.
// Each answer runs in its own process (one harness per process), on the
// same seed, so each gets the opener fresh.
const K = require('./lib'), cp = require('child_process');
const ARG = process.argv[2];
if (!ARG) {
  let bad = 0;
  for (const aid of ['yes', 'no', 'unsure', 'honest_pass']) {
    const r = cp.spawnSync(process.execPath, [__filename, aid], { encoding: 'utf8' });
    process.stdout.write(r.stdout); if (r.stderr) process.stderr.write(r.stderr);
    if (r.status !== 0) bad++;
  }
  console.log(bad ? `news offer tells: ${bad} of 4 parts failed` : 'news offer tells: all 4 parts passed');
  process.exitCode = bad ? 1 : 0;
  return;
}
const T = K.reporter('news offer tells (' + ARG + ')');
const FIRST = '"Have you heard? No? Good, I get to tell you first."';
(async () => {
  const G = await K.load({ seed: 7, narration: true });
  K.newRun(G);
  const ACK = ['"All right. Thank you for telling me."', 'They nod. "Okay."', '"I see." They take a moment to think about your answer.',
    '"Okay. Thank you for telling me."', 'They take that in without interrupting.', '"All right. I wanted to ask rather than assume."',
    '"It\'s all right if you don\'t know."', '"Okay. You don\'t have to have an answer."', 'They nod, giving you room to think.'];
  const seeds = G.convoCheckSeeds, cycle = G.convoPickCycle;
  G.convoPickCycle = function (vid, key, pool) { return key === 'want:news:open' && pool.indexOf(FIRST) >= 0 ? FIRST : cycle.apply(this, arguments); };
  const roster = G.state.village.roster.filter(id => id !== G.villagerId && !G.getPerson(id)?.dead);
  function open(aid) {
    for (const vid of roster) {
      if (G.convoGet(vid).active) G.endConvo(vid, 'left');
      G.convoCheckSeeds = function (v) { return v === vid ? { wantId: 'share_news', note: 'that news I was bursting to share' } : seeds.apply(this, arguments); };
      const opened = G.startConvo(vid), c = G.convoGet(vid);
      G.convoCheckSeeds = seeds;
      if (!opened || !c.active || !c.want || c.want.id !== 'share_news') { if (c.active) G.endConvo(vid, 'left'); continue; }
      const heard = c.transcript.filter(x => x.who === 'them').map(x => x.text).join(' ');
      if (heard.indexOf('tell you first') < 0 || !(opened.choices || []).some(x => x.id === 'gq:yn:' + aid)) { G.endConvo(vid, 'left'); continue; }
      return { vid, c, heard };
    }
    return null;
  }
  for (const aid of ARG === 'honest_pass' ? [] : [ARG]) {
    const o = open(aid);
    T.ok(`a real seeded news opener asks "Have you heard?" with ${aid} offered`, !!o);
    if (!o) continue;
    T.ok(`${aid}: the hanging question is marked as the want's story offer`, o.c.genericQ && o.c.genericQ.storyWant === 'share_news');
    const before = o.c.transcript.length, trust0 = G.state.village.trust[o.vid];
    G.convoTurn(o.vid, 'gq:yn:' + aid);
    const dTrust = G.state.village.trust[o.vid] - trust0;
    const said = o.c.transcript.slice(before).filter(x => x.who === 'them').map(x => x.text);
    T.ok(`${aid}: the answer gets news, not an acknowledgment`, said.length > 0 && !said.some(s => ACK.indexOf(s) >= 0), JSON.stringify(said));
    T.ok(`${aid}: the want is engaged (heard), not left hanging`, (o.c.want.stage || 0) >= 2, 'stage ' + o.c.want.stage);
    // Yes means "I already have": a lead-in says so before the news.
    if (aid === 'yes') T.ok('yes: a lead-in owns that you have heard, then the news', /^"[^"]*(heard|you have|Have you|Did you)[^"]*" "/.test(said.join(' ')), said.join(' '));
    else T.ok(`${aid}: no "you've heard" lead-in`, !/heard it wrong|heard half|you have\?|Did you\./.test(said.join(' ')), said.join(' '));
    // Trust is what the acknowledgment gave: yes/no +1, "I don't know" 0.
    T.ok(`${aid}: trust moves as the acknowledgment moved it`, dTrust === (aid === 'unsure' ? 0 : 1), 'trust ' + dTrust);
    G.endConvo(o.vid, 'left');
    // The news was heard, so it is not planted again for next time.
    const seed = (G.state.village.convoSeeds || {})[o.vid];
    T.ok(`${aid}: heard news is not saved to be told again`, !seed || seed.wantId !== 'share_news', JSON.stringify(seed));
  }
  // Control: a decline is still a decline. It tells nothing and engages nothing.
  const p = ARG === 'honest_pass' ? open('honest_pass') : null;
  if (ARG === 'honest_pass') 
  T.ok('control: the same opener offers "I\'d rather not say"', !!p);
  if (p) {
    T.ok('control: the hanging question is still marked as the story offer', p.c.genericQ && p.c.genericQ.storyWant === 'share_news');
    G.convoTurn(p.vid, 'gq:yn:honest_pass');
    T.ok('control: declining is answered by the polite pass, the want stays unheard', (p.c.want.stage || 0) < 2 &&
      p.c.transcript.some(x => x.who === 'them' && /shouldn't have pressed/.test(x.text)));
    G.endConvo(p.vid, 'left');
    const seed = (G.state.village.convoSeeds || {})[p.vid];
    T.ok('control: untold news is saved to be told again', !!seed && seed.wantId === 'share_news', JSON.stringify(seed));
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
