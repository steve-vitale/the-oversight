'use strict';
// RAW GRAIN WORDS (w11 2026-12-26, the lead's call; agent decision, not
// Steve's words). A starting staple that needs cooking (rice, beans, flour),
// eaten raw from the pack, was never "off": it was eaten raw. When the gut
// objects, the line names that cause. Words only: the dose, the 5 health and
// the raw kcal are unchanged, and food that really is suspect keeps "was off".
// Prepared scene (labelled): a new run, the landing pantry's own staple rows
// copied into the pack the way a pantry take copies them, eaten by the
// single Eat (eatOne), the gut's load fixed each way (exposeBody).
const K = require('./lib'), T = K.reporter('raw grain words');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const s = G.state.scholar;
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const ex0 = G.exposeBody;
  const eat = (row, sick) => {
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
    const it = Object.assign({}, row, { units: 2 }); s.inventory.push(it); s.kcal = 0; s.health = 100;
    heard.length = 0; G.exposeBody = function (who, kind) { return kind === 'gut' ? sick : ex0.apply(this, arguments); };
    G.eatOne(s.inventory.indexOf(it)); G.exposeBody = ex0;
    return { said: heard.join(' / '), hp: s.health, kcal: s.kcal };
  };
  const pantry = G.state.village.pantry || [];
  const staple = pantry.find(i => i.needsCooking && i.safe === false && i.rawKcal);
  T.ok('(the landing pantry holds a staple that needs cooking)', !!staple, pantry.map(i => i.name).join(', '));
  if (!staple) { G.say = say0; return T.done(); }

  T.section('1. a staple that needs cooking, eaten raw, and the gut objects');
  let r = eat(staple, true);
  T.ok('the line names the cause: eaten raw, it needed cooking', new RegExp(`You ate the ${staple.name} raw, and it needed cooking\\. Your stomach knots\\. \\(-5 health\\)`).test(r.said), r.said);
  T.ok('and never calls it off', !/was off/.test(r.said), r.said);
  T.ok('the harm is unchanged: 5 health', r.hp === 95, String(r.hp));
  T.ok('the kcal is unchanged: the raw value', r.kcal === staple.kcalEach && staple.kcalEach === staple.rawKcal, `${r.kcal} vs ${staple.kcalEach}`);

  T.section('2. the same staple, and the gut does not object');
  r = eat(staple, false);
  T.ok('no word of harm at all', !/stomach|raw, and it needed/.test(r.said) && r.hp === 100, r.said);

  T.section('3. food that really is suspect keeps its words');
  r = eat({ name: 'Old tin', kcalEach: 120, safe: false, units: 2, unit: 'tin', kg: 0.4, spoilDay: s.day + 30 }, true);
  T.ok('suspect food with nothing to cook: "was off", as before', /The Old tin was off\. Your stomach knots\. \(-5 health\)/.test(r.said), r.said);
  G.say = say0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
