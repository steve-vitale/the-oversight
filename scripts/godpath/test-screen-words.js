'use strict';
// Small words players read wrong (blind study 1): M3 "He keeps rubbing
// their stomach"; M4 "what Raj want"; X "Amaltas warn you off"; M6 an
// orange square beside the hunted bird (a joined emoji sequence older fonts
// draw as two glyphs). Real engine calls; the data check covers every
// animal and monster glyph.
const K = require('./lib'), T = K.reporter('screen words');
(async () => {
  const G = await K.load({ seed: 20261228, narration: true });
  K.newRun(G);
  const last = () => String(G.log[G.log.length - 1] || '');
  // M3: the hunger line takes the person's own possessive.
  const vid = (G.state.village.roster || []).find(id => id !== G.villagerId);
  const pers = (G.data.villagers || []).find(x => x.id === vid) || G.getPerson(vid);
  const realNeed = G.dominantNeed, realMood = G.npcMood;
  G.dominantNeed = () => 'hunger'; G.npcMood = () => 'steady'; // force the line; the rest is real
  const lines = {};
  const pro0 = pers && pers.pro;
  try {
    for (const pro of ['she', 'he', 'they']) { if (pers) pers.pro = pro; lines[pro] = G.personActivityLine(vid); }
  } finally { G.dominantNeed = realNeed; G.npcMood = realMood; if (pers) pers.pro = pro0; }
  T.ok('M3: she rubs her stomach', /rubbing her stomach/.test(lines.she), lines.she);
  T.ok('M3: he rubs his stomach', /rubbing his stomach/.test(lines.he), lines.he);
  T.ok('M3: they rub their stomach', /rubbing their stomach/.test(lines.they), lines.they);
  // M4: asking someone what they want, by name.
  const who = (G.state.village.roster || []).filter(id => id !== G.villagerId).find(id => G.goalWant(id));
  const nk = G.nameKnown;
  G.nameKnown = () => true;
  try { G.askAbout(who, 'goal'); } finally { G.nameKnown = nk; }
  const learned = G.log.map(String).filter(t => /You learned what/.test(t)).pop() || '';
  T.ok('M4: "what <name> wants", the verb agreeing with one person', /You learned what [A-Z][^ ]* wants: /.test(learned) && !/ want: /.test(learned), learned);
  // X: a village's warning agrees with the village (one name, one verb):
  // sitting at their fire (heldPlaces.js neighbourWord, on arrival).
  const p = G.heldEnsure().find(q => q && q.holder && !q.cleared && q.y + 2 < G.map.tiles.length);
  const ov = { id: 'ov_t', name: 'Amaltas', x: p.x, y: p.y + 1, generated: true };
  G.state.otherVillages = (G.state.otherVillages || []).concat([ov]);
  G.map.px = ov.x; G.map.py = ov.y + 1;
  G.travelTo(ov.x, ov.y);
  const warned = G.log.map(String).filter(t => /Amaltas/.test(t)).pop() || '';
  T.ok('X: "Amaltas warns you off" (or tells you it is open)', /^Amaltas (warns you off|tells you) /.test(warned), warned || '(no line: ' + last() + ')');
  // M6: no creature glyph is a joined sequence (ZWJ) a phone may draw as two.
  const bad = [];
  for (const [file, list] of [['animals', G.data.animals || []], ['monsters', G.data.monsters || []]]) {
    for (const a of list) if (a && typeof a.emoji === 'string' && a.emoji.indexOf('\u200d') >= 0) bad.push(file + ':' + a.id);
  }
  T.ok('M6: no animal or monster glyph is a joined emoji sequence', !bad.length, bad.join(', '));
  T.ok('M6: the toucan is one glyph', ((G.data.animals || []).find(a => a.id === 'toco_toucan') || {}).emoji === '\u{1F99C}');
  // A broken escape ("\u0001F4A8": a control character then "F4A8")
  // shows as junk; no data file may hold a control-character escape.
  const fs = require('fs'), path = require('path');
  const broken = [];
  const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.json$/.test(f) && /\\u00[01][0-9a-fA-F]/.test(fs.readFileSync(p, 'utf8'))) broken.push(path.relative(K.ROOT, p)); } };
  walk(path.join(K.ROOT, 'src', 'data'));
  T.ok('no data file holds a broken control-character escape', !broken.length, broken.join(', '));
  // The told list's comma: "You told A, B and 1 more, it gave ...", from
  // playloop.js's own toldText (read from source: playloop.js is not loaded
  // in node; the same way test-fire-told-haul.js runs it).
  const src = K.readSrc('src/js/playloop.js');
  const i0 = src.indexOf('  const LEFT_WORD = {');
  let k = src.indexOf('{', src.indexOf('function toldText(t) {', i0)), depth = 0;
  for (; k < src.length; k++) { if (src[k] === '{') depth++; else if (src[k] === '}' && --depth === 0) break; }
  const fakeG = { placeLoreWhoList: () => 'Mei, Raj and 1 more' };
  const toldText = new Function('G', src.slice(i0, k + 1) + '\nreturn toldText;')(() => fakeG);
  const told = toldText({ to: ['a', 'b', 'c'], gave: 0, gotText: '' });
  T.ok('the told list ends with a comma before what it gave', told === 'You told Mei, Raj and 1 more, it gave nothing', told);
  // No spoilers (Steve 2026-10-14: "Not just greyed out before 90, nonexistent.";
  // the day floor lifted 2026-11-16, so the Table exists once it is set): data
  // that can show before the Table is set does not name it.
  const beats = (G.data.stageBeats && G.data.stageBeats.stages) || JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'data', 'stage-beats.json'), 'utf8')).stages;
  const arc4 = beats.arc4;
  T.ok('Arc IV comes before the Table is set and does not name it', !!arc4 && !/table/i.test(arc4.title + ' ' + arc4.line), arc4 && arc4.title + ' | ' + arc4.line);
  const caps = G.ladderCapstones ? G.ladderCapstones() : [];
  T.ok('the capstone deeds shown at Haven do not name the Table', caps.length === 3 && caps.every(c => !/table/i.test(c.payment || '')), caps.map(c => c.payment).join(' | '));
  // Time in words players use: no "day-part" on the pit trap or the dig.
  const pit = G.timeWords(96);
  T.ok('the pit trap takes "a few hours", said in those words', pit === 'a few hours', pit);
  const s = G.state.scholar;
  s.tools = (s.tools || []).concat([{ recipeId: 'pit_trap', name: 'Pit trap' }]);
  let spot = null;
  for (let r = 1; r < 20 && !spot; r++) for (let dx = -r; dx <= r && !spot; dx++) for (const dy of [-r, r]) { const x = G.map.px + dx, y = G.map.py + dy; if (G.isWildTile(x, y) && !/creek|wetland|pond/.test(G.tileAt(x, y).type)) { spot = [x, y]; break; } }
  if (spot) { G.map.px = spot[0]; G.map.py = spot[1]; }
  const pitRow = (G.fieldStoreActions() || []).find(o => o.id === 'set:pit_trap');
  T.ok('the pit trap button says how long in words, not "day-part"', !!pitRow && pitRow.sub === 'A few hours', pitRow ? pitRow.sub : 'no pit row at ' + spot);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
