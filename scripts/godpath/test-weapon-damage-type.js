'use strict';
// A weapon's authored damageType must reach the strike's resistance lookup.
// tbPlayerStrike used to read w.weapon.damageType, a field equippedWeapon()
// never returned, so Searcaster's energy type resolved as physical and
// energy resistances never applied.
const K = require('./lib'), T = K.reporter('weapon-damage-type');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7), narration: true });
  const energyGun = G.data.items.find(i => i.weapon && i.weapon.damageType === 'energy');
  const resistant = G.data.monsters.find(m => ((m.resistances || {}).energy || 0) > 0);
  T.ok('data has an energy weapon and an energy-resistant monster', !!energyGun && !!resistant);
  if (!energyGun || !resistant) return T.done();

  // strikes(n): fresh run, energy weapon in hand, n real strikes on the
  // resistant monster; returns every say() line.
  function strikes(n) {
    const lines = K.captureSays(G);
    try {
      for (let i = 0; i < n; i++) {
        G.over = false; G.won = false; G.tbfight = null;
        K.newRun(G);
        const s = G.state.scholar;
        s.health = 100;
        s.equipped = { ranged: { itemId: energyGun.id, name: energyGun.name, units: 1 } };
        s.inventory = energyGun.weapon.ammo ? [{ itemId: energyGun.weapon.ammo, material: energyGun.weapon.ammo, units: 20 }] : [];
        const mf = K.fight(G, resistant.id, { px: 2, py: 4, mx: 5, my: 4 });
        if (!mf) throw Error('No monster fighter for ' + resistant.id);
        mf.hp = mf.maxHp = 100000;
        G.tbPlayerStrike(mf.key);
      }
    } finally { lines.restore(); }
    return lines;
  }
  const resists = l => l.includes('resists energy');
  const N = 12;

  T.ok('equippedWeapon reports the authored type', (() => {
    K.newRun(G);
    G.state.scholar.equipped = { ranged: { itemId: energyGun.id, units: 1 } };
    return G.equippedWeapon().damageType === 'energy';
  })());
  T.ok('unarmed and untyped weapons default to physical', (() => {
    K.newRun(G);
    G.state.scholar.equipped = {};
    return G.equippedWeapon().damageType === undefined || G.equippedWeapon().damageType === 'physical';
  })());

  const live = strikes(N);
  T.ok('a real energy strike meets the monster\'s energy resistance', live.some(resists), live.slice(-6).join(' | '));

  // Failing control: remove the hook (drop damageType from the weapon view)
  // and the same strikes must stop reporting energy resistance.
  const orig = G.equippedWeapon;
  G.equippedWeapon = function () { const w = orig.apply(this, arguments); delete w.damageType; return w; };
  let control;
  try { control = strikes(N); } finally { G.equippedWeapon = orig; }
  T.ok('control: without the reported type no strike is treated as energy', !control.some(resists));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
