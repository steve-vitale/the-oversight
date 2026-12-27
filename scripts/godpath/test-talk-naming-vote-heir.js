'use strict';
// The monster-naming vote (ROADMAP known issue): the player's backing
// counts double ("you're the one who bled for it"). A vote a villager cast
// as a villager stays one vote when that villager later takes the mantle;
// only a vote cast as the player counts twice, and only one does.
// Reproduced through the real playerDeath succession and the real tallies.
const K = require('./lib'), T = K.reporter('naming vote after the mantle passes');
(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const v = G.state.village;
  const bearer = G.villagerId;
  const others = (v.roster || []).filter(id => id !== bearer);
  T.ok('fixture: at least four other villagers', others.length >= 4, String(others.length));
  const [heir, a, b, c] = others;
  v.roster = [bearer, heir, a, b, c]; // five: a majority is three
  const mid = (G.data.monsters || [])[0].id;
  const e = G.ensureMonsterEntry(mid);
  e.namingKicked = true;
  e.proposals = {};
  // The heir and one other back "Gray-Eyes" as villagers; two others back
  // other names. Two of five is not a majority (three).
  e.proposals[heir] = 'Gray-Eyes';
  e.proposals[c] = 'Gray-Eyes';
  e.proposals[a] = 'Old Stare';
  e.proposals[b] = 'Big Teeth';
  G.monsterNamingCheck(mid);
  T.ok('control: two villager votes of five settle nothing', !e.villageName, String(e.villageName));
  // The bearer dies; the mantle passes to the heir (real succession).
  // The heir is the one the village trusts most, so the mantle goes there.
  v.trust = v.trust || {};
  for (const id of [a, b, c]) v.trust[id] = 20;
  v.trust[heir] = 90;
  try { G.playerDeath('injuries'); } catch (err) { console.warn('[test] playerDeath', err && err.message); }
  T.ok('the mantle passed to the heir', G.villagerId === heir && !G.over, `${G.villagerId} over=${G.over}`);
  // The heir has not backed anything as the player: their old vote is one.
  const roster = G.state.village.roster;
  T.ok('fixture: four left, so a majority is three', roster.includes(heir) && roster.length === 4, JSON.stringify(roster));
  G.monsterNamingCheck(mid);
  T.ok('the heir\'s villager vote stays one: two votes settle nothing', !e.villageName, `settled as ${e.villageName}`);
  // The fire's argument (namingConverge) weighs the same way: the heir's
  // one villager vote does not outweigh two others for "Old Stare".
  const mid2 = (G.data.monsters || [])[1].id;
  const e2 = G.ensureMonsterEntry(mid2);
  e2.namingKicked = true;
  e2.proposals = {}; e2.proposals[heir] = 'Gray-Eyes'; e2.proposals[a] = 'Old Stare'; e2.proposals[b] = 'Old Stare'; e2.proposals[c] = 'Big Teeth';
  e2.argueSince = (G.state.scholar.day || 0) - 30; // long enough that every holdout gives way
  G.namingConverge(e2, roster);
  T.ok('the fire comes round to the name most backed, not the heir\'s', e2.proposals[c] === 'Old Stare', JSON.stringify(e2.proposals));
  // Now the heir backs it as the player: that is the double vote.
  G.backMonsterName(mid, 'Gray-Eyes');
  T.ok('backing it as the player counts double: player 2 + one villager settles it', e.villageName === 'Gray-Eyes', String(e.villageName));
  T.done();
})().catch(err => { console.error(err); process.exit(1); });
