'use strict';
// UNSAFE FOOD DATA (w11 2026-12-26, the lead's call; agent decision, not
// Steve's words). Anything the data marks safe:false has to be something a
// person can do something about: a fire can make it safe (Game.fireMadeSafe:
// it carries rawKcal or needsCooking), or the pack shows a warning on it
// (Game.foodMarker). Pearl millet and Sorghum were safe:false with neither,
// so no fire ever made them safe, the village's cooked meals dosed everyone
// who ate them, and their pack row said nothing. This walks every JSON file
// in src/data, and has a failing control: the same check must catch a rice
// row with its cooking fields taken off.
const fs = require('fs'), path = require('path');
const K = require('./lib'), T = K.reporter('unsafe food data');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const dir = path.join(__dirname, '..', '..', 'src', 'data');
  const rows = [];
  const walk = (o, where) => {
    if (Array.isArray(o)) o.forEach((v, i) => walk(v, where + '[' + i + ']'));
    else if (o && typeof o === 'object') {
      if (o.safe === false) rows.push({ o, where });
      for (const [k, v] of Object.entries(o)) walk(v, where + '.' + k);
    }
  };
  for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.json'))) walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f);
  const fault = (o) => {
    let fire = false, marker = '';
    try { fire = !!G.fireMadeSafe(o, true); } catch (e) { return 'fireMadeSafe threw: ' + e.message; }
    try { marker = String(G.foodMarker(o) || '').trim(); } catch (e) { return 'foodMarker threw: ' + e.message; }
    return fire || marker ? null : 'no fire makes it safe and its pack row shows no warning';
  };

  T.section('1. the failing control');
  const rice = rows.find(r => /rice/i.test(r.o.name || '') && r.o.needsCooking);
  T.ok('(the data holds a rice row that needs cooking)', !!rice);
  const bare = Object.assign({}, rice && rice.o); delete bare.needsCooking; delete bare.rawKcal; delete bare.cookedKcal;
  T.ok('a rice row with its cooking fields taken off is caught', !!fault(bare), JSON.stringify(bare));
  T.ok('and the rice row as it is passes', rice && !fault(rice.o));

  T.section('2. every safe:false row in src/data');
  T.ok('(there are such rows to read)', rows.length >= 10, String(rows.length));
  const bad = rows.map(r => ({ r, why: fault(r.o) })).filter(x => x.why);
  T.ok('each one can be made safe by a fire, or shows a warning', bad.length === 0,
    bad.map(x => `${x.r.where} (${x.r.o.name}): ${x.why}`).join('; '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
