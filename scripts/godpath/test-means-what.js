'use strict';
// "What do you think it means?" (w16 2026-12-26) is offered after something nobody
// can explain, and answered about that. The lines are marked in the data: a search
// for "strange" offered it for "strangers", and never for the thing at the treeline.
const fs = require('fs'), path = require('path'), K = require('./lib'), T = K.reporter('means what');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const vid = G.state.village.roster.filter(x => x !== G.villagerId)[0], cg = G.data.characterGen, M = cg.mysteries;
  const marked = Object.entries(M).flatMap(([k, ls]) => ls.map(l => [k, l]));
  T.section('1. The marked lines');
  const root = path.join(__dirname, '../..'), plain = s => s.replace(/\\(['"])/g, '$1');
  const src = ['src/js/convo-wants.js', 'src/js/convoTopics.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n') + JSON.stringify({ ...cg, mysteries: null });
  const lost = marked.filter(([, l]) => !plain(src).includes(l)).map(([, l]) => l);
  T.ok('each is still a line somebody can say, word for word', marked.length > 8 && !lost.length, lost.join(' | '));

  T.section('2. Offered after those, and only those');
  G.state.village.trust[vid] = 60; G.state.scholar.energy = 100; G.state.systemArrived = true;
  const at = JSON.stringify(G.state), open = G.convoOpening, resume = G.convoResumeOpener, select = G.convoSelectWant, think = G.theorizeWith;
  // PREPARED: the words their talk opens on.
  const sit = (line) => {
    G.state = JSON.parse(at); G.convoResumeOpener = () => null; G.convoSelectWant = () => null; G.convoOpening = () => ({ line: '"' + line + '"', thread: 'recall' });
    try { G.startConvo(vid); } finally { G.convoOpening = open; G.convoResumeOpener = resume; G.convoSelectWant = select; }
    return (G.beatMenuResponses(vid) || []).some(x => x.id === 'dlg:theorize');
  };
  const not = marked.filter(([, l]) => !sit(l)).map(([, l]) => l);
  T.ok('every marked line can be asked about', !not.length, not.join(' | '));
  const traps = ['Fame is just being remembered by strangers. I\'ll take it.', 'Can we talk? Nothing\'s wrong. That\'s why I want to.', 'Tell me something that isn\'t about food or monsters.', 'Trust is slow out here. It\'s the one thing the System can\'t grant us.'];
  T.ok('a word that looks like it is not enough', traps.every(l => !sit(l)), traps.filter(l => sit(l)).join(' | '));

  T.section('3. Answered about what was said');
  const about = []; G.theorizeWith = function (v, t) { about.push(t); return think.call(this, v, t); };
  const firsts = Object.entries(M).map(([k, ls]) => { sit(ls[0]); G.convoTurn(vid, 'dlg:theorize'); return [k, about.pop()]; });
  T.ok('the answer is about the same thing', firsts.every(([k, t]) => k === t), JSON.stringify(firsts));
  sit(M.monsters[0]); G.convoTurn(vid, 'dlg:theorize'); const c = G.convoGet(vid);
  T.ok('nothing of it is left in the save', !('meansAbout' in c) && c.theorized.join() === 'monsters');
  sit(M.system[0]); G.state.systemArrived = false; about.length = 0; G.convoTurn(vid, 'dlg:theorize');
  T.ok('nobody explains the System before it has come', about.length === 1 && about[0] !== 'system', about.join());
  G.theorizeWith = think;
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
