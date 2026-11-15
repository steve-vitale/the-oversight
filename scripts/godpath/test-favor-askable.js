'use strict';
// No villager asks for a favor that cannot be done.
// docs/RELEASE-CANDIDATE.md listed five authored requests without a playable
// joint activity. Three have one now (creek hauling, joint foraging, overnight
// company: favor-water.js, favor-forage.js, favor-company.js). Shared snare
// repair and the watch handover still have none, so the need scan must never
// voice them: convoFavorAskable is the one gate. A save that already holds
// such a request keeps its no-penalty close.
const K = require('./lib'), T = K.reporter('favor-askable');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const vid = (v.roster || []).find(id => id !== G.villagerId);
  T.ok('rig: a villager to ask', !!vid);
  if (!vid) return T.done();

  const UNBUILT = ['snare_mend', 'watch_shift'];
  const BUILT = ['food_share', 'heal_help', 'sick_help', 'water_haul', 'forage_help', 'stay_close'];
  T.ok('every favor kind with a playable action is askable', BUILT.every(k => G.convoFavorAskable(k)), BUILT.filter(k => !G.convoFavorAskable(k)).join(','));
  T.ok('the two kinds with no activity are not askable', UNBUILT.every(k => !G.convoFavorAskable(k)));
  T.ok('an unknown kind is not askable', !G.convoFavorAskable('juggle_torches'));

  // Rig the body so the watch handover is the need the old scan voiced:
  // exhausted, nothing more urgent (not hungry, hurt, sick or afraid), and
  // the village not short of water or food.
  const origReadings = G.convoFavorNeedReadings;
  G.convoFavorNeedReadings = () => ({ hunger: 0, health: 100, energy: 2, fear: 0, water: 1e6, kcal: 1e9, pantryPer: 1e9 });
  delete (v.promises || {})[vid];
  if (v.favorDeclined) delete v.favorDeclined[vid];
  if (v.sick) delete v.sick[vid];
  const scan = () => { const n = G.convoFindFavorNeed(vid); return n ? n.kind : null; };
  // Make this villager a hunting guide and walk 9 days: day % 3 === 0 is when
  // the old scan voiced the snare line.
  const chars = G.data.villagers || (G.data.villagers = []);
  let ch = chars.find(x => x.id === vid), added = false, prevOcc;
  if (!ch) { ch = { id: vid }; chars.push(ch); added = true; }
  prevOcc = ch.occupationId; ch.occupationId = 'hunting_guide';
  const day0 = s.day;
  const kinds = (days) => { const out = []; for (let d = 0; d < days; d++) { s.day = 30 + d; out.push(scan()); } return out; };

  const live = kinds(9);
  T.ok('an exhausted hunting guide voices neither unbuilt favor on any day', !live.some(k => UNBUILT.includes(k)), live.join(','));

  // Failing control: remove the gate and the same rig asks for both.
  const origAskable = G.convoFavorAskable;
  G.convoFavorAskable = () => true;
  let control;
  try { control = kinds(9); } finally { G.convoFavorAskable = origAskable; }
  T.ok('control: without the gate the watch handover is asked', control.includes('watch_shift'), control.join(','));
  G.convoFavorNeedReadings = () => ({ hunger: 0, health: 100, energy: 100, fear: 0, water: 1e6, kcal: 1e9, pantryPer: 1e9 });
  G.convoFavorAskable = () => true;
  try { control = kinds(9); } finally { G.convoFavorAskable = origAskable; }
  T.ok('control: without the gate the snare line is asked', control.includes('snare_mend'), control.join(','));

  // A real need still speaks: hunger is askable and outranks the rest.
  G.convoFavorNeedReadings = () => ({ hunger: 100, health: 100, energy: 2, fear: 0, water: 1e6, kcal: 1e9, pantryPer: 1e9 });
  s.day = 31;
  T.ok('a hungry, exhausted villager still asks for food', scan() === 'food_share', String(scan()));

  // An old save's open request of an unbuilt kind stays closable without penalty.
  for (const kind of UNBUILT) {
    const st = G.convoFavorAction(vid, { id: 'old-' + kind, vid, kind, state: 'promised' });
    T.ok(`an old ${kind} request reports itself unsupported (the no-penalty close)`, st.unsupported === true && st.ready === false, JSON.stringify(st).slice(0, 120));
  }

  G.convoFavorNeedReadings = origReadings;
  if (added) chars.splice(chars.indexOf(ch), 1); else ch.occupationId = prevOcc;
  s.day = day0;
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
