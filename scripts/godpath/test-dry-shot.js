'use strict';
// NO AMMO, NO SHOT (w11 2026-12-22, the follow-up to w6's "Ready the sling"
// finding). A sling with no stones or a bow with no arrows could still
// shoot on the hunt: encWeaponMethod read it as 'bow' and the field card
// offered "Loose at it" at the sling's reach. The hunt now uses what the
// person can really do (encounters.js encHuntWeapon): the hand reads melee
// before ranged, so an empty ranged weapon in hand hunts as the hands, and
// a spear in the pack is offered to ready. Where the empty weapon would
// reach, the shot is shown blocked: "No stone for it.". In a fight the
// swap to a weapon with no ammo is shown the same way and refused: an empty
// sling in hand only refuses the strike (tbPlayerStrike), so it has no use.
// Hunting does not spend ammo; that is Steve's question, not changed here.
// Proven on the live runtime, each claim beside its control:
//  1. an empty sling in hand, the deer 3 paces off: "Loose at it" is
//     shown blocked with "No stone for it.", the press and huntAnimal
//     refuse, nothing is spent, the method is hands, bow is not "ready";
//  2. control: with stones the same shot is a live "Loose at it", method bow;
//  3. the empty sling, the deer beside you: the live strike is the hands';
//  4. a spear in the pack beside the empty sling is offered to ready
//     (control: with stones it is not, the sling reaching further);
//  5. a fight: the swap to the empty sling says "No stone for it.", is
//     drawn disabled, and is refused; control: with stones it swaps.
const K = require('./lib'), T = K.reporter('dry-shot');
const path = require('path'), fs = require('fs'), vm = require('vm');

// playloop-fight.js is DOM-only and returns at once in node. Its choiceBtn
// builds an HTML string and touches no DOM, so load it here behind a
// momentary document/window stub (removed at once: combat must stay
// synchronous) to see the row the player is shown.
function loadFightRow() {
  const S = globalThis.Scattering;
  if (S.PlayLoopFight && S.PlayLoopFight.choiceBtn) return S.PlayLoopFight.choiceBtn;
  const had = { d: 'document' in globalThis, w: 'window' in globalThis };
  if (!had.d) globalThis.document = {};
  if (!had.w) globalThis.window = {};
  try { vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'js', 'playloop-fight.js'), 'utf8'), { filename: 'playloop-fight.js' }); }
  catch (e) { T.ok('playloop-fight.js loads: ' + e.message, false); }
  finally { if (!had.d) delete globalThis.document; if (!had.w) delete globalThis.window; }
  return (S.PlayLoopFight && S.PlayLoopFight.choiceBtn) || null;
}

(async () => {
  const G = await K.load({ seed: 20261223 });
  K.newRun(G);
  const s = G.state.scholar;
  let wild = null;
  for (let y = 0; y < G.map.tiles.length && !wild; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
    const t = G.tileAt(x, y);
    if (t && /^(forest|forest_floor|grove|meadow|field)$/.test(t.type) && !(G.isSafeTile && G.isSafeTile(x, y))) { wild = [x, y]; break; }
  }
  T.ok('a wild square to hunt on', !!wild);
  G.map.px = wild[0]; G.map.py = wild[1];
  const detail = G.genDetail(G.map.px, G.map.py);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) detail[y][x] = 'dirt';
  const deer = 'white_tailed_deer';
  const def = id => (G.data.items || []).find(i => i.id === id);
  const item = d => ({ itemId: d.id, name: d.name, units: 1, kg: 0.5, kcalEach: 0, spoilDay: 9999 });
  const stones = n => ({ material: 'stone', name: 'Stone', units: n, kg: 0.3, kcalEach: 0, spoilDay: 9999 });
  const sling = def('sling'), spear = def('hunting_spear');
  T.ok('the sling throws stones (items.json)', sling && sling.weapon.ammo === 'stone' && (sling.weapon.range || 1) >= 3);
  const meet = (ax, who) => {
    const id = who || deer;
    s.mx = 4; s.my = 4; s.kcal = 2400; s.health = 100; s.hydration = 100; s.tools = [];
    s.equipped = { ranged: item(sling) };
    const cfg = G.encPreyCfg(id);
    s.animal = { id, mx: ax, my: 4, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: 4, lastPY: 4, apprDist: ax - 4 };
  };
  const hunt = () => (G.fieldChoices() || []).filter(c => c.group === 'hunt');

  T.section('1. an empty sling in hand, the deer 3 paces off');
  meet(7); s.inventory = [];
  let cs = hunt();
  const dry = cs.find(c => /^strike/.test(c.id));
  T.ok('"Loose at it" is shown blocked: "No stone for it."', !!dry && dry.ok === false && dry.label === 'Loose at it' && dry.promise === 'No stone for it.', JSON.stringify(cs.map(c => [c.id, c.label, c.promise, c.ok])));
  T.ok('no live shot is offered', !cs.some(c => c.id === 'strike' && c.ok !== false));
  const k0 = s.kcal, a0 = JSON.stringify(s.animal);
  const d0 = dry ? G.fieldDo(dry.id) : null;
  T.ok('pressed anyway: refused, nothing spent, the deer untouched', !!d0 && d0.ok === false && s.kcal === k0 && JSON.stringify(s.animal) === a0, JSON.stringify(d0));
  const says = K.captureSays(G);
  const fb0 = G.feedback; const fbl = []; G.feedback = function (m) { fbl.push(String(m)); return fb0.apply(this, arguments); };
  const h0 = G.huntAnimal();
  G.feedback = fb0; says.restore();
  T.ok('huntAnimal itself does not shoot, and says why', h0 == null && s.kcal === k0 && JSON.stringify(s.animal) === a0 && fbl.concat(says).some(l => /No stone for your sling/.test(l)), JSON.stringify(fbl.concat(says)));
  T.ok('the hunt method is the hands, and a bow is not "ready"', G.encWeaponMethod() === 'hands' && G.encMethodToolReady('bow') === false);

  T.section('2. control: with stones');
  meet(7); s.inventory = [stones(5)];
  cs = hunt();
  const live = cs.find(c => /^strike/.test(c.id));
  T.ok('the same shot is a live "Loose at it"', !!live && live.id === 'strike' && live.ok !== false && live.label === 'Loose at it', JSON.stringify(live));
  T.ok('the method is bow, and the bow is ready', G.encWeaponMethod() === 'bow' && G.encMethodToolReady('bow') === true);

  T.section('3. the empty sling, the deer beside you');
  meet(5); s.inventory = [];
  cs = hunt();
  const hand = cs.find(c => /^strike/.test(c.id));
  T.ok('the live strike is the hands\' ("Grab it"), not a shot', !!hand && hand.id === 'strike' && hand.ok !== false && hand.label === 'Grab it', JSON.stringify(hand));

  T.section('4. a spear in the pack');
  // A peccary is taken by bow or spear (animals.json method); a deer is not by spear.
  const pec = 'collared_peccary';
  meet(6, pec); s.inventory = [item(spear)];
  T.ok('beside the empty sling, "Ready the hunting spear" is offered', hunt().some(c => /^ready:/.test(c.id) && /spear/.test(c.label) && c.ok !== false), JSON.stringify(hunt().map(c => c.label)));
  meet(6, pec); s.inventory = [item(spear), stones(5)];
  T.ok('control: with stones the sling reaches further, and the spear is not offered', !hunt().some(c => /^ready:/.test(c.id) && /spear/.test(c.label)));
  s.animal = null;

  T.section('5. a fight: the swap to an empty sling');
  const row = loadFightRow();
  const begin = (inv) => {
    s.equipped = { melee: item(def('stone_knife') || def('machete')) }; s.inventory = inv; s.health = 100;
    K.fight(G, 'hushwolf', { px: 2, py: 4, mx: 3, my: 4 });
    return G.fightChoices();
  };
  let v = begin([item(sling)]);
  const sw = (v.choices || []).find(c => /^free:swap:pack:/.test(c.id));
  T.ok('the row says "No stone for it." and is not pressable', !!sw && sw.ok === false && sw.promise === 'No stone for it.', JSON.stringify((v.choices || []).filter(c => c.group === 'free')));
  T.ok('it is drawn disabled and dim', !!row && !!sw && / disabled>/.test(row(sw)) && /class="[^"]*\bdim\b/.test(row(sw)), sw && row ? row(sw) : 'no renderer');
  const held0 = G.equippedWeapon().itemId;
  const r1 = sw ? G.fightChoose(sw.id) : null;
  T.ok('pressed anyway: refused, saying why; the knife stays in hand, the sling in the pack', !!r1 && r1.ok === false && r1.why === 'No stone for it.' && G.equippedWeapon().itemId === held0 && s.inventory.some(i => i.itemId === 'sling'), JSON.stringify(r1));
  T.ok('the engine refuses it too (tbSwapWeapon)', G.tbSwapWeapon(sw ? sw.id.replace(/^free:swap:/, '') : 'x') === false && G.equippedWeapon().itemId === held0);
  G.tbEnd('fled');
  v = begin([item(sling), stones(5)]);
  const sw2 = (v.choices || []).find(c => /^free:swap:pack:/.test(c.id));
  const r2 = sw2 ? G.fightChoose(sw2.id) : null;
  T.ok('control: with stones the swap is live and puts the sling in hand', !!sw2 && sw2.ok !== false && !!r2 && r2.ok && G.equippedWeapon().itemId === 'sling' && !/ disabled>/.test(row ? row(sw2) : ' disabled>'), JSON.stringify(r2));
  G.tbEnd('fled');
  s.inventory = []; s.equipped = {};
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
