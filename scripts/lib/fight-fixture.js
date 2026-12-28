// scripts/lib/fight-fixture.js — one monster met alone in the wild, for the
// fight-choice tests (test-fight-choices.js, fight-parity.js). Built on the
// shared kit (scripts/godpath/lib.js): a fresh bearer, carried to a wild tile
// of the map (rotating through the kinds of ground the map has, so cover and
// water vary), the monster met on free squares at a distance that holds the
// fight (a monster that does not chase holds it only within its reach).
'use strict';
const K = require('../godpath/lib');

const KINDS = ['forest_floor', 'grove', 'thicket', 'creek', 'meadow', 'wetland', 'ruin', 'trail_edge'];

function wildTile(Game, i) {
  const v = Game.state.village || {};
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const tiles = Game.map.tiles;
  const want = KINDS[i % KINDS.length];
  const cands = [];
  for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) {
    const t = tiles[y][x];
    if (!t || t.type === 'haven' || Math.abs(x - hx) + Math.abs(y - hy) < 2) continue;
    cands.push({ x, y, t: t.type, d: Math.abs(x - hx) + Math.abs(y - hy) });
  }
  const pick = cands.filter(c => c.t === want).sort((a, b) => a.d - b.d)[0] || cands.sort((a, b) => a.d - b.d)[0];
  return pick;
}
function openCell(Game, x, y, taken) {
  const d = Game.genDetail(Game.map.px, Game.map.py);
  const ok = (cx, cy) => cx >= 0 && cy >= 0 && cx <= 8 && cy <= 8 && !Game.cellProps(d[cy] && d[cy][cx]).blocks && !taken.has(cx + ',' + cy);
  if (ok(x, y)) return [x, y];
  for (let r = 1; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    if (ok(x + dx, y + dy)) return [x + dx, y + dy];
  }
  return [x, y];
}

// meet(Game, mid, {i, known, hp, kit, party, late}) -> monster fighter or null.
// kit: {weapon:'spear'|..., bow:true} gives the bearer gear before the fight.
// party: n people of Haven stand with you (on your ground, within reach of
//   the fight, so they join it as the engine joins a party).
// late: a bearer later in the run (LATE below: four ability slots, four
//   combat abilities, alien steel, a bow and hide armour).
function meet(Game, mid, o) {
  o = o || {};
  const md = Game.data.monsters.find(x => x.id === mid) || {};
  // A drifter can slip out of its own reach on the first turn: meet it closer.
  const gaps = md.follows === false ? [2, 1] : [4, 2];
  for (const gap of gaps) {
    const mf = meetAt(Game, mid, o, gap);
    if (mf) return mf;
  }
  return null;
}
function meetAt(Game, mid, o, gap) {
  K.newRun(Game);
  const s = Game.state.scholar;
  const t = wildTile(Game, o.i || 0);
  if (t) { Game.map.px = t.x; Game.map.py = t.y; }
  Game.state.codex = Game.state.codex || {};
  Game.state.codex.monsters = Game.state.codex.monsters || {};
  if (o.known) { const me = Game.ensureMonsterEntry(mid); me.stage = 'slain'; }
  else delete Game.state.codex.monsters[mid];
  if (o.late) lateBearer(Game);
  else if (o.kit) giveKit(Game, o.kit);
  const taken = new Set();
  const [px, py] = openCell(Game, 2, 4, taken);
  taken.add(px + ',' + py);
  const [mx, my] = openCell(Game, px + gap, py, taken);
  const opts = { px, py, mx, my };
  if (o.hp) opts.hp = o.hp;
  if (o.party) { s.mx = px; s.my = py; partyHere(Game, o.party, px, py, taken); opts.party = true; }
  let mf = K.fight(Game, mid, opts);
  if (!Game.tbfight || Game.tbfight.over) return null;
  return mf;
}

// The same gear for every bot on every seed: a spear in hand, a bow and
// arrows worn, a few rations. (Item ids from items.json.)
function giveKit(Game, kit) {
  const s = Game.state.scholar;
  const items = Game.data.items || [];
  const add = (id, units) => {
    const d = items.find(x => x.id === id);
    if (!d) return null;
    const it = { itemId: id, name: d.name, units: units || 1, kg: d.kg || d.weight || 0.5 };
    if (d.material) it.material = d.material;
    s.inventory.push(it);
    return s.inventory.length - 1;
  };
  if (kit.weapon) {
    const idx = add(kit.weapon, 1);
    if (idx != null) { try { Game.equip(idx, 'melee'); } catch (e) { console.warn('[fixture] equip', e.message); } }
  }
  if (kit.bow) {
    const idx = add(kit.bow, 1);
    if (idx != null) { try { Game.equip(s.inventory.findIndex(x => x.itemId === kit.bow), 'ranged'); } catch (e) { console.warn('[fixture] bow', e.message); } }
    if (kit.arrows) add(kit.arrows, kit.arrowN || 6);
  }
}

// party: n of Haven's people on this ground, a step or two behind you.
function partyHere(Game, n, px, py, taken) {
  const v = Game.state.village;
  const me = Game.villagerId;
  const roster = (v.roster || []).filter(id => id !== me && !(((v.health || {})[id] != null) && !(v.health[id] > 0)));
  const go = roster.slice(0, n);
  v.positions = v.positions || {};
  for (const id of roster) if (!go.includes(id)) delete v.positions[id];
  const spots = [[-1, -1], [-1, 1], [-2, 0], [0, -2], [0, 2], [-2, -2]];
  go.forEach((id, k) => {
    Game.npcSetNode(id, Game.map.px, Game.map.py);
    const [dx, dy] = spots[k % spots.length];
    const [x, y] = openCell(Game, Math.max(0, px + dx), Math.max(0, py + dy), taken);
    taken.add(x + ',' + y);
    v.positions[id] = { mx: x, my: y };
  });
  // The rest stay home (not on this ground, so the fight does not take them).
  for (const id of roster) if (!go.includes(id)) Game.npcSetNode(id, v.px ?? 4, v.py ?? 4);
  return go;
}

// A bearer later in the run: the slots and abilities a capable player has
// by waves 3-5 (an opener, a mend, a cry, a brace), alien steel in hand, a
// bow with arrows, hide armour worn.
const LATE = { weapon: 'shard_spear', bow: 'bow', arrows: 'arrow', arrowN: 10, armor: 'hide_armor', abilities: ['haymaker', 'mending_hands', 'war_cry', 'unbreakable'], slots: 4 };
function lateBearer(Game) {
  giveKit(Game, LATE);
  K.openSlots(Game, LATE.slots);
  const s = Game.state.scholar;
  s.abilities = [];
  for (const id of LATE.abilities) K.giveAbility(Game, id, { force: true });
  const items = Game.data.items || [];
  const d = items.find(x => x.id === LATE.armor);
  if (d) {
    s.inventory.push({ itemId: d.id, name: d.name, units: 1, kg: d.kg || 1 });
    const idx = s.inventory.length - 1;
    let slot = 'armor';
    try { const S = globalThis.Scattering; if (S.equipment) slot = S.equipment.slotForItem(d) || 'armor'; } catch (e) { console.warn('[fixture] armor slot', e.message); }
    try { Game.equip(idx, slot); } catch (e) { console.warn('[fixture] armor', e.message); }
  }
  s.kcal = Math.max(s.kcal || 0, 2000);
}

// meetTitan(Game, mid, {i, allies, alone, party, known, late, kit}) -> monster
// fighter or null. A titan or a campaign piece, met the way the game opens
// it: with a muster of `allies` named blades from a prepared allied fire
// (titans.js titanInjectAllies brings them), the campaign standing at that
// piece (finale-campaign.js, network-campaign.js), or alone. ALONE is
// Steve's 2026-12-16 call ("Yes, alone is allowed"): the region is bled out
// (no neighbour has an adult left), so roads.js titanAlone() is true and the
// game's own gates open (titans.js titanMusterReady, finale-campaign.js
// floors); nobody marches.
const FINALE = { finale_crew: 'crew', finale_opening: 'opening', finale: 'heart' };
function meetTitan(Game, mid, o) {
  o = o || {};
  K.newRun(Game);
  const s = Game.state.scholar;
  const t = wildTile(Game, o.i || 0);
  if (t) { Game.map.px = t.x; Game.map.py = t.y; }
  Game.state.codex.monsters = Game.state.codex.monsters || {};
  if (o.known) { const me = Game.ensureMonsterEntry(mid); me.stage = 'slain'; }
  else delete Game.state.codex.monsters[mid];
  if (o.late !== false) lateBearer(Game); else if (o.kit) giveKit(Game, o.kit);
  const ts = Game.state.titans = Game.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
  ts.musters = ts.musters || {}; ts.campaigns = ts.campaigns || {};
  const net = (Game.titanDef('the_network').campaign || {}).nodes || [];
  const netNode = net.findIndex(n => n.monster === mid);
  const tid = FINALE[mid] ? 'finale' : (netNode >= 0 ? 'the_network' : mid);
  if (!o.alone) {
    const n = o.allies || (Game.titanDef(tid) || {}).minAllies || 10;
    const town = { id: 'fixture_fire_' + tid, name: 'An allied fire', x: 0, y: 0, roster: Array.from({ length: n }, (_, k) => ({ id: 'blade_' + k, name: 'Blade ' + (k + 1), age: 30 + (k % 20), alive: true, health: 100 })) };
    Game.state.otherVillages = (Game.state.otherVillages || []).filter(v => v.id !== town.id).concat([town]);
    ts.musters[tid] = { allies: town.roster.map(r => ({ vid: r.id, villageId: town.id, name: r.name, hp: 100, outfitted: [], gearValue: 0 })), haven: [], day: s.day || 0, outfitted: {} };
  } else ts.musters[tid] = null;
  // The campaign standing at this piece.
  if (FINALE[mid]) {
    const c = ts.campaigns.finale = { started: mid !== 'finale_crew', crew: mid !== 'finale_crew', opening: mid === 'finale', startNeed: o.allies || 20 };
    if (o.alone && mid === 'finale') { c.started = false; c.crew = false; c.opening = false; }
  }
  if (netNode >= 0) ts.campaigns.network = { summoned: true, started: netNode > 0, idx: netNode, cleared: net.slice(0, netNode).map(n => n.id), lost: false, done: false, tiles: {} };
  if (o.alone) {
    for (const v of (Game.state.otherVillages || [])) { for (const r of (v.roster || [])) if (r) r.alive = false; v.population = 0; }
    if (!Game.titanAlone()) throw new Error('fight-fixture: the region is not bled out (titanAlone false)');
  }
  // party: n of your own people come with you, and nobody else does.
  if (o.party) { s.mx = 2; s.my = 4; partyHere(Game, o.party, 2, 4, new Set(['2,4'])); }
  const mf = K.fight(Game, mid, { px: 2, py: 4, mx: 6, my: 4, hp: o.hp, party: !!o.party });
  if (!Game.tbfight || Game.tbfight.over) return null;
  return mf;
}

// meetRaid: a Haven raid met as the game meets it (havenGrowth.js
// havenRaidTick). A known den claims the ground beside Haven with mid at its
// head and o.brood of its own kind bound to it (K.raidDen, Steve 2026-12-17:
// raids come from a known den, never a roll); its raid is due, the bearer is
// at Haven, and the raid night runs. When nobody at Haven met the head at the
// door the head comes for the bearer (pendingEncounter); when the defenders
// held it, the scene sets the pending as havenRaidTick does for a lingering
// raider (path 'set', labelled). The fight is the raid's own startCombat.
function meetRaid(Game, mid, o) {
  o = o || {};
  K.newRun(Game);
  const v = Game.state.village;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  Game.map.px = hx; Game.map.py = hy;
  Game.state.codex.monsters = Game.state.codex.monsters || {};
  if (o.known) { const me = Game.ensureMonsterEntry(mid); me.stage = 'slain'; }
  else delete Game.state.codex.monsters[mid];
  if (o.late) lateBearer(Game); else if (o.kit) giveKit(Game, o.kit);
  const md = Game.data.monsters.find(x => x.id === mid);
  K.raidDen(Game, { mdef: md, broodDef: md, brood: o.brood != null ? o.brood : 1, stage: 2, launch: true, key: 'parity_' + mid });
  v.lastRaidDay = -999;
  Game.pendingEncounter = false; Game.pendingMonsterId = null;
  let path = 'tick';
  try { Game.havenRaidTick(); } catch (e) { console.warn('[fixture] raid tick', e.message); }
  if (Game.over) return null;
  if (!Game.pendingEncounter) { path = 'set'; Game.pendingEncounter = true; Game.pendingMonsterId = mid; Game.raidPendingMonsterId = mid; }
  Game.map.px = hx; Game.map.py = hy;
  Game.startCombat(Game.pendingMonsterId);
  if (!Game.tbfight || Game.tbfight.over) return null;
  const pf = Game.tbFighter && Game.tbFighter('p');
  if (pf && o.hp) { pf.hp = o.hp; pf.maxHp = o.hp; }
  return { path, mid: Game.pendingMonsterId || mid };
}

// meetBand: a band from another village raids Haven with you at home and you
// answer with a fight: the raid card staged by the game's own
// villageAgency.js _vaStageRaidDefense, answered 'fight'
// (answerRaidDefense -> raidFight.js startRaidFight). A village whose roster
// is not yet drawn sends its champion alone; the scene adds its leader and
// speaker by their faces (labelled) up to o.band.
function meetBand(Game, o) {
  o = o || {};
  K.newRun(Game);
  const v = Game.state.village;
  Game.map.px = v.px != null ? v.px : 4; Game.map.py = v.py != null ? v.py : 4;
  if (o.late) lateBearer(Game); else if (o.kit) giveKit(Game, o.kit);
  const towns = Game.state.otherVillages || [];
  const town = towns[(o.i || 0) % Math.max(1, towns.length)];
  if (!town) return null;
  Game.state.pendingRaidDefense = null;
  Game._vaStageRaidDefense(town);
  const pr = Game.state.pendingRaidDefense;
  if (!pr) return null;
  const faces = Game.ensureFaces(town) || {};
  const extra = [faces.leader, faces.speaker].filter(x => x && x.name && x.name !== pr.champion).map(x => x.name.split(' ')[0]);
  while (pr.raiders.length < (o.band || 3) - 1 && extra.length) pr.raiders.push(extra.shift());
  const r = Game.answerRaidDefense('fight');
  if (r !== 'board' || !Game.tbfight || Game.tbfight.over) return null;
  const pf = Game.tbFighter && Game.tbFighter('p');
  if (pf && o.hp) { pf.hp = o.hp; pf.maxHp = o.hp; }
  return { path: 'band', town: town.id, band: 1 + pr.raiders.length };
}

module.exports = { meet, meetTitan, meetRaid, meetBand, wildTile, giveKit, lateBearer, partyHere, LATE, KINDS };
