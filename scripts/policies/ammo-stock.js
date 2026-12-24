// ammo-stock.js — ammo before the bow, for the capable and playloop bots.
//
// The game's rule (w11 dry-shot, merged 2026-12-23): a bow, sling or
// crossbow with nothing to loose hunts and fights as the hands, and the
// fight's swap will not take one up empty. Hunting still spends no ammo;
// a fight's shot does. The bots used to carry a ranged weapon with no
// ammo for most of a run (dry-shot panel: playloop's pack held 0.01
// stones and 0.18 arrows a day on average) and plan around it.
//
// What a sensible player does at home, with only what the screens show:
// - the pack sheet lists the weapon and counts its ammo (Game.ammoCount);
// - the pack sheet's Craft row offers a recipe once it is known (codex
//   level 1+: "Try blind", the materials unknown; level 2+: the materials
//   named), so at level 2+ the player knows what to bring;
// - the Haven stash panel (Everyone at Haven: people, stores, plans) lists
//   the stash's materials and its Take button takes 5 (app.js
//   data-stash-take, takeMaterial(mat, 5));
// - the player remembers what they gave and took: taking back their own
//   gift or living off the pile is noticed (storage.js takeMaterial), so a
//   take that would do either is not pressed.
// Stones are the sling's ammo; arrows and bolts are made five at a time
// from stick, stone (and fiber, for arrows).
//
// Nothing here changes the game. AMMO_STOCK=0 is the old bot.
'use strict';

const AMMO_WANT = 5;      // a round of shots for the next fight
const STASH_TAKE = 5;     // the stash panel's Take button
const HOARD_FLOOR = -20;  // storage.js: a total net below this is noticed
const CRAFT_TRIES = 2;    // at most two makes in one sitting

function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }

// The ammo types of the weapons the person owns (worn or in the pack).
function ammoNeeds(Game) {
  const s = (Game.state && Game.state.scholar) || {};
  const items = (Game.data && Game.data.items) || [];
  const defOf = it => it && items.find(d => d.id === (it.itemId || it.id));
  const out = new Set();
  const add = it => {
    const d = defOf(it);
    if (d && d.weapon && d.weapon.ammo && (it.units == null ? 1 : it.units) > 0) out.add(d.weapon.ammo);
  };
  for (const slot of ['melee', 'ranged', 'weapon']) add((s.equipped || {})[slot]);
  for (const it of s.inventory || []) add(it);
  return [...out];
}

function packCount(Game, mat) {
  const inv = ((Game.state && Game.state.scholar) || {}).inventory || [];
  return inv.filter(i => i.material === mat).reduce((t, i) => t + (i.units || 0), 0);
}

function recipeLevel(Game, id) {
  return ((((Game.state.codex || {}).recipes || {})[id]) || {}).level || 0;
}

// The stash panel's rows: what the pile holds of a material, when the
// stash is in reach.
function stashHolds(Game, mat) {
  try {
    if (Game.havenStoresAccess && Game.havenStoresAccess() === 'none') return 0;
    const st = Game.stashState && Game.stashState();
    return (st && st.materials && st.materials[mat]) || 0;
  } catch (e) { return 0; }
}

// The person's own memory of their stash traffic (the ledger the game keeps
// of it): never take back what they gave, never sink past the hoard line.
function takeIsFair(Game, mat, n) {
  const v = (Game.state && Game.state.village) || {}, vid = Game.state.scholar && Game.state.scholar.villagerId;
  const gives = ((v.stashGives || {})[vid] || {}), takes = ((v.stashTakes || {})[vid] || {});
  const mine = typeof gives === 'object' ? (gives[mat] || 0) : 0;
  const took = typeof takes === 'object' ? (takes[mat] || 0) : 0;
  if (mine > 0 && mine - took - n <= 0) return false;
  const sum = o => (o && typeof o === 'object') ? Object.values(o).reduce((t, x) => t + (x || 0), 0) : (o || 0);
  // The tool, armory and pharmacy sections count too (storage.js _stashTotalNet).
  const total = typeof Game._stashTotalNet === 'function' ? Game._stashTotalNet(vid) : sum(gives) - sum(takes);
  return total - n >= HOARD_FLOOR;
}

function take(Game, ctx, mat, act) {
  const want = Math.min(STASH_TAKE, stashHolds(Game, mat));
  if (want <= 0) return 0;
  if (!takeIsFair(Game, mat, want)) { bump(ctx, 'ammoTakeUnfair'); return 0; }
  const before = packCount(Game, mat);
  act.takeMaterial(mat, STASH_TAKE);
  const got = packCount(Game, mat) - before;
  if (got > 0) { bump(ctx, 'ammoTakes'); bump(ctx, 'ammoTaken_' + mat, got); }
  return got;
}

// One sitting at home: bring every owned ranged weapon's ammo up to a fight's
// worth, from the stash or the bench. Returns the actions pressed. `act` is
// what the bot presses through (the playloop's surface; Game for capable).
function stockAmmo(Game, ctx, act) {
  act = act || Game;
  if (process.env.AMMO_STOCK === '0') return 0;
  if (!Game || !Game.state || Game.over || (Game.inCombat && Game.inCombat())) return 0;
  const bearer = Game.villagerId;
  let acts = 0;
  for (const ammo of ammoNeeds(Game)) {
    if (Game.over || bearer !== Game.villagerId) break;
    if (Game.ammoCount(ammo) >= AMMO_WANT) continue;
    bump(ctx, 'ammoLowSeen');
    const recipe = ((Game.data && Game.data.recipes) || []).find(r => r.id === ammo);
    const level = recipe ? recipeLevel(Game, ammo) : 0;
    if (recipe && level >= 1) {
      for (let i = 0; i < CRAFT_TRIES && Game.ammoCount(ammo) < AMMO_WANT; i++) {
        if (level >= 2) {
          // The Craft row names the materials: bring what is short from the stash.
          for (const [m, need] of Object.entries(recipe.materials || {})) {
            if (m === 'bait' || packCount(Game, m) >= need) continue;
            if (take(Game, ctx, m, act) > 0) acts++;
          }
          if (!Object.entries(recipe.materials || {}).every(([m, need]) => m === 'bait' || packCount(Game, m) >= need)) { bump(ctx, 'ammoCraftShort'); break; }
        }
        const had = Game.ammoCount(ammo);
        // "Try blind" at level 1 refuses at no cost when the pack is short.
        const made = act.craft(ammo);
        if (Game.over || bearer !== Game.villagerId) return acts;
        bump(ctx, 'ammoCraftTries');
        if (made && Game.ammoCount(ammo) > had) { acts++; bump(ctx, 'ammoCrafts'); bump(ctx, 'ammoMade_' + ammo, Game.ammoCount(ammo) - had); }
        else if (level < 2) break; // blind: once a sitting
      }
    } else if (!recipe && stashHolds(Game, ammo) > 0) {
      // A material round (the sling's stones): the stash's Take.
      if (take(Game, ctx, ammo, act) > 0) acts++;
    }
    if (Game.ammoCount(ammo) < 1) bump(ctx, 'ammoStillDry');
  }
  return acts;
}

// Whether a weapon (an item def's weapon block) can strike now, as the pack
// sheet shows it.
function loaded(Game, w) {
  if (!w || !w.ammo) return true;
  try { return Game.ammoCount(w.ammo) > 0; } catch (e) { return true; }
}

module.exports = { stockAmmo, ammoNeeds, takeIsFair, loaded, AMMO_WANT, STASH_TAKE };
