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

// meet(Game, mid, {i, known, hp, kit}) -> monster fighter or null.
// kit: {weapon:'spear'|..., bow:true} gives the bearer gear before the fight.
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
  if (o.kit) giveKit(Game, o.kit);
  const taken = new Set();
  const [px, py] = openCell(Game, 2, 4, taken);
  taken.add(px + ',' + py);
  const [mx, my] = openCell(Game, px + gap, py, taken);
  const opts = { px, py, mx, my };
  if (o.hp) opts.hp = o.hp;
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

module.exports = { meet, wildTile, giveKit, KINDS };
