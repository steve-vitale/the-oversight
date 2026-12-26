#!/usr/bin/env node
// test-garden-keeper-offer.js (w8 2026-12-25, the lead's decision): a
// resident whose hands make plants grow asks for the beds; the keeper
// answers by who they are, aloud. A keeper the player named is never asked.
// A keeper who can sow is not asked. Each keeper is asked once by each
// person, so it never goes back and forth. Every scene runs the real day's
// gardenKeeperTurn. Usage: node scripts/test-garden-keeper-offer.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, K = G.data.gardening.volunteer.keepsBeds;
  ok('who keeps the beds is data (volunteer.keepsBeds)', K && (K.temperaments || []).length && (K.sharing || []).length, JSON.stringify(K));
  const home = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead).slice(0, 3);
  for (const id of home) { G.npcSetNode(id, 4, 4); (v.health = v.health || {})[id] = 100; G.npcNeeds(id).hunger = 10; }
  const [keeper, holder, third] = home;
  // Everyone else is away from Haven for these scenes.
  for (const id of (v.roster || [])) if (id !== G.villagerId && !home.includes(id)) G.npcSetNode(id, 0, 0);
  v.npcAbilities = {};
  v.npcAbilities[holder] = ['green_thumb'];
  const person = id => G.getPerson(id);
  person(keeper).formerOccupation = 'bus driver'; person(holder).formerOccupation = 'accountant'; person(third).formerOccupation = 'schoolteacher';
  const kind = (id, temperament, sharing) => { person(id).personality = Object.assign({}, person(id).personality, { temperament, sharing }); };
  kind(keeper, 'steady', 'fair'); kind(holder, 'warm', 'generous'); kind(third, 'steady', 'fair');
  v.gardenHarvests = {}; v.taskLeads = {}; v.assignments = {};
  const pl = G.gardenPlots(); pl.length = 0; pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
  const say = []; const say0 = G.say; G.say = function (t) { say.push(String(t)); return say0.apply(this, arguments); };
  const turn = async () => { const n = say.length; v.gardenKeeperDay = -1; await quietLog(() => G.gardenKeeperTurn()); return say.slice(n).filter(t => /asks .* for the garden/.test(t)); };
  const next = () => { s.day = (s.day || 0) + 1; };
  // The dawn screen reads nightWord, not the log: the line must be kept there
  // for the next dawn (w8 2026-12-26: the play loop never showed it).
  const dawn = (re, who) => { const n = G.state.nightWord; return !!n && n.day === (s.day || 0) + 1 && (n.items || []).some(i => i.kind === 'garden' && re.test(i.text) && (!who || i.text.includes(who))); };
  const reset = (k, named) => { v.gardenKeeper = k; v.gardenKeeperNamed = !!named; v.gardenKeeperDeclined = false; v.gardenOffers = {}; v.gardenOfferDay = -1; };

  // 1. A keeper who took the beds up themselves and cannot sow; a warm,
  // fair-sharing keeper hands them over, aloud.
  reset(keeper, false);
  let lines = await turn();
  ok('the resident whose hands make plants grow asks the keeper for the beds, aloud', lines.length === 1 && lines[0].includes(G.displayName(holder)) && lines[0].includes(G.displayName(keeper)), JSON.stringify(lines));
  ok('a steady, fair keeper hands them over', v.gardenKeeper === holder && /hands them over/.test(lines[0] || ''), JSON.stringify({ keeper: v.gardenKeeper, lines }));
  ok('the handover is kept for the next dawn screen, in the same words', dawn(/hands them over/, G.displayName(holder)), JSON.stringify(G.state.nightWord));
  const knB = G.displayName(keeper), kmB = /^(A|An|The) /.test(knB) ? knB.charAt(0).toLowerCase() + knB.slice(1) : knB;
  const bare = (lines[0] || '').split(G.displayName(holder)).join('').split(knB).join('').split(kmB).join('');
  ok('the words name no rule (no "magic", no numbers)', !/magic|harvest|\d/i.test(bare), bare);
  // A description mid-sentence takes a small letter: "asks a woman, maybe 50s",
  // not "asks A woman" (w8 2026-12-26, seen on the phone).
  { const kn = G.displayName(keeper), km = /^(A|An|The) /.test(kn) ? kn.charAt(0).toLowerCase() + kn.slice(1) : kn;
    ok('the keeper named mid-sentence has no capital in the middle of the line', !/ asks (A|An|The) /.test(lines[0] || '') && (lines[0] || '').includes(' asks ' + km + ' for the garden'), JSON.stringify({ line: lines[0], kn })); }
  // It never goes back: the next days nobody asks, and the beds stay with the holder.
  next(); lines = await turn(); next(); const lines2 = await turn();
  ok('it does not flip back: the next days nobody asks and the new keeper stays', v.gardenKeeper === holder && !lines.length && !lines2.length, JSON.stringify({ keeper: v.gardenKeeper, lines, lines2 }));

  // 2. A prickly keeper keeps them, aloud, and is not asked again.
  kind(keeper, 'prickly', 'fair'); reset(keeper, false); next();
  lines = await turn();
  ok('a prickly keeper keeps the beds, and says so', v.gardenKeeper === keeper && lines.length === 1 && /keeps them/.test(lines[0]), JSON.stringify({ keeper: v.gardenKeeper, lines }));
  ok('the refusal is kept for the next dawn screen too', dawn(/keeps them/), JSON.stringify(G.state.nightWord));
  next(); lines = await turn();
  ok('and the same person does not ask again the next day', v.gardenKeeper === keeper && !lines.length, JSON.stringify(lines));
  // A hoarding keeper keeps them too (the way they share).
  kind(keeper, 'steady', 'hoarder'); reset(keeper, false); next();
  lines = await turn();
  ok('a keeper who hoards keeps the beds', v.gardenKeeper === keeper && /keeps them/.test(lines[0] || ''), JSON.stringify(lines));

  // 3. A keeper the player named is never asked.
  kind(keeper, 'steady', 'fair'); reset(null, false); next();
  const h = G.gardenHome(); G.map.px = h.x; G.map.py = h.y; s.insideHaven = false;
  await quietLog(() => G.setGardenKeeper(keeper));
  ok('the player names a keeper', v.gardenKeeper === keeper && v.gardenKeeperNamed === true, JSON.stringify({ k: v.gardenKeeper, named: v.gardenKeeperNamed }));
  v.gardenOffers = {}; v.gardenOfferDay = -1;
  lines = await turn(); next(); const lines3 = await turn();
  ok('a keeper the player named is never asked, day after day', v.gardenKeeper === keeper && !lines.length && !lines3.length, JSON.stringify({ lines, lines3 }));

  // 4. A keeper who can sow is not asked.
  person(keeper).formerOccupation = 'farmer'; reset(keeper, false); next();
  lines = await turn();
  ok('a keeper who can sow the beds is not asked for them', v.gardenKeeper === keeper && !lines.length, JSON.stringify(lines));

  G.say = say0;
  console.log(`test-garden-keeper-offer: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
