// test-pack-talk: the pack and one-to-one talk in the play loop's own look
// (docs/prototypes/pack-talk; Steve "Address all gaps identified"; blind study
// 1, 2026-12-23: the classic screens "felt like a different game").
//
// 1. The pack's lines cover every canonical inventory row exactly once, in
//    index order (AGENTS "Pack view maintenance": one copy per row), on the
//    real game with a fixture pack of every kind of item.
// 2. Each item's verbs are the classic pack's, behind the same gates
//    (app.js renderInvInline): food, a stack, a lump, unknown meat, a carcass
//    without a knife, a nut in its shell, a book, a weapon, armour, a keepsake,
//    a material. Controls: a bonded food item has no Eat, Give or Leave; a
//    keepsake has no Leave.
// 3. Each verb calls the same Game function with the same arguments as the
//    classic button (spied on the real Game); nothing is written to the item.
// 4. The talk card: their name opens their card and "Back to talking" returns;
//    "What was said" shows the whole talk; havenTalkState gives the full
//    transcript (the real game).
// 5. Blind study 1, VERDICTS C (app.js and playloop.js are DOM-only, read as
//    source): closeChat clears the Actions panel; Back to the day closes a
//    classic card or talk first and shows while one holds the classic view.
// 6. (the lead 2026-12-24) Wear on an accessory goes through the pack's
//    feedback and save in both packs; a food whose kcal the player does not
//    know shows "?" in both Give steppers and in the donation line
//    (Game.kcalShown), with a known food as the control.
//    Mutants: pack-wear-unsaved, classic-wear-unsaved, pack-give-kcal-leak,
//    classic-give-kcal-leak, donate-line-kcal-leak.
// 7. (the lead 2026-12-24) The Make panel reads Game.craftRead: have and need,
//    a short material named on a press that cannot be pressed, craft's odds in
//    words. Mutants: pack-craft-short-pressable, pack-craft-own-odds.
//
// Run: node scripts/godpath/test-pack-talk.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib');
const T = K.reporter('test-pack-talk');
const src = f => fs.readFileSync(path.join(K.ROOT, 'src', 'js', f), 'utf8');

function loadInto(file, S, extra) {
  const box = Object.assign({ console, document: {}, window: { S: {} }, Scattering: S }, extra || {});
  box.globalThis = box;
  vm.runInNewContext(src(file), box, { filename: file });
  return box;
}

(async () => {
  const G = await K.load({ seed: 7 });
  const S = globalThis.Scattering;
  K.newRun(G);
  const sc = G.state.scholar;
  // A fixture pack: one of each kind the classic pack treats differently.
  sc.inventory = [
    { id: 'berries', name: 'Berries', units: 3, kg: 0.1, kcalEach: 60, edible: true, foodKind: 'plant', foodState: 'ready' },   // 0 food stack
    { id: 'lump_x', name: 'Unsorted bag', units: 1, kg: 0.3, lump: true },                                                       // 1 lump
    { id: 'meat_x', name: 'Strange flesh', units: 1, kg: 0.5, kcalEach: 200, edible: false, foodKind: 'meat', foodState: 'raw' }, // 2 unknown meat
    { id: 'deer_carcass', name: 'Deer carcass', units: 1, kg: 20, kcalEach: 0, foodKind: 'meat', foodState: 'carcass' },         // 3 carcass
    { id: 'acorns', name: 'Acorns', units: 2, kg: 0.2, kcalEach: 80, edible: true, foodKind: 'nut', foodState: 'in_shell' },     // 4 nut
    { id: 'book_x', name: 'A handbook', units: 1, kg: 0.4, bookId: 'handbook' },                                                 // 5 book
    { id: 'stone_knife', name: 'Stone knife', units: 1, kg: 0.3 },                                                               // 6 weapon
    { id: 'good_boots', name: 'Good boots', units: 1, kg: 1 },                                                                   // 7 armour
    { id: 'phase_shawl', name: 'Phase Shawl', units: 1, kg: 0.2 },                                                               // 8 accessory
    { id: 'relic', name: 'Grown relic', units: 1, kg: 0.2, kcalEach: 50, edible: true, bonded: true, bond: 2 },                  // 9 bonded food
    { id: 'vine', name: 'Vine', units: 1, kg: 0.1, material: 'vine' },                                                           // 10 material
  ];
  const before = JSON.stringify(sc.inventory);
  const box = loadInto('playloop-pack.js', S);
  const P = S.PlayLoopPack;

  T.section('1. every row on exactly one line');
  T.ok('fixture: playloop-pack loads', P && typeof P.lines === 'function' && typeof P.verbs === 'function');
  const L = P.lines();
  const all = L.flatMap(l => l.items).sort((a, b) => a - b);
  T.ok('every inventory index is on one line, once', JSON.stringify(all) === JSON.stringify(sc.inventory.map((_, i) => i)), JSON.stringify(L));
  const on = id => L.find(l => l.id === id).items;
  T.ok('a lump and unknown meat are "Not known yet"', on('unknown').join() === '1,2', on('unknown').join());
  T.ok('food, a carcass and nuts are Food', [0, 3, 4].every(i => on('food').includes(i)), on('food').join());
  T.ok('a weapon, armour and an accessory are Gear', [6, 7, 8].every(i => on('gear').includes(i)), on('gear').join());
  T.ok('each line keeps index order', L.every(l => l.items.every((v, k) => !k || l.items[k - 1] < v)));

  T.section('2. the classic gates');
  const ks = i => P.verbs(i).map(v => v.k).join(',');
  T.ok('a food stack: Eat, Give to the pantry, Leave it', ks(0) === 'eat,donate,drop', ks(0));
  T.ok('a lump: the four honest tests, then Leave it', ks(1) === 'test,nibble,rush,watch,drop', ks(1));
  T.ok('unknown meat: Test cautiously, no Eat', ks(2) === 'meattest,drop', ks(2));
  const knows = G.knowsTechnique('clean'), knife = G.hasCuttingTool();
  const butcher = (G.specialistsHere ? G.specialistsHere('butcher') : [])[0];
  T.ok('a carcass: Clean with a knife, else Ask the butcher here, else the classic words (no button)', knows ? (knife ? P.verbs(3).some(v => v.k === 'clean') : P.verbs(3).some(v => v.k === 'note' && v.off)) : butcher ? P.verbs(3).some(v => v.k === 'ask' && v.vid === butcher.id) : P.verbs(3).some(v => v.k === 'note' && v.off), JSON.stringify(P.verbs(3)));
  T.ok('nuts in the shell: Eat, Shell, Give, Leave', ks(4) === 'eat,shell,donate,drop', ks(4));
  T.ok('a book: Read', P.verbs(5)[0].k === 'read', ks(5));
  T.ok('a weapon: Equip', P.verbs(6).some(v => v.k === 'equipw'), ks(6));
  T.ok('armour: Wear', P.verbs(7).some(v => v.k === 'equipa'), ks(7));
  T.ok('an accessory: Wear (the four places)', P.verbs(8).some(v => v.k === 'wearacc'), ks(8));
  T.ok('control: a bonded food item has no Eat, no Give, no Leave', !/eat|donate|drop/.test(ks(9)), ks(9));
  T.ok('a material: Stash', P.verbs(10).some(v => v.k === 'stashmat'), ks(10));

  T.section('3. the same engine calls');
  const spy = (fn, run) => { const orig = G[fn]; let got = null; G[fn] = function (...a) { got = a; return { ok: true }; }; try { run(); } finally { G[fn] = orig; } return got; };
  // Drive verbs through the module's own press path with packActionFeedback absent (fn() then fallback).
  const press = (k, idx, vid) => { const el = { dataset: { pkV: k, vid } }; P.ui.item = idx; P.ui.open = 'food'; const root = { querySelectorAll: sel => (sel === '[data-pk-v]' ? [el] : []) }; P.wire(root, { rerender() {} }); el.onclick({ preventDefault() {} }); };
  T.ok('Shell calls shellNuts(idx)', JSON.stringify(spy('shellNuts', () => press('shell', 4))) === '[4]');
  T.ok('Test cautiously calls testCautiously(idx, {}, the pack)', (a => a && a[0] === 1 && JSON.stringify(a[1]) === '{}' && a[2] === sc.inventory)(spy('testCautiously', () => press('test', 1))));
  T.ok('Rush it calls testCautiously(idx, {rush:true}, the pack)', (a => a && a[1].rush === true)(spy('testCautiously', () => press('rush', 1))));
  T.ok('Nibble calls experimentWith(idx, the pack)', (a => a && a[0] === 1 && a[1] === sc.inventory)(spy('experimentWith', () => press('nibble', 1))));
  T.ok('Watch calls watchFauna(idx, the pack)', (a => a && a[0] === 1)(spy('watchFauna', () => press('watch', 1))));
  T.ok('unknown meat calls testMonsterMeat(idx, the pack)', (a => a && a[0] === 2 && a[1] === sc.inventory)(spy('testMonsterMeat', () => press('meattest', 2))));
  T.ok('Read calls readBook(bookId)', JSON.stringify(spy('readBook', () => press('read', 5))) === '["handbook"]');
  T.ok('Equip routes a weapon to its slot', (a => a && a[0] === 6 && /melee|ranged/.test(a[1]))(spy('equip', () => press('equipw', 6))));
  T.ok('Wear routes armour to its slot (not melee)', (a => a && a[0] === 7 && !/melee|ranged/.test(a[1]))(spy('equip', () => press('equipa', 7))));
  T.ok('Stash a material calls donateMaterial(material, units)', JSON.stringify(spy('donateMaterial', () => press('stashmat', 10))) === '["vine",1]');
  T.ok('Leave it calls dropItem(idx)', JSON.stringify(spy('dropItem', () => press('drop', 0))) === '[0]');
  T.ok('Eat on a stack opens the stepper, nothing eaten yet', (() => { let ate = false; const o = G.eatOne, p2 = G.eatPortions; G.eatOne = G.eatPortions = () => { ate = true; }; press('eat', 0); G.eatOne = o; G.eatPortions = p2; return !ate && P.ui.sub === 'eat' && P.ui.pick && P.ui.pick.idx === 0; })());
  P.ui.sub = null; P.ui.pick = null;
  T.ok('nothing the screen did was written into the inventory rows', JSON.stringify(sc.inventory) === before);

  T.section('4. the talk card');
  const people = (G.havenPeople && G.havenPeople()) || [];
  const vid = (people[0] || {}).vid;
  let st = null;
  if (vid) { G.havenTalk(vid); st = G.havenTalkState(vid); }
  T.ok('fixture: a real talk opens with someone at Haven', st && st.active, JSON.stringify(st && { active: st.active }));
  T.ok('havenTalkState gives the whole talk, not only the last three', st && Array.isArray(st.said) && st.said.length >= st.last.length);
  const hv = src('playloop-haven.js');
  T.ok('the name on the talk card opens their card (talk-person)', /data-plh="talk-person">Talking with \$\{esc\(t\.name\)\} ›/.test(hv) && /on\('\[data-plh="talk-person"\]', \(\) => \{ ui\.open = 'person';/.test(hv));
  T.ok('their card, opened from a talk, says Back to talking', /talking\(p\.vid\) \? '<button type="button" class="pl-text left" data-plh="talk-back">Back to talking<\/button>'/.test(hv) && /on\('\[data-plh="talk-back"\]', \(\) => \{ ui\.open = 'talk';/.test(hv));
  T.ok('What was said shows every line said', /const said = \(t\.said \|\| t\.last\)\.map/.test(hv) && /\$\{ui\.hist \? said :/.test(hv));
  if (vid) G.havenTalkEnd(vid);

  T.section('5. blind study 1, VERDICTS C');
  const app = src('app.js'), pl = src('playloop.js');
  const close = app.slice(app.indexOf('function closeChat(sayGoodbye) {'), app.indexOf('function closeChat(sayGoodbye) {') + 600);
  T.ok('C2: closeChat clears the Actions panel', /chatView = null;[\s\S]*fieldPanel = null;[\s\S]*refresh\(\);/.test(close), close.slice(0, 200));
  T.ok('C1: Back to the day closes an open classic card or talk first', /leaveClassicPanels\(\) \{ if \(chatView\) closeChat\(true\); inlineView = null; fieldPanel = null; \}/.test(app) && /if \(u\.leaveClassicPanels\) u\.leaveClassicPanels\(\);[^\n]*ui\.classic = false;/.test(pl));
  T.ok('C1: the pill shows while a classic card or talk holds the classic view', /const show = this\.enabled\(\) && !fight && \(ui\.classic \|\| !!\(ctx && \(ctx\.chat \|\| ctx\.inline\)\)\);/.test(pl) && /PL\.afterClassic\(\{ chat: !!chatView, inline: !!inlineView \}\)/.test(app));
  T.ok('the ••• menu\'s Pack opens the play loop\'s pack', /if \(k === 'pack' && S\.PlayLoopPack\) \{ S\.PlayLoopPack\.open\(ui\); rerender\(\); \}/.test(pl));

  T.section('6. Wear is saved; an unknown kcal stays unknown (the lead 2026-12-24)');
  // Wear on an accessory goes through the classic pack's feedback and save,
  // as every other verb does (persistAction true), in both packs.
  const sc6 = G.state.scholar;
  sc6.inventory = [{ id: 'phase_shawl', name: 'Phase Shawl', units: 1, kg: 0.2 }];
  sc6.equipped = {};
  S.ui = S.ui || {};
  const hadF = S.ui.packActionFeedback; let persisted = null;
  S.ui.packActionFeedback = (fn, fb, persist) => { persisted = persist; fn(); return fb; };
  press('wearacc', 0);
  S.ui.packActionFeedback = hadF;
  T.ok('Wear on an accessory goes through the pack\'s feedback and save, and it is worn', persisted === true && ['acc1', 'acc2', 'acc3', 'acc4'].some(k => sc6.equipped[k] && sc6.equipped[k].itemId === 'phase_shawl'), JSON.stringify({ persisted, eq: Object.keys(sc6.equipped) }));
  T.ok('the classic pack\'s Wear goes through rewire (its feedback and save) too', /querySelectorAll\('\[data-wear-acc\]'\)\.forEach\(b => b\.onclick = rewire\(\(\) => Game\.equipAccessory\(\+b\.dataset\.wearAcc\), 'Worn\.'\)\);/.test(src('app.js')));
  // A food whose kcal the player does not know: "?" in the row, the stepper and the donation line.
  const plant = (G.data.plants || []).find(x => x && x.id && !String(x.id).startsWith('meat_') && !G.canShow('plant', x.id, 'kcal'));
  const known = (G.data.plants || []).find(x => x && x.id && !String(x.id).startsWith('meat_') && G.canShow('plant', x.id, 'kcal'));
  T.ok('fixture: a plant whose kcal is not known yet', !!plant);
  sc6.inventory = [{ id: plant.id, plantId: plant.id, name: 'Odd tubers', units: 4, kg: 0.1, kcalEach: 137, edible: true, foodKind: 'plant', foodState: 'ready' }];
  G.state.village.pantry = G.state.village.pantry || [];
  T.ok('kcalShown: unknown plant no, unknown meat no, a plain food yes', G.kcalShown(sc6.inventory[0]) === false && G.kcalShown({ foodKind: 'meat', edible: false }) === false && G.kcalShown({ id: 'berries', kcalEach: 60 }) === true);
  P.ui.open = 'food'; P.ui.item = 0; P.ui.sub = 'donate'; P.ui.n = 2; P.ui.pick = { idx: 0, item: sc6.inventory[0], sig: JSON.stringify(sc6.inventory[0]) };
  const html6 = P.screen({}, {});
  T.ok('the Give stepper says "? kcal to the village" for it, never the number', /\? kcal to the village/.test(html6) && !/274 kcal to the village/.test(html6), (html6.match(/[^>]{0,40}kcal to the village[^<]{0,20}/) || [''])[0]);
  P.ui.sub = null; P.ui.pick = null; P.ui.item = null;
  T.ok('the classic Give preview reads kcalShown too', /\$\{Game\.kcalShown\(view\.donation\.item\)\?n\*choice\.kcalEach:'\?'\} kcal to the village\./.test(src('app.js')));
  const said6 = []; const sayO = G.say; G.say = m => said6.push(String(m));
  G.donateToPantry(0, 1);
  G.say = sayO;
  T.ok('the donation line says "+? kcal", never the number', said6.some(m => /\(\+\? kcal\)/.test(m)) && !said6.some(m => /\+137 kcal/.test(m)), JSON.stringify(said6));
  {
    void known;
    sc6.inventory = [{ id: 'berries', name: 'Berries', units: 2, kg: 0.1, kcalEach: 91, edible: true, foodKind: 'plant', foodState: 'ready' }];
    const said7 = []; G.say = m => said7.push(String(m)); G.donateToPantry(0, 1); G.say = sayO;
    T.ok('control: a food whose kcal is known says its number', said7.some(m => /\(\+91 kcal\)/.test(m)), JSON.stringify(said7));
  }

  T.section('7. Make asks the game: have and need, a short material names itself and cannot be pressed (the lead 2026-12-24)');
  // Blind study 1, F ("Make (100%)", then "Need 1 vine") came back in the play
  // loop's Make panel, which reckoned its own odds. It reads Game.craftRead now.
  const rec7 = (G.data.recipes || []).find(x => x.id === 'arrow') || (G.data.recipes || []).find(x => x.materials && Object.keys(x.materials).length >= 2);
  G.state.codex.recipes = G.state.codex.recipes || {};
  G.state.codex.recipes[rec7.id] = Object.assign({}, G.state.codex.recipes[rec7.id], { level: 3 });
  const mats7 = Object.entries(rec7.materials), last7 = mats7[mats7.length - 1];
  const fill7 = short => { sc6.inventory = mats7.map(([m, n], i) => ({ material: m, name: m, units: short && i === mats7.length - 1 ? n - 1 : n, kg: 0.1, spoilDay: 9999 })).filter(it => it.units > 0); };
  const craftBtn = html => { const m = html.match(new RegExp(`<button[^>]*data-pk-craft="${rec7.id}"[^>]*>[\\s\\S]*?</button>`)); return m ? m[0] : ''; };
  P.ui.open = 'make'; P.ui.item = null; P.ui.sub = null;
  fill7(true);
  let b7 = craftBtn(P.screen({}, {}));
  T.ok('one short: the press names it and cannot be pressed', / disabled[ >]/.test(b7.split('>')[0] + '>') && b7.indexOf(`${rec7.name}: need 1 ${last7[0]}`) >= 0, b7);
  T.ok('one short: have and need for each material, the short one marked', b7.indexOf(`${last7[1] - 1}/${last7[1]} ${last7[0]} (short)`) >= 0, b7);
  fill7(false);
  b7 = craftBtn(P.screen({}, {}));
  const rd7 = G.craftRead(rec7.id);
  T.ok('control: everything in the pack, it can be pressed, with craft\'s own odds in words', !/ disabled[ >]/.test(b7.split('>')[0] + '>') && b7.indexOf(`Make ${rec7.name} · ${rd7.odds}`) >= 0, b7);
  T.ok('no percentage on the Make panel', !/%/.test(b7), b7);
  const crO = G.craftRead;
  G.craftRead = function (id) { const r = crO.call(this, id); return r && Object.assign({}, r, { odds: 'long odds' }); };
  b7 = craftBtn(P.screen({}, {}));
  G.craftRead = crO;
  T.ok('the odds are Game.craftRead\'s, not the screen\'s own', b7.indexOf(`Make ${rec7.name} · long odds`) >= 0, b7);
  P.ui.open = null;
  T.section('8. the header counts in words: "1 item", not "1 items"');
  const head8 = html => (html.match(/<div class="pf-head">[\s\S]*?<\/div>/) || [''])[0];
  // The harness slims status() for speed; the header reads the real one.
  const st8 = G.status; G.status = G._fullStatus || st8;
  const sc8 = G.state.scholar;
  sc8.inventory = [{ id: 'berries', name: 'Berries', units: 1, kg: 0.1, kcalEach: 60, edible: true, foodKind: 'plant', foodState: 'ready' }];
  const h81 = head8(P.screen({}, {}));
  T.ok('one thing in the pack: "1 item"', />1 item(?!s)/.test(h81), h81);
  sc8.inventory[0].units = 3;
  const h83 = head8(P.screen({}, {}));
  T.ok('control: three: "3 items"', />3 items/.test(h83), h83);
  G.status = st8;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
