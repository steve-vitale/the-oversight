'use strict';
// A plant taught under a false name keeps that name in the Journal until
// you verify it (the lie is the point), but its entry must not name the
// true plant (ROADMAP known issue: "Cattail (as taught)" over a level line
// reading "Dandelion. Jagged leaves..."). Contrasts: known, taught-wrong,
// verified. Goes through the real wrongTeaching and resolveWrongName.
const K = require('./lib'), T = K.reporter('journal taught-wrong label');
(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const vid = Object.keys((G.state.village || {}).rosterChars || {}).find(id => id !== G.villagerId) || 'v_x';
  const plants = G.data.plants;
  const truth = plants.find(p => p.id === 'dandelion'), lie = plants.find(p => p.id === 'cattail');
  T.ok('dandelion and cattail exist', !!(truth && lie));
  const card = () => G.codexEntries().find(e => e.pid === 'dandelion');
  // Known: honest L1, true name in the line.
  G.state.codex.plants.dandelion = { level: 1, identifiedDay: 1 };
  T.ok('known plant: the line names it', /Dandelion/.test(card().knowledge), card().knowledge);
  // Taught wrong: force this teacher's false belief, through the real beat.
  delete G.state.codex.plants.dandelion;
  G.state.village.wrongAbout = G.state.village.wrongAbout || {};
  G.state.village.wrongAbout[vid] = { dandelion: { wrongPid: 'cattail', deliberate: false } };
  const r = G.wrongTeaching(vid, 'dandelion', 'taught');
  T.ok('the wrong lesson lands', r === 'taught-wrong', String(r));
  const w = card();
  T.ok('the card keeps the believed name', w.wrongAs === lie.name, w.wrongAs);
  T.ok('the taught-wrong line does not name the true plant', !/dandelion/i.test(w.knowledge + ' ' + (w.uses || '') + ' ' + (w.text || '')), w.knowledge);
  T.ok('the line opens with the believed name, what is in hand stays', w.knowledge.startsWith(lie.name + '.') && w.knowledge.includes('Jagged leaves'), w.knowledge);
  // Every plant's L1 line, taught as some other plant, hides its true name.
  const leaks = [];
  for (const p of plants) {
    if (!(p.knowledgeLevels || {})['1']) continue;
    const other = plants.find(o => o.id !== p.id && !String(o.name).includes(p.name) && !String(p.name).includes(o.name));
    G.state.codex.plants[p.id] = { level: 1, wrongAs: other.name, wrongPid: other.id };
    const c = G.codexEntries().find(e => e.pid === p.id);
    if (c && c.knowledge.includes(p.name)) leaks.push(p.id + ': ' + c.knowledge.slice(0, 50));
    delete G.state.codex.plants[p.id];
  }
  T.ok('no plant\'s taught-wrong line carries its full true name', leaks.length === 0, leaks.slice(0, 4).join(' | '));
  // Verified: the truth comes back, and the line names it again.
  G.state.codex.plants.dandelion = { level: 1, wrongAs: lie.name, wrongPid: 'cattail', taughtBy: vid, taughtByName: 'X' };
  T.ok('the truth arrives', G.resolveWrongName('dandelion', 'a book') === true);
  T.ok('verified: the line names the true plant again', /^Dandelion/.test(card().knowledge) && !card().wrongAs, card().knowledge);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
