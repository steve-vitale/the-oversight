// BREAK-IT: beam damage honesty (Steve 2026-10-08).
// ATTACKS:
//   1. apBeamHit('player', ...) must damage the ENGINE's player fighter ('p'),
//      not silently whiff on a 'player' key that doesn't exist (the
//      2026-10-08 engineKey fix — re-verify it holds).
//   2. C45 (Steve, STEVE-ANSWERS dc5f3199cb): the beam is a strong weapon,
//      the Searcaster's strike (10-16 + its bonus), and worn armor takes its
//      share by the same curve as any blow. No floor, no piece multiplier.
//   3. apBeamResistPieces honesty: alien armor (beamResist) counts; bonded
//      sentimental ARMOR (bond>=25, equipped) counts; inventory-sitting
//      sentimental gear does NOT; weapons never count.
//   4. The pre-fight readout (apBeamResistText) fires once, only for a KNOWN
//      beam-user (held from 2026-10-08 — re-verify, plus pre-reveal silence).
// Seeded; deterministic assertions where the engine is deterministic.
const H = require('./break-alien-harness.js');
const { Game, RNG } = H;

let pass = 0, fail = 0;
const failures = [];
function assert(cond, msg) {
  if (cond) { pass++; }
  else { fail++; failures.push(msg); console.log('  FAIL: ' + msg); }
}
function section(t) { console.log('\n=== ' + t + ' ==='); }

const SEED = parseInt(process.env.SEED || '20261008', 10);

function eligibleGame(seed) {
  RNG.reset(seed);
  const s = H.fresh(45);
  Game.state.systemArrived = true;
  Game.state.systemIntegration = 2;
  Game.isSafeTile = () => false;
  Game.state.waveKills = { 1: 10 };
  s.day = 45; s.hp = 100; s.maxHp = 100; s.health = 100;
  return s;
}
function endFight() {
  try { if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled'); } catch (e) {}
  try { delete Game.state.alienEncounter; } catch (e) {}
}
function startFight(pid) {
  endFight(); H.clearLog();
  const ok = Game.apStartEncounter(pid);
  return ok && Game.tbfight && !Game.tbfight.over ? Game.tbfight : null;
}

async function main() {
  await H.boot();

  section('beam hits the engine player fighter (no silent whiff)');
  {
    eligibleGame(SEED);
    // Oversized HP pool: beam damage can exceed 100, and the engine clamps
    // at 0 — compare against an unclamped pool instead.
    Game.state.scholar.maxHp = 1000;
    Game.state.scholar.health = 1000;
    Game.apState().known['vex_marlowe'] = 'test';
    const f = startFight('vex_marlowe');
    assert(!!f, 'setup: vex fight live');
    const p = f.fighters.find(x => x.key === 'p');
    // The prepared oversized body must exist on the actual fighter too.
    p.maxHp = 1000; p.hp = 1000; Game.state.scholar.health = 1000;
    const hpBefore = p.hp;
    // Nothing worn: the whole strike lands, 10-16 plus the Searcaster's bonus.
    const bonus = ((Game.data.items || []).find(i => i.id === 'searcaster') || {}).weapon.bonus;
    let dealt = 0;
    try { dealt = Game.apBeamHit('player', 0, 'test beam', { damageType: 'alien_beam' }); } catch (e) { console.log('  threw ' + e.message); }
    assert(p.hp < hpBefore, 'player fighter hp dropped (' + hpBefore + ' -> ' + p.hp + ')');
    assert(dealt === hpBefore - p.hp || (p.hp === 0 && dealt >= hpBefore),
      'reported damage matches hp delta (' + dealt + ', overkill clamps at 0)');
    assert(dealt >= 10 + bonus && dealt <= 16 + bonus, 'nothing worn: the Searcaster strike lands whole, dealt ' + dealt + ' (want ' + (10 + bonus) + '-' + (16 + bonus) + ')');
    assert(!/might as well be paper|doesn.t care about your armor/.test(H.sayText()), 'no armor-is-paper line: armor is not thrown out (C45)');
    endFight();
  }

  section('armor takes its share of the beam, as of any blow (C45)');
  {
    eligibleGame(SEED + 1);
    Game.apState().known['vex_marlowe'] = 'test';
    const s = Game.state.scholar;
    // Equip ONE alien helm (beamResist) in the head slot.
    s.equipped = { head: { itemId: 'alien_helm', id: 'alien_helm' } };
    const pieces = Game.apBeamResistPieces();
    assert(pieces.length === 1 && pieces[0].source === 'alien', '1 alien piece counted (source alien)');
    const f = startFight('vex_marlowe');
    const p = f.fighters.find(x => x.key === 'p');
    const hpBefore = p.hp;
    const dealt = Game.apBeamHit('player', 0, 'test beam', { damageType: 'alien_beam' });
    // strike = 10-16 + bonus; armor takes min(strike-1, round(strike*r)), r = armorReduction(armorBonus())
    const bonus1 = ((Game.data.items || []).find(i => i.id === 'searcaster') || {}).weapon.bonus;
    const r1 = Game.armorReduction(Game.armorBonus(), 0);
    const can = []; for (let k = 10 + bonus1; k <= 16 + bonus1; k++) can.push(k - Math.min(k - 1, Math.round(k * r1)));
    console.log('  dealt with 1 piece: ' + dealt + ' (hp ' + hpBefore + ' -> ' + p.hp + ')');
    assert(r1 > 0 && can.includes(dealt) && dealt < 10 + bonus1,
      '1 alien piece: armor takes its share, got ' + dealt + ' (can be ' + can.join(',') + ')');
    endFight();
  }

  section('pieces honesty: bonded sentimental armor counts, inventory does not');
  {
    eligibleGame(SEED + 2);
    const s = Game.state.scholar;
    const items = Game.data.items || [];
    const sentArmor = items.find(it => it.class === 'sentimental' && it.armor);
    console.log('  sentimental armor in data: ' + (sentArmor && sentArmor.id));
    if (sentArmor) {
      // Equipped + bonded -> counts.
      s.equipped = { torso: { itemId: sentArmor.id, id: sentArmor.id, bond: 30 } };
      let n = Game.apBeamResistPieces().length;
      assert(n === 1, 'bonded (30) sentimental armor equipped counts');
      // Bond too low -> does not count.
      s.equipped = { torso: { itemId: sentArmor.id, id: sentArmor.id, bond: 10 } };
      n = Game.apBeamResistPieces().length;
      assert(n === 0, 'bond 10 (< 25) sentimental armor does NOT count');
      // Sitting in inventory -> does not count.
      s.equipped = {};
      s.inventory = [{ itemId: sentArmor.id, id: sentArmor.id, bond: 99 }];
      n = Game.apBeamResistPieces().length;
      assert(n === 0, 'bonded sentimental armor in INVENTORY does not count (must be equipped)');
    } else {
      console.log('  (no sentimental armor in items.json — skipping bonded checks)');
    }
    // Weapon never counts even if "bonded".
    const weapon = items.find(it => it.class === 'sentimental' && it.weapon);
    if (weapon) {
      const s2 = Game.state.scholar;
      s2.equipped = { torso: { itemId: weapon.id, id: weapon.id, bond: 99 } };
      const n = Game.apBeamResistPieces().length;
      assert(n === 0, 'sentimental WEAPON never counts as beam resistance');
      s2.equipped = {};
    }
  }

  section('pre-fight readout: once, known beam-users only');
  {
    eligibleGame(SEED + 3);
    const s = Game.state.scholar;
    // Unknown persona: no readout (would name the alien truth).
    delete Game.apState().known['dr_fenwick'];
    H.clearLog();
    Game.apStartEncounter('dr_fenwick');
    let said = H.sayText();
    assert(!/Their beam hits/.test(said), 'pre-reveal: no beam readout for unknown persona');
    endFight();
    // Known beam-user: readout fires once.
    Game.apState().known['dr_fenwick'] = 'test';
    H.clearLog();
    Game.apStartEncounter('dr_fenwick');
    said = H.sayText();
    assert(/Their beam hits/.test(said), 'known beam-user: readout fires');
    endFight();
    H.clearLog();
    Game.apStartEncounter('dr_fenwick');
    said = H.sayText();
    assert(!/Their beam hits/.test(said), 'readout fires only once per player');
    endFight();
    // Old Tam has no beam: no readout even when known.
    Game.apState().known['old_tam'] = 'test';
    s._beamReadoutSeen = false;
    H.clearLog();
    Game.apStartEncounter('old_tam');
    said = H.sayText();
    assert(!/Their beam hits/.test(said), 'old Tam (no beam): no readout');
    endFight();
  }

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('HARNESS FAIL', e); process.exit(2); });
