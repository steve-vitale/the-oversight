'use strict';
// "READY THE SLING" WITH NO STONES (w11 2026-12-22, w6's finding). The field
// card offered "Ready the sling" as a press with no stones in the pack. A
// sling throws stones (items.json weapon.ammo "stone"); the fight already
// says so on its own weapon rows (fightChoices.js swap: "No stone for it.",
// game.js weaponChoices ready). The field card now shows the row the same
// way: not pressable, saying "No stone for it."; fieldDo refuses it. With
// stones it is offered as before. No new card, press, resource or upkeep.
// Proven on the live runtime, each claim beside a control:
//  1. no stones: the row says "No stone for it." and is not pressable, and
//     pressing it anyway changes nothing in hand;
//  2. control: with stones the same row is offered and puts it in hand;
//     the card draws it disabled, after the rows that can be pressed, and a
//     sling worn behind a blade ("Hunt with the sling") reads the same;
//  3. a bow with no arrows reads the same way ("No arrow for it.").
const K = require('./lib'), T = K.reporter('sling-no-stones');
const path = require('path'), fs = require('fs'), vm = require('vm');
// playloop-field.js is DOM-only and returns at once in node. Its view()
// builds HTML strings and touches no DOM, so load it here behind a
// momentary document/window stub (removed at once: combat must stay
// synchronous) to see the row the player is shown.
function loadFieldView() {
  const S = globalThis.Scattering;
  if (S.fieldView) return S.fieldView;
  const had = { d: 'document' in globalThis, w: 'window' in globalThis };
  if (!had.d) globalThis.document = {};
  if (!had.w) globalThis.window = {};
  try { vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'js', 'playloop-field.js'), 'utf8'), { filename: 'playloop-field.js' }); }
  catch (e) { T.ok('playloop-field.js loads: ' + e.message, false); }
  finally { if (!had.d) delete globalThis.document; if (!had.w) delete globalThis.window; }
  return S.fieldView || null;
}

(async () => {
  const G = await K.load({ seed: 20261222 });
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
  const meet = () => {
    s.mx = 4; s.my = 4; s.kcal = 2400; s.health = 100; s.hydration = 100; s.tools = []; s.equipped = {};
    const cfg = G.encPreyCfg(deer);
    s.animal = { id: deer, mx: 8, my: 4, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true, lastPX: 4, lastPY: 4, apprDist: 4 };
  };
  const def = id => (G.data.items || []).find(i => i.id === id);
  const item = d => ({ itemId: d.id, name: d.name, units: 1, kg: 0.5, kcalEach: 0, spoilDay: 9999 });
  const stones = n => ({ material: 'stone', name: 'Stone', units: n, kg: 0.3, kcalEach: 0, spoilDay: 9999 });
  const row = re => (G.fieldChoices() || []).find(c => /^ready:/.test(c.id) && re.test(c.label)) || null;
  const sling = def('sling'), bow = def('crude_bow') || def('bow');
  T.ok('the sling throws stones (items.json)', sling && sling.weapon.ammo === 'stone');

  T.section('1. no stones');
  meet(); s.inventory = [item(sling)];
  const r0 = row(/sling/);
  T.ok('the row is shown, says "No stone for it.", and is not pressable', !!r0 && r0.ok === false && r0.promise === 'No stone for it.', JSON.stringify(r0));
  const d0 = r0 ? G.fieldDo(r0.id) : null;
  T.ok('pressed anyway, nothing changes in hand', !!d0 && d0.ok === false && !((s.equipped || {}).ranged) && G.encWeaponMethod() === 'hands', JSON.stringify(d0));
  const fv = loadFieldView();
  const drawn = fv ? fv('hunt').hunt : [];
  const rowHtml = drawn.find(h => /Ready the sling/.test(h)) || '';
  T.ok('the field card draws it disabled and dim, after the presses', !!fv && / disabled>/.test(rowHtml) && / dim"/.test(rowHtml) && drawn.indexOf(rowHtml) === drawn.length - 1, JSON.stringify(drawn));
  // A worn sling behind a blade, no stones: "Hunt with the sling" reads the same.
  meet(); s.inventory = []; s.equipped = { melee: item(def('machete')), ranged: item(sling) };
  const hw = (G.fieldChoices() || []).find(c => c.id === 'unready:melee');
  T.ok('worn behind a blade, no stones: "Hunt with the sling" says "No stone for it." and is not pressable', !!hw && (hw.ok === false && hw.promise === 'No stone for it.'), JSON.stringify(hw));
  const hd = hw ? G.fieldDo('unready:melee') : null;
  T.ok('pressed anyway, the blade stays in hand', !!hd && (hd && hd.ok === false && (s.equipped.melee || {}).itemId === 'machete'), JSON.stringify(hd));

  T.section('2. control: with stones');
  meet(); s.inventory = [item(sling), stones(5)];
  const r1 = row(/sling/);
  T.ok('offered as a press, reaching what the sling reaches', !!r1 && r1.ok !== false && /^Reaches 4/.test(r1.promise), JSON.stringify(r1));
  const d1 = r1 ? G.fieldDo(r1.id) : null;
  T.ok('and it puts the sling in hand', !!d1 && d1.ok && G.equippedWeapon().itemId === 'sling', JSON.stringify(d1));
  meet(); s.inventory = [stones(5)]; s.equipped = { melee: item(def('machete')), ranged: item(sling) };
  const hw1 = (G.fieldChoices() || []).find(c => c.id === 'unready:melee');
  T.ok('control: worn behind a blade with stones, "Hunt with the sling" is a press', !!hw1 && hw1.ok !== false && /^Reaches/.test(hw1.promise), JSON.stringify(hw1));

  T.section('3. a bow with no arrows');
  meet(); s.inventory = [item(bow)];
  const r2 = row(/bow/);
  T.ok('no arrows: "No arrow for it.", not pressable', !!r2 && r2.ok === false && r2.promise === 'No arrow for it.', JSON.stringify(r2));
  s.inventory = []; s.equipped = {}; s.animal = null;

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
