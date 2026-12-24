'use strict';
// AMMO BEFORE THE BOW (w11 2026-12-23, the bots' side of "no arrows, no
// shot"). A bow, sling or crossbow with nothing to loose strikes as the
// hands, so the capable and playloop bots now do what a sensible player
// does at home (scripts/policies/ammo-stock.js): take stones from the
// Haven stash for a sling (the stash panel's Take, 5), make arrows or bolts
// at the pack's Craft row (bringing the named materials from the stash when
// the recipe is known well enough to name them), never take back their own
// gift, and never take up an empty ranged weapon over one that strikes.
// Each claim is proved on the live runtime beside its control: the same
// press with the helper off (AMMO_STOCK=0 / PL_GEAR_BLIND=1) leaves the
// defect in place.
const K = require('./lib'), T = K.reporter('ammo-stock');
const AMMO = require('../policies/ammo-stock');
const PL = require('../policies/playloop');

function withEnv(env, fn) {
  const old = {};
  for (const k of Object.keys(env)) { old[k] = process.env[k]; if (env[k] == null) delete process.env[k]; else process.env[k] = env[k]; }
  try { return fn(); } finally { for (const k of Object.keys(old)) { if (old[k] == null) delete process.env[k]; else process.env[k] = old[k]; } }
}

(async () => {
  const G = await K.load({ seed: 20261224 });
  K.newRun(G);
  const s = G.state.scholar;
  const def = id => (G.data.items || []).find(i => i.id === id);
  const item = d => ({ itemId: d.id, name: d.name, units: 1, kg: 0.5, kcalEach: 0, spoilDay: 9999 });
  const mat = (m, n) => ({ material: m, name: m, units: n, kg: 0.1, kcalEach: 0, spoilDay: 9999 });
  const vid = s.villagerId;
  const v = G.state.village;
  // Stand in the hall: the stash is in reach.
  s.insideHaven = true;
  const hx = G.map.px, hy = G.map.py;
  T.ok('the bearer stands in the hall (stash in reach)', G.havenStoresAccess() !== 'none', G.havenStoresAccess() + ' at ' + hx + ',' + hy + ' ' + (G.playerTile() || {}).type);
  const snap = JSON.stringify(G.state);
  const reset = (inv, stash) => {
    G.state = JSON.parse(snap);
    const sc = G.state.scholar;
    sc.inventory = inv; sc.equipped = {};
    const st = G.stashState();
    st.materials = Object.assign({}, stash);
    const vv = G.state.village;
    vv.stashGives = {}; vv.stashTakes = {};
    return sc;
  };

  // 1. A sling and no stones; the stash holds 12 stones nobody of ours gave.
  {
    const sc = reset([item(def('sling'))], { stone: 12 });
    const ctx = {};
    const n = AMMO.stockAmmo(G, ctx);
    T.ok('1. sling: five stones come from the stash', G.ammoCount('stone') === 5, 'have ' + G.ammoCount('stone') + ' acts ' + n + ' ' + JSON.stringify(ctx));
    T.ok('1. the stash gave them (12 -> 7)', G.stashState().materials.stone === 7, String(G.stashState().materials.stone));
    T.ok('1. the take is counted', ctx.ammoTakes === 1 && ctx.ammoTaken_stone === 5, JSON.stringify(ctx));
    const again = AMMO.stockAmmo(G, ctx);
    T.ok('1. a full round is not topped up again', again === 0 && G.ammoCount('stone') === 5, String(again));
    reset([item(def('sling'))], { stone: 12 });
    withEnv({ AMMO_STOCK: '0' }, () => AMMO.stockAmmo(G, {}));
    T.ok('1. control: the helper off, the sling stays empty', G.ammoCount('stone') === 0, String(G.ammoCount('stone')));
    void sc;
  }

  // 2. The stones in the stash are the bearer's own gift: no take-back.
  {
    reset([item(def('sling'))], { stone: 5 });
    G.state.village.stashGives[vid] = { stone: 5 }; G.state.village.stashTakes[vid] = {};
    const trust0 = (G.state.village.trust || {})[vid];
    const ctx = {};
    AMMO.stockAmmo(G, ctx);
    T.ok('2. own gift: not taken back', G.ammoCount('stone') === 0 && ctx.ammoTakeUnfair === 1, JSON.stringify(ctx));
    T.ok('2. trust untouched', (G.state.village.trust || {})[vid] === trust0, trust0 + ' -> ' + (G.state.village.trust || {})[vid]);
    // control: what the press would have cost (the game's take-back sting)
    G.takeMaterial('stone', 5);
    T.ok('2. control: pressing Take anyway stings trust', (G.state.village.trust || {})[vid] < (trust0 === undefined ? 15 : trust0), String((G.state.village.trust || {})[vid]));
  }

  // 3. A bow; arrows known by name (level 2); the pack is empty and the
  //    stash holds sticks, stone and fiber: the materials come, arrows made.
  {
    reset([item(def('crude_bow'))], { stick: 10, stone: 10, fiber: 10 });
    G.state.codex.recipes = G.state.codex.recipes || {};
    G.state.codex.recipes.arrow = { level: 2 };
    const ctx = {};
    AMMO.stockAmmo(G, ctx);
    T.ok('3. bow: arrows made from stash materials', G.ammoCount('arrow') >= 5, 'arrows ' + G.ammoCount('arrow') + ' ' + JSON.stringify(ctx));
    T.ok('3. the craft is counted', (ctx.ammoCrafts || 0) >= 1 && (ctx.ammoMade_arrow || 0) >= 5, JSON.stringify(ctx));
    reset([item(def('crude_bow'))], { stick: 10, stone: 10, fiber: 10 });
    G.state.codex.recipes.arrow = { level: 2 };
    withEnv({ AMMO_STOCK: '0' }, () => AMMO.stockAmmo(G, {}));
    T.ok('3. control: the helper off, no arrows', G.ammoCount('arrow') === 0, String(G.ammoCount('arrow')));
    // Level 1 (seen, materials unknown): nothing is fetched from the stash.
    reset([item(def('crude_bow'))], { stick: 10, stone: 10, fiber: 10 });
    G.state.codex.recipes.arrow = { level: 1 };
    const c1 = {};
    AMMO.stockAmmo(G, c1);
    T.ok('3. level 1: the stash is not raided for an unknown recipe', G.stashState().materials.stick === 10 && !c1.ammoTakes, JSON.stringify(c1));
    // Unknown recipe: no craft, nothing taken.
    reset([item(def('crude_bow'))], { stick: 10, stone: 10, fiber: 10 });
    delete G.state.codex.recipes.arrow;
    const c0 = {};
    AMMO.stockAmmo(G, c0);
    T.ok('3. unknown recipe: no press', !c0.ammoCraftTries && !c0.ammoTakes, JSON.stringify(c0));
  }

  // 4. Away from Haven: the stash is out of reach, nothing is taken.
  {
    reset([item(def('sling'))], { stone: 12 });
    G.state.scholar.insideHaven = false;
    if (G.havenStoresAccess() === 'none') {
      const ctx = {};
      AMMO.stockAmmo(G, ctx);
      T.ok('4. away: no take', G.ammoCount('stone') === 0 && G.stashState().materials.stone === 12, JSON.stringify(ctx));
    } else T.ok('4. away: the stash reads out of reach', false, G.havenStoresAccess());
  }

  // 5. playloop: an empty bow is not taken up over a knife; one in hand gives
  //    way. Control: PL_GEAR_BLIND=1 (the old wearGear) takes the bow up.
  {
    const P = PL.field.surface(G);
    const bowFirst = () => {
      const sc = reset([item(def('crude_bow')), item(def('stone_knife'))], {});
      return sc;
    };
    const E = P.equipment();
    const pers = P.personality(), defs = P.itemDefs();
    const scoreBow = E.equipScore('crude_bow', E.slotForItem(def('crude_bow')), pers, defs);
    const scoreKnife = E.equipScore('stone_knife', E.slotForItem(def('stone_knife')), pers, defs);
    T.ok('5. setup: the game scores the bow above zero', scoreBow > 0, 'bow ' + scoreBow + ' knife ' + scoreKnife);
    let sc = bowFirst();
    withEnv({ AMMO_STOCK: null, PL_GEAR_BLIND: null, PL_NOGEAR: null }, () => PL.sense.wearGear(P, {}));
    const inHand = () => Object.values(G.state.scholar.equipped || {}).map(x => x && x.itemId).filter(Boolean);
    T.ok('5. the empty bow is not taken up', !inHand().includes('crude_bow'), JSON.stringify(inHand()));
    T.ok('5. the knife is', inHand().includes('stone_knife'), JSON.stringify(inHand()));
    sc = bowFirst();
    withEnv({ PL_GEAR_BLIND: '1', PL_NOGEAR: null }, () => PL.sense.wearGear(P, {}));
    T.ok('5. control: the old wearGear takes the empty bow up', inHand().includes('crude_bow'), JSON.stringify(inHand()));
    // With arrows in the pack the bow is worn as before.
    sc = reset([item(def('crude_bow')), Object.assign(item(def('arrow')), { units: 5 })], {});
    withEnv({ PL_GEAR_BLIND: null, PL_NOGEAR: null }, () => PL.sense.wearGear(P, {}));
    T.ok('5. a loaded bow is worn', inHand().includes('crude_bow'), JSON.stringify(inHand()));
    void sc;
  }

  // 6. playloop at home: the sling's stones come through the surface and
  //    the Stash leaves them in the pack.
  {
    const P = PL.field.surface(G);
    T.ok('6. the surface carries craft and takeMaterial', typeof P.craft === 'function' && typeof P.takeMaterial === 'function' && PL.SURFACE.includes('craft') && PL.SURFACE.includes('takeMaterial'));
    reset([item(def('sling'))], { stone: 12 });
    const calls = [];
    const P2 = Object.assign({}, P, { takeMaterial: (m, n) => { calls.push(m + ':' + n); return P.takeMaterial(m, n); } });
    AMMO.stockAmmo(G, {}, P2);
    T.ok('6. the take goes through the surface (the panel\'s Take 5)', calls.join(',') === 'stone:5' && G.ammoCount('stone') === 5, calls.join(','));
    // A full pack: the Stash keeps the stones, gives the wood.
    const sc = reset([item(def('sling')), Object.assign(mat('stone', 60), { kg: 0.3 }), Object.assign(mat('wood', 3), { kg: 2 })], {});
    const before = G.ammoCount('stone');
    const ctx = {};
    PL.staff.stashHome(P, ctx);
    T.ok('6. stashHome keeps two fights of stones (10) and gives the rest', G.ammoCount('stone') === 2 * AMMO.AMMO_WANT && before === 60 && (ctx.plStashKeptAmmo || 0) >= 1, 'stones ' + G.ammoCount('stone') + ' ' + JSON.stringify(ctx));
    T.ok('6. and stashes the wood', (G.stashState().materials.wood || 0) > 0, JSON.stringify(G.stashState().materials));
    reset([item(def('sling')), Object.assign(mat('stone', 60), { kg: 0.3 }), Object.assign(mat('wood', 3), { kg: 2 })], {});
    withEnv({ AMMO_STOCK: '0' }, () => PL.staff.stashHome(P, {}));
    T.ok('6. control: the old Stash gives every stone away', G.ammoCount('stone') === 0, String(G.ammoCount('stone')));
    void sc;
  }

  // 7. capable calls it in daily, before the base's gearUp.
  {
    const src = K.readSrc('scripts/policies/capable.js');
    const i = src.indexOf('AMMO.stockAmmo(Game, ctx)'), j = src.indexOf('withEnv(() => BASE.daily(Game, ctx))');
    T.ok('7. capable stocks ammo before the base daily', i > 0 && j > i, i + ' ' + j);
  }
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
