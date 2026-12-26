'use strict';
// What a secret is about is kept with it, never searched for in its words
// (w16 2026-12-26). Only somebody who can't read asks to be taught to read.
// The same for a job and for a piece of evidence against somebody's story.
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

  T.section('2. Jobs');
  const occs = G.data.characterGen.occupations, cover = job => { const seen = new Set(); for (let i = 0; i < 400; i++) seen.add(G.makeLie({ formerOccupation: job }, 'occupation', 'hiding').told); return seen; };
  T.ok('every job says what kind of work it is, or that it is like no other', occs.every(o => 'domain' in o), occs.filter(o => !('domain' in o)).map(o => o.name).join());
  const farmer = cover('farmer');
  T.ok('a farmer can pass as a rancher', farmer.has('rancher') && farmer.has('park ranger'), [...farmer].join());
  const near = [...Array(400)].map(() => G.makeLie({ formerOccupation: 'plumber' }, 'occupation', 'hiding').told), share = l => near.filter(x => l.includes(x)).length / near.length;
  T.ok('most plumbers who lie name a trade, few a clinic', share(['mechanic', 'electrician', 'carpenter', 'welder', 'engineer', 'machinist']) > 0.6 && share(['paramedic', 'EMT', 'doctor', 'surgeon', 'ER nurse']) < 0.1, String(share(['doctor', 'EMT', 'surgeon', 'ER nurse', 'paramedic'])));
  T.ok('a fishing guide is not caught out tracking an animal', !/track/.test(G.occTellVerb('fishing guide')) && !/track/.test(G.occTellVerb('fishmonger')) && /track/.test(G.occTellVerb('hunting guide')));
  T.ok('a gardener is caught out working the soil', G.occTellVerb('community gardener') === 'work the soil' && G.occTellVerb('Butcher') === 'handle a knife in the kitchen');
  T.ok('a job nobody has a row for still reads', G.occTellVerb('Navy SEAL') === 'do the work they claim to know');

  T.section('3. Evidence');
  const v2 = G.state.village.roster.find(i => i !== G.villagerId && i !== vid), cx = G.state.codex;
  const lies = o => { G.state.village.npcLies = G.state.village.npcLies || {}; G.npcLies = id => id === v2 ? o : null; };
  const realLies = G.npcLies; cx.doubts = []; (G.state.village.truthClaims = G.state.village.truthClaims || {})[v2] = {};
  G.checkGossipClaim(v2, 'occupation', 'plumber', vid);
  const d = cx.doubts[0];
  T.ok('talk about a job nobody told you is a lead', G.doubtIsLead(d) && d.evidence.length === 2 && d.evidence.every(e => typeof e === 'string' && d.facts[e]));
  G.stampHeardStory(v2, 'heal', 'goal');
  T.ok('hearing another part of their story leaves it a lead', G.doubtIsLead(d) && d.evidence.length === 2);
  G.stampHeardStory(v2, 'nurse', 'occupation'); const once = d.evidence.length; G.stampHeardStory(v2, 'nurse', 'occupation');
  T.ok('hearing the story ends the lead, and is noted once', !G.doubtIsLead(d) && once === 3 && d.evidence.length === 3, d.evidence.join(' | '));
  T.ok('you never say your own note aloud', !/own story/.test(G.confrontEvidenceText({ text: 'Odd.', evidence: d.evidence.slice(2), facts: d.facts })));
  // Words that belong to another matter: the town of a story about work.
  const trick = { id: 'd_t', vid: v2, kind: 'observation', field: 'occupation', text: 'x', day: 1, resolved: false, evidence: ['claims "nurse"', 'observed: they spoke of Denver and what they deflected'], facts: { 'claims "nurse"': { kind: 'claimed', field: 'occupation', value: 'nurse' }, 'observed: they spoke of Denver and what they deflected': { kind: 'seen', field: 'occupation' } } };
  const press = (doubt) => { cx.doubts = [doubt]; const o = { origin: { told: 'Denver', truth: 'Reno', motive: 'shame', field: 'origin' }, occupation: { told: 'nurse', truth: 'plumber', motive: 'shame', field: 'occupation' } }; lies(o); const c = G.convoGet(v2); c.confessedThisSitting = false; const real = Math.random; Math.random = () => 0; try { G.confrontDoubt(v2, doubt.id); } finally { Math.random = real; } return Object.keys(o).filter(k => o[k].confessed).join(); };
  T.ok('a doubt about their work is answered about their work, whatever town it mentions', press(JSON.parse(JSON.stringify(trick))) === 'occupation');
  const pools = []; const draw = G.drawTruthLine; G.drawTruthLine = function (k) { pools.push(k); return draw.apply(this, arguments); };
  G.confrontWindup(v2, trick, null); const falsely = pools.includes('coachPriorDeflect'); pools.length = 0;
  G.confrontWindup(v2, { ...trick, evidence: [...trick.evidence, 'confronted (day 2) — deflected'], facts: { ...trick.facts, 'confronted (day 2) — deflected': { kind: 'deflected' } } }, null);
  T.ok('only a press they really dodged counts as dodged', !falsely && pools.includes('coachPriorDeflect'));
  G.drawTruthLine = draw;

  T.section('4. Evidence from an older save sorts as it always did');
  const old = (evidence, field) => ({ id: 'd_o', vid: v2, kind: 'gossip', field, text: 'x', day: 1, resolved: false, evidence });
  T.ok('a lead stays a lead', G.doubtIsLead(old(['Ana: the truth is "plumber"', "you haven't heard Bo's own story yet"], 'occupation')));
  T.ok('until they were heard on it', !G.doubtIsLead(old(["you haven't heard Bo's own story yet", 'heard Bo\'s own story [occupation] (day 3): "nurse"'], 'occupation')));
  T.ok('not when they were heard on something else', G.doubtIsLead(old(["you haven't heard Bo's own story yet", 'heard Bo\'s own story [goal] (day 3): "heal"'], 'occupation')));
  T.ok('a note with no field counts, as before', !G.doubtIsLead(old(["you haven't heard Bo's own story yet", 'heard Bo\'s own story (day 3): "nurse"'], 'occupation')));
  T.ok('a cover is still found in the words', press({ ...old(['claims "Denver"'], undefined), kind: 'observation' }) === 'origin');
  pools.length = 0; G.drawTruthLine = function (k) { pools.push(k); return draw.apply(this, arguments); };
  G.confrontWindup(v2, old(['confronted (day 2) — deflected, smoothly'], 'occupation'), null); G.drawTruthLine = draw;
  T.ok('an old dodge is still a dodge, and is not said aloud', pools.includes('coachPriorDeflect') && !/confronted/.test(G.confrontEvidenceText(old(['confronted (day 2) — deflected, smoothly'], 'occupation'))));
  const saved = JSON.parse(JSON.stringify(d)); T.ok('what it is goes with the save', saved.facts[saved.evidence[1]].kind === 'unheard' && !G.doubtIsLead(saved));
  G.npcLies = realLies;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
