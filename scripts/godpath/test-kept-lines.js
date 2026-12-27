'use strict';
// What a talk is remembered by (w16 2026-12-26). When a talk is taken up again the
// person quotes a line of the last one. "Okay. Thank you for telling me." or "You
// walk to the ridge" was never what it was about: whoever speaks such a line says so.
const K = require('./lib'), T = K.reporter('kept lines');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const vid = G.state.village.roster.filter(x => x !== G.villagerId)[0];
  G.state.village.trust[vid] = 60; G.state.scholar.energy = 100;
  const SAID = 'You wanted one full night\'s sleep — no waking up listening. Have you had it yet?';
  const at = JSON.stringify(G.state), open = G.convoOpening, resume = G.convoResumeOpener, select = G.convoSelectWant;
  // PREPARED: the words the talk opens on, and nobody at Haven wants anything else.
  const sit = (thread, words) => {
    G.state = JSON.parse(at); G.convoResumeOpener = () => null; G.convoSelectWant = () => null; G.convoOpening = () => ({ line: '"' + (words || SAID) + '"', thread });
    try { G.startConvo(vid); } finally { G.convoOpening = open; G.convoResumeOpener = resume; G.convoSelectWant = select; }
    return G.convoGet(vid);
  };
  const kept = (c) => G.convoLastThreadSnippet(vid, c.thread), last = (c) => c.transcript.filter(e => e.who === 'them').pop().text;
  T.section('1. An answer to your move is not what the talk was about');
  const rows = [['recall', 'gq:yn:yes'], ['recall', 'gq:yn:unsure'], ['recall', 'gq:yn:honest_pass'], ['recall', 'agree'], ['recall', 'joke'], ['recall', 'silence'], ['recall', 'dlg:more'], ['recall', 'dlg:help'], ['recall', 'dlg:cant'], ['recall', 'dlg:react']]
    .map(([t, id]) => { const c = sit(t); G.convoTurn(vid, id); return { id, spoke: last(c), kept: kept(c), n: c.threadLog.length }; });
  const wrong = rows.filter(r => !r.kept || !SAID.startsWith(r.kept.replace(/…$/, '').slice(0, 40)));
  T.ok('they reply, and the talk is still kept by what they opened on', rows.every(r => r.spoke && !SAID.includes(r.spoke.replace(/"/g, ''))) && !wrong.length, JSON.stringify(wrong.slice(0, 3)));
  T.ok('the reply is still part of the talk', rows.some(r => r.n > 1));
  const c1 = sit('recall'); c1.heldBeats = [{ text: 'The warmth pulls back a notch. They\'re weighing something.', moodBeat: true }]; c1.genericQ = null; G.convoTurn(vid, 'goon');
  T.ok('nor is a change of mood somebody can see', /warmth pulls back/.test(last(c1)) && /full night/.test(kept(c1) || ''), kept(c1));

  const c5 = sit('want'); c5.want = { id: 'share_news', stage: 1 }; const beat = G.convoThreadBeat; G.convoThreadBeat = function (v) { this.convoGet(v).want.newsExhausted = true; return '"That\'s everything I\'ve got. You know as much as I do now."'; };
  try { G.convoTurn(vid, 'dlg:more'); } finally { G.convoThreadBeat = beat; }
  T.ok('nor is having no more news', /as much as I do/.test(last(c5)) && /full night/.test(kept(c5) || ''), last(c5) + ' | ' + kept(c5));

  T.section('2. What they do tell you is kept');
  const c2 = sit('recall'); c2.genericQ = null; c2.heldBeats = [{ text: '"The east spring ran brown for a week before the first of us fell sick."' }]; G.convoTurn(vid, 'goon');
  T.ok('a thing they go on to say is what is remembered', /east spring/.test(kept(c2) || ''), kept(c2));

  T.section('3. An outing');
  const c3 = sit('recall'); G.convoGet(vid).inviteSpoken = true; const acc = G.acceptInvite; G.acceptInvite = () => ({ ok: true, line: 'You walk to the ridge with them. Nothing much there, but they talk the whole way.' });
  try { G.betrayalTurn(vid, 'betrayal:accept'); } finally { G.acceptInvite = acc; }
  T.ok('is told, and never quoted as their words', /walk to the ridge/.test(last(c3)) && !/ridge/.test(kept(c3) || ''), kept(c3));

  T.section('4. Older talks');
  const c4 = sit('recall'); c4.threadLog = [{ thread: 'recall', snippet: SAID, ex: 0 }];
  T.ok('a line kept before this is kept still', /full night/.test(kept(c4) || ''));

  T.section('5. CONTROL: nobody says which lines are asides');
  const note = G.convoNoteBeat; G.convoNoteBeat = function (v, t, l) { return note.call(this, v, t, l); };
  const was = rows.map(r => { const c = sit('recall'); G.convoTurn(vid, r.id); return kept(c); }).filter(k => k && !/full night/.test(k)); G.convoNoteBeat = note;
  T.ok('the thanks would be what the talk was about', was.length >= 3, was.join(' | '));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
