'use strict';
// What a secret is about is kept with it, never searched for in its words
// (w16 2026-12-26). Only somebody who can't read asks to be taught to read.
const K = require('./lib'), T = K.reporter('what it is');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  T.section('1. Secrets');
  const all = {}, person = G.data.villagers.find(x => x.id === G.state.village.roster.find(i => i !== G.villagerId));
  for (let i = 0; i < 900; i++) { G._usedSecrets = null; const p = G.synthPrototype(person); all[p.secret] = p.secretKind; }
  const texts = Object.keys(all), kinds = Object.values(all);
  T.ok('all 20 secrets come with what they are about, each its own', texts.length === 20 && kinds.every(Boolean) && new Set(kinds).size === 20, texts.length + ' ' + new Set(kinds).size);
  const differ = texts.filter(t => (all[t] === 'cannot_read') !== /can't read/.test(t));
  T.ok('the old word and the new fact agree on every one of them', differ.length === 0, differ.join(' | '));
  const vid = person.id, offer = proto => {
    const c = G.convoGet(vid); G.startConvo(vid); person.prototype = proto;
    Object.assign(c, { thread: 'secret', secretShared: true, secretAnswered: false, pendingQ: null, reactiveQ: null, genericQ: null, heldBeats: [], transcript: [] });
    G.convoTurn(vid, 'secret:offer'); const said = c.transcript.map(e => e.text).join(' '); G.endConvo(vid, 'left');
    return /teach me/.test(said);
  };
  T.ok('somebody who cannot read asks to be taught', offer({ secret: "I can't read, and I'm scared it matters now.", secretKind: 'cannot_read' }));
  T.ok('the same secret saved before it had a kind: still asks', offer({ secret: "I can't read, and I'm scared it matters now." }));
  T.ok('a secret that only says the words does not', !offer({ secret: "I hide the signs I can't read out loud without crying.", secretKind: 'cries' }));
  T.ok('nor does any other secret', !offer({ secret: 'I stole medicine from the stash once and never confessed.', secretKind: 'stole_medicine' }));
  T.ok('the kind is saved with the person', (G.state.village.rosterChars[vid] || person) && JSON.parse(JSON.stringify(G.state.village.rosterChars[vid] || person)).prototype.secretKind === 'stole_medicine');
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
