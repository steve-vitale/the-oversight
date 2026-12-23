'use strict';
// The first-knack sheet waits while every ability slot is full (w11
// 2026-12-23). Through the real game: a pending first knack, a slot filled by
// the System's own offer (chooseAbility), then the knack's gate (knackDue,
// the one rule app.js opens the sheet on), Continue, and a new slot from
// integration. Also: the sheet never offers an ability already held.
// Control: the old gate (any pending choice opens the sheet) opens it while
// full, and a pick from that sheet fails; the new gate must not open it.
const K = require('./lib'), T = K.reporter('knack-wait');
(async () => {
  const storage = new Map();
  globalThis.localStorage = { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k), key: i => [...storage.keys()][i] ?? null, get length() { return storage.size; } };
  const G = await K.load({ seed: Number(process.env.SEED || 7), narration: true });
  const said = (re) => (G.log || []).filter(e => re.test(String((e && e.text) || e))).length;
  const WAIT = /It waits\. It will come back when a slot opens/;

  K.newRun(G);
  let s = G.state.scholar;
  T.ok('a new run starts with the first knack pending and one empty slot', (s.knackChoices || []).length === 3 && !(s.abilities || []).length && G.abilitySlots() === 1);
  T.ok('with a free slot the sheet is due', G.knackDue() === true);

  // PREPARED: the pending choices include Night Eyes (a knack the System can
  // also offer), so the held filter has something to drop.
  const asChoice = id => { const d = G.knackDef(id); return { id, name: d.knackName || d.name, description: d.knackDescription || d.description }; };
  const others = G.knackPool().map(k => k.id).filter(id => id !== 'night_eyes');
  s.knackChoices = [asChoice('night_eyes'), asChoice(others[0]), asChoice(others[1])];

  // The System's offer fills the only slot through the real grant path.
  const ne = G.abilityDef('night_eyes');
  s.abilityChoices = [{ id: 'night_eyes', name: ne.name, description: ne.description, src: 'contest' }];
  G.chooseAbility('night_eyes');
  T.ok('the offer filled the only slot', s.abilities.length === 1 && G.abilitySlots() === 1 && K.abilityIds(G)[0] === 'night_eyes');

  // Control: the old gate opens the sheet now, and a pick from it fails.
  const oldGate = !!(s.knackChoices && s.knackChoices.length);
  const n0 = (G.log || []).length;
  const r = G.chooseKnack(G.liveKnackChoices()[0].id);
  T.ok('control: the old gate opens the sheet while full and its pick fails', oldGate && r === null && s.abilities.length === 1 && (G.log || []).slice(n0).some(e => /No free ability slots/.test(String((e && e.text) || e))));
  T.ok('a failed pick loses nothing: the choice stays pending', !s.knackChosen && G.liveKnackChoices().length === 3);

  const before = said(WAIT);
  T.ok('full: the sheet is not due', G.knackDue() === false);
  T.ok('the wait is said once, in the game\'s own words', said(WAIT) === before + 1);
  G.knackDue(); G.knackDue();
  T.ok('asking again does not repeat it', said(WAIT) === before + 1);

  const live = G.liveKnackChoices(), pool = G.knackPool().map(k => k.id);
  T.ok('an ability already held is never offered', live.every(c => c.id !== 'night_eyes'), live.map(c => c.id).join(','));
  T.ok('the dropped choice is refilled from the knack pool to three, all distinct', live.length === 3 && live.every(c => pool.includes(c.id)) && new Set(live.map(c => c.id)).size === 3);
  T.ok('the two unheld choices are kept', [others[0], others[1]].every(id => live.some(c => c.id === id)));

  // Continue: the waiting choice survives a save and a fresh load.
  const want = JSON.stringify(live.map(c => c.id));
  G.save(); const key = G.state.runKey; G.load(key); s = G.state.scholar;
  T.ok('Continue keeps the choice pending and whole', !s.knackChosen && JSON.stringify(G.liveKnackChoices().map(c => c.id)) === want);
  const afterLoad = said(WAIT);
  T.ok('after Continue, still full: not due, and not said again', G.knackDue() === false && said(WAIT) === afterLoad);

  // A slot opens (integration reaches 20): the sheet comes back.
  G.integrate(20 - (s.integration || 5), 'test: a second slot');
  T.ok('integration opened a second slot', G.abilitySlots() === 2 && s.abilities.length === 1);
  T.ok('with the slot free the sheet is due again', G.knackDue() === true);
  const pick = G.liveKnackChoices()[0].id;
  G.chooseKnack(pick);
  const got = s.abilities.find(a => a && a.id === pick);
  T.ok('the pick lands in the new slot as the first knack', s.knackChosen === true && s.abilities.length === 2 && !!got && got.latent === true);
  T.ok('once chosen it is never due again', G.knackDue() === false && !G.liveKnackChoices().length);
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
