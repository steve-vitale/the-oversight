'use strict';
// A FIRST GIFT IS FELT AT ONCE (2026-12-23). A fresh player picked Night Eyes
// first and never saw it do anything: the board stayed nearly black. Three of
// the six first gifts multiplied a number that starts at nothing. Each gift
// must now do something real, and say or show it on day 1 or 2 in the play
// loop's own screens, with no name and no number. Every part has a control:
// the same moment without the gift.
const K = require('./lib'), T = K.reporter('first-gift');
const fs = require('fs'), path = require('path'), vm = require('vm');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 83104) });
  K.newRun(G);
  const s = G.state.scholar, ids = G.knackPool().map(k => k.id);
  const hold = id => { s.abilities = id ? [{ id, name: id, level: 1, xp: 0, latent: true }] : []; s.knackDay = s.day; G.recomputeActiveSynergies(); };
  const GIFTS = ['iron_stomach', 'night_eyes', 'bloodhound', 'beast_calm', 'green_whisper', 'the_touch'];

  T.section('every gift on the first sheet is covered');
  T.ok('the sheet draws from these six and no others (a new one needs its own day-one proof here)', ids.slice().sort().join() === GIFTS.slice().sort().join(), ids.join());

  T.section('no card multiplies a number that starts at nothing');
  const base = { 'food.poison_chance': 0.2, 'healing.amount': 5, 'hunt.find_chance': 0.5, 'animal.notice_mult': 1, 'stealth.move_silent': 0, 'forage.gift_chance': 0 };
  for (const id of GIFTS) {
    const m = G.abilityDef(id).modifiers[0];
    hold(null); const off = G.modTarget(m.target, base[m.target]);
    hold(id); const on = G.modTarget(m.target, base[m.target]);
    T.ok(`${id} moves the number its card names`, base[m.target] !== undefined && Math.abs(on - off) > 1e-6, JSON.stringify({ target: m.target, off, on }));
  }

  T.section('the first two nights say how it feels');
  const banned = /\d|level|ability|class|path|night eyes|bloodhound|beast-calm|green whisper|the touch|iron gut|iron stomach/i;
  for (const id of GIFTS) {
    hold(id); const day = s.day;
    const a = G.giftTonight(); s.day = day + 1; const b = G.giftTonight(); s.day = day + 2; const c = G.giftTonight(); s.day = day;
    T.ok(`${id}: a line on each of the first two nights, different, then it is left alone`, a && b && a.text !== b.text && c === null, JSON.stringify([a, b, c]));
    T.ok(`${id}: no name and no number in it`, a && b && !banned.test(a.text + b.text));
  }
  hold(null); T.ok('control: with no gift there is no line', G.giftTonight() === null);

  T.section('out on the land');
  // A place in reach of Haven, its neighbours set by hand.
  const px = 4, py = 6; G.map.px = px; G.map.py = py;
  const spot = { px, py };
  const lines = [], say = G.say; G.say = function (t) { lines.push(String(t)); return say.apply(this, arguments); };
  const wm = G.worldMonsters, safe = G.isSafeTile, part = G.dayPart, seen = G.mapSeen;
  G.isSafeTile = () => false;
  G.worldMonsters = () => [{ id: G.data.monsters[0].id, tx: px + 1, ty: py }];
  const setPart = n => { G.dayPart = n; };
  setPart(3); hold('night_eyes');
  const nb = G.giftSense(); G.worldMonsters = () => []; const nq = G.giftSense();
  T.ok('night_eyes: after dark they see what moves next to them, and on which side', /east/.test(nb) && nb !== nq, nb);
  T.ok('...and that nothing does, when nothing does', /Nothing moves/.test(nq), nq);
  setPart(1); T.ok('control: by day it says nothing', G.giftSense() === '');
  setPart(3); hold(null); T.ok('control: without it the dark says nothing', G.giftSense() === '');
  setPart(1); hold('bloodhound');
  const keep = G.map.tiles[py - 0][px - 2].type; G.map.tiles[py][px - 2].type = 'creek';
  const others = []; for (const row of G.map.tiles) for (const t of row) if (t !== G.map.tiles[py][px - 2] && /creek|wetland|swamp|river|pond|lake/.test(t.type)) { others.push([t, t.type]); t.type = 'meadow'; }
  G.mapSeen = () => false; const smell = G.giftSense();
  T.ok('bloodhound: they smell water they have not found yet, and where', /water/.test(smell) && /west/.test(smell), smell);
  G.mapSeen = () => true; T.ok('control: water already found is not news', G.giftSense() === '');
  G.worldMonsters = () => [{ id: G.data.monsters[0].id, tx: px, ty: py - 1 }];
  T.ok('...and a beast on the next ground', /north/.test(G.giftSense()), G.giftSense());
  G.map.tiles[py][px - 2].type = keep; for (const [t, ty] of others) t.type = ty;
  G.worldMonsters = wm; G.mapSeen = seen;

  T.section('beast_calm: animals take longer to mind you');
  const notice = id => {
    hold(id); G.map.px = px; G.map.py = py;
    s.mx = 4; s.my = 4; s.animal = { id: 'whitetail_deer', mx: 4, my: 6, aware: 0, pstate: 'graze', stamina: 5, hunger: 0 };
    s.lastStealthMove = null; G.animalTurn(); return s.animal ? s.animal.aware : null;
  };
  const plain = notice(null), calm = notice('beast_calm');
  T.ok('the same deer at the same distance notices more slowly', plain > 0 && Math.abs(calm - plain * 0.75) < 1e-6, JSON.stringify({ plain, calm }));
  s.animal = { id: 'whitetail_deer', aware: 0 }; setPart(1); G.isSafeTile = () => false; hold('beast_calm');
  T.ok('an animal on the place is seen not to mind them', /went back/.test(G.giftSense()), G.giftSense());
  s.animal.aware = 0.7; T.ok('control: one that is wary of them is not', G.giftSense() === '');
  s.animal = null;
  const src = K.readSrc('src/js/spawn-knack.js'), body = src.slice(src.indexOf('    giftSense() {'), src.indexOf('    giftTonight() {'));
  const rows = (body.match(/return ['`][^'`]+['`]/g) || []).map(x => x.slice(8, -1).replace(/\$\{[^}]*\}/g, 'northwest'));
  T.ok('every place line fits its one row on a phone', rows.length >= 6 && rows.every(x => x.length <= 60), rows.filter(x => x.length > 60).join(' | '));

  T.section('green_whisper: the wrong greens lean away');
  const bad = (G.data.plants.find(p => p.edibility === 'avoid') || {}).id, good = (G.data.plants.find(p => p.edibility === 'safe') || {}).id;
  hold('green_whisper'); T.ok('it warns of one to leave, and not of food', G.greenWarns(bad) && !G.greenWarns(good), bad);
  hold(null); T.ok('control: without it nobody is warned', !G.greenWarns(bad));

  T.section('the_touch: the hurt go to the one whose hands close wounds');
  const occ = {}; for (const id of G.campPeopleIds('haven').concat(G.campPeopleIds('here'))) { const p = G.getPerson(id); if (p) { occ[id] = p.formerOccupation; p.formerOccupation = 'clerk'; } }
  for (const id of Object.keys(G.state.village.npcAbilities || {})) G.state.village.npcAbilities[id] = [];
  G.map.px = G.state.village.px ?? 4; G.map.py = G.state.village.py ?? 4; const duty = G.medicDutyHolder; G.medicDutyHolder = () => null;
  hold(null); T.ok('control: with nobody trained, nobody does rounds', G.campHealerId('here') === null, String(G.campHealerId('here')));
  hold('the_touch'); T.ok('the bearer with the touch does', G.campHealerId('here') === G.villagerId);
  const hurt = G.campPeopleIds('here').find(id => id !== G.villagerId); (G.state.village.health = G.state.village.health || {})[hurt] = 40; s.healerRoundsDay = null;
  G.healerRounds();
  T.ok('they close more of it than plain hands (15), and it is told as their own hands', G.state.village.health[hurt] === 60 && lines.some(l => /lay your hands on/.test(l)), String(G.state.village.health[hurt]));
  G.medicDutyHolder = duty; for (const id of Object.keys(occ)) G.getPerson(id).formerOccupation = occ[id];

  T.section('iron_stomach: raw food is a smaller matter, and the choice says so');
  hold(null); const r0 = G.gutRisk(0.25); hold('iron_stomach'); const r1 = G.gutRisk(0.25);
  T.ok('the dose raw food puts on them is a quarter', r0 === 0.25 && Math.abs(r1 - 0.0625) < 1e-9, JSON.stringify({ r0, r1 }));
  const said = () => lines.filter(t => /folded you in half/.test(t)).length;
  const s0 = said(); G.gutHeld({ name: 'raw rabbit' }, r1); G.gutHeld({ name: 'raw rabbit' }, r1);
  T.ok('a meal it takes is said, once a day', said() === s0 + 1);
  s.gutHeldDay = null; hold(null); G.gutHeld({ name: 'raw rabbit' }, r0); T.ok('control: an ordinary stomach says nothing', said() === s0 + 1);

  T.section('the dark is drawn lit');
  // playloop.js draws only with a document; give it a bare one and read its scene.
  G.isSafeTile = safe; setPart(part); G.map.px = spot.px;
  const had = [globalThis.document, globalThis.window];
  try {
    globalThis.document = globalThis.document || {}; globalThis.window = globalThis.window || globalThis;
    vm.runInThisContext(fs.readFileSync(path.join(K.ROOT || path.resolve(__dirname, '..', '..'), 'src', 'js', 'playloop.js'), 'utf8'), { filename: 'playloop.js' });
    const PL = globalThis.Scattering.PlayLoop;
    const lum = svg => { const c = (svg.match(/<path d="[^"]*" fill="(#[0-9A-Fa-f]{6})"/g) || []).slice(0, 3).map(x => parseInt(x.slice(-7, -1), 16)); return c.reduce((t, n) => t + (n >> 16 & 255) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11, 0) / c.length; };
    hold(null); const dark = lum(PL.sceneSVG('meadow', 3, 4, 6, {})), day0 = PL.sceneSVG('meadow', 1, 4, 6, {});
    hold('night_eyes'); const lit = lum(PL.sceneSVG('meadow', 3, 4, 6, {})), day1 = PL.sceneSVG('meadow', 1, 4, 6, {});
    T.ok('night land is at least twice as bright for them', lit >= 2 * dark, JSON.stringify({ dark, lit }));
    T.ok('...and the day is drawn the same for everyone', day0 === day1);
  } finally { if (had[0] === undefined) delete globalThis.document; else globalThis.document = had[0]; if (had[1] === undefined) delete globalThis.window; else globalThis.window = had[1]; }
  T.done();
})();
