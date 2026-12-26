'use strict';
// What happened to people at Haven is written down for those it happened to,
// and their talk carries it (w16 2026-12-26). Talk read twelve kinds of event;
// only shared feasts were ever recorded.
const K = require('./lib'), T = K.reporter('own past');
(async () => {
  const G = await K.load({ seed: 20261227 });
  const fresh = () => {
    K.newRun(G); const v = G.state.village; v.bonds = {}; v.grief = 0;
    return v.roster.filter(id => id !== G.villagerId);
  };
  const lived = id => (((G.vpOf(id) || {}).lifeseed || {}).lived || []);
  const kinds = id => lived(id).map(e => e.kind).sort().join();
  const die = (id, o) => G.registerDeath(Object.assign({ kind: 'villager', villagerId: id, name: G.displayName(id), cause: 'thirst', killerId: null }, o));
  const close = (a, b, n) => { G.state.village.bonds[G.bondKey(a, b)] = { v: n, depth: 0 }; };

  T.section('1. A death');
  let [a, b, c, d] = fresh();
  close(a, d, 30); close(b, d, 24);
  die(d, { witnesses: [c] });
  T.ok('whoever was close carries a loss', kinds(a) === 'loss' && lived(a)[0].about === d, JSON.stringify(lived(a)));
  T.ok('whoever was not close carries nothing', kinds(b) === '', kinds(b));
  T.ok('whoever saw it carries that', kinds(c) === 'death_witnessed', kinds(c));
  T.ok('the dead and the bearer are written nothing', kinds(d) === '' && !lived(G.villagerId).length);
  [a, b, c, d] = fresh();
  close(a, d, 60);
  die(d, { cause: 'combat', killerId: c, witnesses: [c] });
  T.ok('killed where only the killer saw: nobody carries what they can\'t know', [a, b, c].every(id => kinds(id) === ''), [a, b, c].map(kinds).join(' / '));
  [a, b, c, d] = fresh();
  close(a, d, 60);
  die(d, { cause: 'combat', killerId: c, witnesses: [c, b] });
  T.ok('seen by one other: that one saw it, the friend lost them, the killer has neither', kinds(b) === 'death_witnessed' && kinds(a) === 'loss' && kinds(c) === '', [a, b, c].map(kinds).join(' / '));
  [a, b] = fresh();
  const kin = 'kin_' + a + '_0';
  G.state.village.roster.push(kin); G.ensureRosterPerson(kin, { id: kin, name: 'Ilse Marrow', age: 34, formerOccupation: 'survivor' });
  die(kin);
  T.ok('kin who had found them: a death of kin', kinds(a) === 'death_of_kin' && kinds(b) === '', kinds(a) + ' / ' + kinds(b));

  T.section('2. What people do to each other');
  [a, b, c] = fresh();
  G.recordGrievance(a, b, 'plotted_against', 20); G.recordGrievance(a, b, 'ambushed', 60);
  T.ok('plotted against and ambushed by one person in a day: one betrayal', kinds(a) === 'betrayal' && lived(a)[0].about === b, kinds(a));
  G.recordGrievance(b, G.villagerId, 'stolen_from', 20); G.recordGrievance(c, a, 'voted_guilty', 22);
  T.ok('stolen from is; a vote that went against them is not', kinds(b) === 'theft_victim' && kinds(c) === '', kinds(b) + ' / ' + kinds(c));
  G.remember(c, 'tended_by', 'bound up by you', { medic: b, wound: true });
  T.ok('tended by a neighbour is a kindness', kinds(c) === 'kindness' && lived(c)[0].about === b, kinds(c));

  T.section('3. Hunger, by those who were there');
  const night = (kcal) => {
    const v = G.state.village, s = G.state.scholar; s.kcal = 2500; s.hydration = 100; s.health = 100;
    const eats = G.villageEats; G.villageEats = function () { v.pantryKcal = kcal; if (!kcal) { v.pantry = []; v.pantryItems = []; } return eats.apply(this, arguments); };
    try { G.endDay(); } finally { G.villageEats = eats; }
  };
  [a, b] = fresh();
  G.state.village.hungryDays = 2; G.state.village.away = { [b]: { purpose: 'hunt' } };
  G.livedHunger(1); T.ok('one empty night is not written', kinds(a) === '');
  night(90000);
  T.ok('Haven ate again after two empty nights', !G.over && G.state.village.hungryDays === 0, JSON.stringify([G.over, G.state.village.hungryDays]));
  T.ok('those at Haven carry the hunger; one who was out does not', /hunger_survived/.test(kinds(a)) && !/hunger_survived/.test(kinds(b)), kinds(a) + ' / ' + kinds(b));

  // PREPARED: which village they leave; the arrival is the game's own.
  fresh();
  const take = G.takeMigrant, v = G.state.village; let no = 0;
  G.takeMigrant = () => ({ ok: true, id: 'ov_t', name: 'Amaltas', face: { id: 'f' + no, name: 'Person ' + (++no), age: 30 } });
  try {
    const caps = G.takeCaptives('ov_t');
    T.ok('carried off from their own village: torn from home', caps.length > 0 && caps.every(id => kinds(id) === 'exile'), caps.map(kinds).join(' / '));
    v.visitors = [{ id: 'vis_t', name: 'Oda Renn', type: 'curious', day: 3 }];
    const before = v.roster.slice(); G.visitorInteract('vis_t', 'invite');
    const came = v.roster.filter(id => !before.includes(id));
    T.ok('asked to stay: welcomed', came.length === 1 && kinds(came[0]) === 'welcomed', came.map(kinds).join(' / '));
  } finally { G.takeMigrant = take; }

  T.section('4. Their talk carries it');
  [a, b, c, d] = fresh();
  close(a, d, 60); close(b, d, 60);
  const plain = G.convoDriftedTemper(c);
  die(d, { witnesses: [a, c] });
  G.state.village.grief = 0; G.state.scholar.day++;
  T.ok('seeing a friend die: withdrawn, and halting', G.convoDriftedTemper(a) === 'withdrawn' && G.voiceMods(a, true).includes('haunted') && G.convoSpeechDNA(a) && /hollowed out/.test(G.convoPastNote(a) || ''), JSON.stringify([G.convoDriftedTemper(a), G.voiceMods(a)]));
  T.ok('one of the two alone does not change a voice', G.convoDriftedTemper(c) === plain && !G.voiceMods(c, true).includes('haunted'), G.convoDriftedTemper(c));
  G.vpOf(a).lifeseed.lived = []; delete G.vpOf(a).convoDrift;
  T.ok('control: with nothing written, nothing in the voice', !G.voiceMods(a, true).includes('haunted'));
  G.vpOf(b).lifeseed.lived.push({ kind: 'death_witnessed', day: G.state.scholar.day, about: d });
  G.state.scholar.day += 15;
  T.ok('two weeks on it no longer bends the voice', !G.voiceMods(b, true).includes('haunted'));

  T.section('5. It is wording, not a beat');
  // The same talk, twice from the same saved moment: once with the records and
  // once without. It must run the same number of lines and earn the same.
  [a, b, c, d] = fresh(); close(a, d, 60);
  G.state.village.trust[a] = 60; G.state.scholar.energy = 100;
  die(d, { witnesses: [a] }); G.state.village.grief = 0; G.state.scholar.day++;
  const at = JSON.stringify(G.state);
  const talk = (withPast, remembered) => {
    G.state = JSON.parse(at);
    if (remembered) (G.state.village.memory = G.state.village.memory || {})[a] = remembered.map(t => ({ t, day: G.state.scholar.day - 1 }));
    const vp = G.vpOf(a); delete vp.convoDrift; delete vp.convoDriftNoted; delete vp.convoPastNoted;
    if (withPast) (vp.lifeseed = vp.lifeseed || {}).lived = [{ kind: 'loss', day: G.state.scholar.day - 1, about: d }, { kind: 'death_witnessed', day: G.state.scholar.day - 1, about: d }];
    else if (vp.lifeseed) vp.lifeseed.lived = [];
    G.startConvo(a);
    const t = (G.convoUI(a).transcript || []).map(e => ({ who: e.who, aside: e.aside || null }));
    const shown = G.havenTalkState(a).said.map(l => l.text).join(' ');
    G.endConvo(a, 'left');
    return { lines: t.length, asides: t.filter(e => e.aside).length, shown, practice: ((G.state.village.npcXp || {})[a] || {}).social || 0 };
  };
  const w = talk(true), wo = talk(false);
  T.ok('the look is on the screen', w.asides === 1 && /hollowed out/.test(w.shown) && !/hollowed out/.test(wo.shown), JSON.stringify(w));
  T.ok('the talk is no longer for it, and earns the same', w.lines > 0 && w.lines === wo.lines && w.practice === wo.practice, JSON.stringify([w.lines, wo.lines, w.practice, wo.practice]));
  // The older look, from what they remember, was a line of its own until now.
  const old = talk(false, ['promise_broken', 'caught_you_stealing']), none = talk(false, []);
  T.ok('so is the look that what they remember gives them, and it is no beat either', old.asides === 1 && /has an edge today/.test(old.shown) && old.lines === none.lines && old.practice === none.practice, JSON.stringify([old, none]));
  T.ok('said once: not again the next day', (() => { G.state = JSON.parse(at); const vp = G.vpOf(a), day = G.state.scholar.day - 1; delete vp.convoDrift; delete vp.convoPastNoted; (vp.lifeseed = vp.lifeseed || {}).lived = [{ kind: 'loss', day, about: d }, { kind: 'death_witnessed', day, about: d }]; const one = G.convoPastNote(a); G.state.scholar.day++; return !!one && !G.convoPastNote(a); })());

  // Forty lines from the same moment on the same numbers. What they say, what it
  // draws and what the lines are chosen from must not move; only the look may.
  const forty = (withPast) => {
    G.state = JSON.parse(at); G._plainVoiced = null;
    const vp = G.vpOf(a); delete vp.convoDrift; delete vp.convoPastNoted;
    const day = G.state.scholar.day - 1;
    (vp.lifeseed = vp.lifeseed || {}).lived = withPast ? [{ kind: 'loss', day, about: d }, { kind: 'death_witnessed', day, about: d }] : [];
    const real = Math.random; let x = 7, draws = 0, c0;
    Math.random = () => { draws++; x = (x * 16807) % 2147483647; return x / 2147483647; };
    const pool = Array.from({ length: 8 }, (_, i) => '"' + (i % 2 ? 'Short ' + i : 'A long one that goes on for a good while longer than anybody terse would ever let it run ' + i) + '."');
    let shown;
    try {
      G.startConvo(a); c0 = G.convoGet(a); c0.transcript.length = 0;
      for (let i = 0; i < 40; i++) G.sayLine(a, G.voiceLine(a, '"The ' + ['well', 'gate', 'fire', 'wall'][i % 4] + ' held on night ' + i + '."'));
      shown = G.havenTalkState(a).said.map(l => l.text);
    } finally { Math.random = real; }
    return { texts: c0.transcript.map(e => e.text), marked: c0.transcript.filter(e => e.shown), shown, draws, pool: G.voicePool(a, pool).length };
  };
  const f1 = forty(true), f0 = forty(false);
  T.ok('the lines, the draws and the pool are the same', f1.texts.length >= 40 && JSON.stringify([f1.texts, f1.draws, f1.pool]) === JSON.stringify([f0.texts, f0.draws, f0.pool]), JSON.stringify([f1.texts.length, f0.texts.length, f1.draws, f0.draws, f1.pool, f0.pool]));
  T.ok('some of them are shown halting, and only for who carries it', f1.marked.length > 0 && f1.marked.length < 30 && f1.marked.every(e => /sorry|Or something|I keep thinking/.test(e.shown)) && f0.marked.length === 0, JSON.stringify(f1.marked.slice(0, 3)));

  T.section('6. How they say goodbye');
  const cg = G.data.characterGen.convo, book = t => [...cg.winddowns[t] || [], ...cg.exits[t] || []];
  const bye = (who, lived, day = 20) => {
    G.state.scholar.day = day; const vp = G.vpOf(who); delete vp.convoDrift; (vp.lifeseed = vp.lifeseed || {}).lived = lived.map(k => ({ kind: k, day: day - 1, about: d }));
    G.state.village.memory = {}; const c = G.convoGet(who); c.transcript = []; c.saidLines = []; c.saidLinesConvo = []; c.active = true;
    G.sayLine(who, cg.winddowns.steady[0], { structural: true });
    return c.transcript[0];
  };
  [a, b, c, d] = fresh(); G.state.village.grief = 0;
  const e1 = bye(a, ['loss', 'death_witnessed']);
  T.ok('someone who lost them says a griever\'s goodbye, and the talk keeps its own', book('grieving').includes(e1.shown) && e1.text === cg.winddowns.steady[0], JSON.stringify(e1));
  T.ok('someone who only saw deaths is withdrawn', book('withdrawn').includes(bye(b, ['death_witnessed', 'death_witnessed'], 21).shown));
  T.ok('someone betrayed is prickly', book('prickly').includes(bye(c, ['betrayal', 'betrayal'], 22).shown));
  T.ok('kindness leaves them themselves', !bye(b, ['kindness', 'kindness', 'kindness'], 23).shown || /You know|Honestly|friend|Thank you/.test(G.convoGet(b).transcript[0].shown));
  T.ok('control: nothing lived, nothing changed', !bye(b, [], 24).shown);
  const often = Array.from({ length: 60 }, (_, i) => bye(b, ['death_witnessed', 'death_witnessed'], 100 + i).shown);
  T.ok('narration is never put in their mouth', often.every(l => /^"[^"]*"$/.test(l) && !/small wave|drifting away/.test(l)) && new Set(often).size > 5, [...new Set(often)].join(' / '));
  const folk = G.state.village.roster.filter(x => x !== G.villagerId && x !== d).slice(0, 7), day1 = folk.map(id => bye(id, ['loss', 'death_witnessed'], 30).shown);
  T.ok('seven mourners on one day, seven goodbyes', day1.length === 7 && new Set(day1).size === 7 && day1.every(Boolean), JSON.stringify(day1));
  const self = [31, 32, 33, 34].map(x => bye(a, ['loss', 'death_witnessed'], x).shown);
  T.ok('one mourner does not say the same one four days running', new Set(self).size === 4, JSON.stringify(self));
  T.ok('choosing it draws nothing', (() => { const real = Math.random; let n = 0; Math.random = () => { n++; return real(); }; try { bye(a, ['loss', 'death_witnessed'], 40); const w = n; n = 0; bye(a, [], 41); return w === n; } finally { Math.random = real; } })());

  T.section('7. Real days');
  const seen = {}; const rec = G.recordLifeseedEvent;
  G.recordLifeseedEvent = function (id, kind) { const r = rec.apply(this, arguments); if (r) seen[kind] = (seen[kind] || 0) + 1; return r; };
  fresh();
  for (let i = 0; i < 25 && !G.over; i++) { const s = G.state.scholar; s.kcal = 2500; s.hydration = 100; s.health = 100; for (let p = 0; p < 3; p++) G.advancePart(); G.endDay(); }
  G.recordLifeseedEvent = rec;
  T.ok('nobody carries more than 40', G.state.village.roster.every(id => lived(id).length <= 40));
  console.log('  seen over real days: ' + JSON.stringify(seen));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
