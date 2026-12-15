#!/usr/bin/env node
// DESIGN CHANGE ON PURPOSE (Steve 2026-11-17: "It's based on the build synergy, not any waves."): the live gate is the build (class + payoff + kit + 2 path synergies, no floor, deeds off). This test proves the deed-gated mode, still a data switch (godpaths.json rules.capstone.deedGates), so it loads with K.withDeedGates. The live gate is proven in test-ascension-final-power.js.
// Prepared kits, real office actions; this does not claim natural ascension.
'use strict';
const K = require('./lib'), T = K.reporter('relay-deed');
(async () => {
  const saves = new Map();
  global.localStorage = { getItem: k => saves.get(String(k)) ?? null,
    setItem: (k,x) => saves.set(String(k),String(x)), removeItem: k => saves.delete(String(k)),
    key: i => [...saves.keys()][i] ?? null, get length() { return saves.size; } };
  const G = K.withDeedGates(await K.load({ seed: Number(process.env.SEED || 7) })); K.newRun(G);
  const GH = globalThis.Scattering.Godhood, god = GH.byId('voice_of_the_relay');
  const s = G.state.scholar, v = G.state.village;
  const app = K.readSrc('src/js/app.js'), start = app.indexOf('  function renderTracksSection()'), end = app.indexOf('  function renderCharacterInline(', start);
  if (start < 0 || end < start) throw Error('Actual character renderer boundary missing');
  const esc = new Function(app.slice(app.indexOf('  function esc(s)'), app.indexOf('\n', app.indexOf('  function esc(s)'))) + '; return esc;')();
  const render = new Function('Game', 'esc', app.slice(start, end) + '; return renderTracksSection;')(G, esc);
  G.state.systemArrived = false;
  T.ok('actual character renderer hides objectives before the System', render() === '');
  T.ok('Voice has no authored capstone item to invent', GH.capstoneItemFor(god) === null && god.requires.capstoneItems.length === 0);
  T.ok('unrecognized class exposes no god objective', G.godpathDeedHint('player') === null);
  const unread = JSON.stringify(G.state);
  T.ok('unknown god status is absent and creates no saved ledger', G.godpathDeedStatus('player', 'unknown-god') === null && JSON.stringify(G.state) === unread);
  const ids = ['scream_cheese', 'cheese_wheel', 'crowd_favorite', 'live_broadcast'];
  s.day = 85; G.state.day = 85; G.state.systemArrived = true;
  K.openSlots(G, 4);
  s.abilities = ids.map(id => ({ id, level: 1 })); s.activeSynergies = [];
  G.recognizeClass('player'); // fresh class: no ten-day fallback
  const close = () => GH.godhoodCloseness(s, god, s.day);
  s.godpath.since = 1;
  const missing = JSON.stringify(G.state);
  T.ok('an old named class cannot bypass actual Relay service', !close().synergy && !close().complete);
  T.ok('reading an unheld office invents no saved work', JSON.stringify(G.state) === missing && !v.godpathDeeds);
  T.ok('known Socialite gets the fitting office objective', G.godpathDeedHint('player') === god.requires.deed?.hint && !!god.requires.deed?.hint);
  // DESIGN CHANGE ON PURPOSE (Steve 2026-12-14, growth is felt, not named):
  // the You sheet no longer displays the objective; the engine computes it.
  T.ok('the objective is computed but never shown on the You sheet', G.godpathDeedHint('player') === god.requires.deed.hint && !render().includes(god.requires.deed.hint));
  const hint = G.data.godpaths.paths.socialite.god.deed.hint;
  try {
    G.data.godpaths.paths.socialite.god.deed.hint = '<img src=x onerror=alert(1)>';
    const html = render();
    T.ok('authored objective text never reaches the You sheet', !html.includes('&lt;img') && !html.includes('<img src=x'));
  } finally { G.data.godpaths.paths.socialite.god.deed.hint = hint; }

  T.ok('prepared full Socialite kit has no deed before holding the office', close().classOk && close().coreHit && close().kit === 4 && !close().synergy && !close().complete);
  T.ok('claiming an unnetworked relay is refused and grants no deed', G.claimRelay() === null && !close().synergy);
  G.state.networkLive = true;
  T.ok('real player claim completes the office deed immediately', G.claimRelay() === 'claimed' && G.switchboard().holderId === G.villagerId && close().synergy && close().complete);
  T.ok('claim preserves the real public cost', (v.moodMods || []).some(m => m.kind === 'relay-awe' && m.amt === -4 && m.untilDay === s.day + 14));
  T.ok('fulfillment is computed without bypassing other gates (off the You sheet)', String(G.godpathDeedHint('player')).includes('Deed fulfilled. Your build and the day still matter.') && !render().includes('Deed fulfilled.'));
  T.ok('the live office deed uses the actual appointment day', G.godpathDeedStatus('player', god.id)?.day === G.switchboard().appointedDay);
  T.ok('a detached scholar without a bearer id cannot borrow the live holder deed', !GH.godhoodCloseness({ ...s, villagerId: undefined }, god, s.day).synergy);
  T.ok('office deed does not bypass the day-80 gate', !GH.godhoodCloseness(s, god, 79).complete);
  const held = s.abilities;
  s.abilities = held.filter(a => a.id !== 'crowd_favorite');
  T.ok('office deed does not bypass payoff or four-ability gates', !close().coreHit && close().kit === 3 && !close().complete);
  s.abilities = held;
  G.removeSwitchboard('test handover');
  T.ok('removing the office revokes its deed until another deed is earned', !close().synergy && !close().complete);
  const vid = G.switchboardCandidates()[0]?.id;
  if (!vid) throw new Error('fixture has no valid relay candidate');
  v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[vid] = ids.slice();
  v.npcSynergies = v.npcSynergies || {}; v.npcSynergies[vid] = [];
  G.recognizeClass(vid);
  v.npcGodpath[vid].since = 1;
  const npc = () => GH.villagerGodhoodCloseness(G, vid, god);
  T.ok('fresh villager class has the same kit but no office deed', npc().classOk && npc().coreHit && npc().kit === 4 && !npc().synergy && !npc().complete);
  const appointment = G.appointSwitchboard(vid);
  T.ok('real villager appointment completes the same office deed', appointment?.holderId === vid && npc().synergy && npc().complete);
  const showrunner = v.npcAbilities[vid];
  v.npcAbilities[vid] = ['fear_aura', 'war_cry', 'rally_aura', 'the_crowd_moves'];
  G.recognizeClass(vid);
  T.ok('the appointed Demagogue has the same noncombat office route', G.godpathClass(vid).subclass === 'demagogue' && npc().complete);
  v.npcAbilities[vid] = showrunner; G.recognizeClass(vid);
  const other = (v.roster || []).find(id => id !== vid && id !== G.villagerId);
  T.ok('a different villager cannot use the holder office deed', !!other && !GH.villagerGodhoodCloseness(G, other, god).synergy);
  T.ok('appointing a villager does not give their deed to the player', !close().synergy && !close().complete);
  const npcItems = JSON.stringify(G.getPerson(vid).items);
  G.checkVillagerGodhoodAscension(vid);
  T.ok('real villager gate awards the Voice ceremony without inventing gear', v.npcGodhood?.[vid]?.active.includes(god.id) && v.npcGodhood[vid].recognized[god.id] === s.day && JSON.stringify(G.getPerson(vid).items) === npcItems);
  G.removeSwitchboard('test handover'); G.claimRelay();
  const playerItems = JSON.stringify(s.inventory);
  G.checkPlayerGodhoodAscension();
  T.ok('real player gate awards the Voice ceremony without inventing gear', s.godhood?.active.includes(god.id) && s.godhood.recognized[god.id] === s.day && JSON.stringify(s.inventory) === playerItems);
  T.ok('actual character renderer retires the objective after earned recognition', !render().includes(hint) && !render().includes('Deed fulfilled.'));
  const status = () => G.godpathDeedStatus('player', god.id);
  T.ok('a currently held office completes the same read-only status API', status()?.complete && !v.godpathDeeds);
  s.health = 0;
  T.ok('a dead holder cannot satisfy live Relay service', !status()?.complete);
  s.health = 100;
  const actualHolder = G.state.switchboard.holderId;
  G.state.switchboard.holderId = 'missing-person';
  const orphan = JSON.stringify(G.state);
  T.ok('a stale office cannot invent a living person or deed', !G.godpathDeedStatus('missing-person', god.id)?.complete && JSON.stringify(G.state) === orphan);
  G.state.switchboard.holderId = actualHolder;
  G.removeSwitchboard('handover');
  T.ok('old recognized gods retain their earned status after leaving the office', s.godhood.active.includes(god.id) && G.godpathDeedHint('player') === null);
  G.claimRelay();
  const office = JSON.stringify(G.state.switchboard), holder = G.villagerId;
  G.save();
  T.ok('actual save/load preserves current office and canonical deed ownership', G.load(G.state.runKey) && G.villagerId === holder && JSON.stringify(G.state.switchboard) === office && status()?.complete);
  delete G.state.switchboard.appointedDay;
  T.ok('a legacy current office needs no invented historical date', status()?.complete && status().day === null);
  G.removeSwitchboard('saved handover');
  T.ok('saved history cannot replace current service after removal', !status()?.complete && !G.state.village.godpathDeeds);
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
