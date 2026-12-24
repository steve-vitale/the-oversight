// node extract.js <root> <outFile> <save>: what the classic Pack and one-to-one talk can show for a real save, read in the browser
// through the game's own functions (pure reads, plus one real conversation opened and answered through startConvo/convoTurn).
'use strict';
const path = require('path'), fs = require('fs');
process.argv[2] = process.argv[2] || '.';
const T = require('../../evening-fire/tools/today.js');
const OUTF = path.resolve(process.argv[3]), SAVE = path.resolve(process.argv[4]);
const { chromium } = require(process.env.PLAYWRIGHT);
(async () => {
  const srv = await T.serve(); const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM });
  const H = await T.driver(browser, 'http://127.0.0.1:' + srv.address().port + '/', 844, path.dirname(OUTF), 'extract');
  await T.loadSave(H, SAVE); await T.toEvening(H); await T.carryOn(H);
  const data = await H.page.evaluate(() => {
    const G = Scattering.Game, s = G.state.scholar, safe = (f, d) => { try { const r = f(); return r === undefined ? d : r; } catch (e) { return d; } };
    const strip = t => String(t == null ? '' : t).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const inv = (s.inventory || []).map((i, idx) => {
      const def = safe(() => G.itemDef ? G.itemDef(i.id) : null, null) || {};
      const kcalEach = i.kcalEach || i.kcal || def.kcal || 0;
      return { idx, id: i.id, name: safe(() => G.itemDisplayName(i), i.name || i.id), units: i.units || 1, kg: +(((i.kg || i.weight || def.weight || 0) * (i.units || 1))).toFixed(2),
        kcalEach, known: !(i.edible === false) && !(i.plantId && !safe(() => G.canShow('plant', i.plantId, 'kcal'), true)), marker: strip(safe(() => G.foodMarker(i), '')),
        keepsake: !!safe(() => G.isKeepsake(i), false), bonded: !!i.bonded, bond: i.bond || 0, spoiled: !!safe(() => G.isSpoiled(i), false),
        usable: !!safe(() => G.isUsable(i), false), weapon: !!safe(() => G.isWeapon(i), false), armor: !!safe(() => G.isArmor(i), false), medicine: !!safe(() => G.isMedicine(i), false),
        lump: !!i.lump, meat: !!i.meat, carcass: !!i.carcass, raw: !!i.rawKcal, effect: strip(safe(() => G.keepsakeEffectText(i), '')), prep: strip(i.prep || ''), plant: !!i.plantId };
    });
    const worn = safe(() => { const e = s.equipment || s.equipped || {}; return Object.keys(e).filter(k => e[k]).map(k => ({ slot: k, name: safe(() => G.itemDisplayName(e[k]), (e[k] && e[k].name) || String(e[k])) })); }, []);
    const tools = (s.tools || []).map(t => ({ name: t.name || t.id, uses: t.uses }));
    const craft = safe(() => (G.craftRecipes ? G.craftRecipes() : []).slice(0, 8).map(r => ({ id: r.id, name: r.name, level: r.level })), []);
    const water = safe(() => ({ clean: (s.water || []).filter(w => !w.risky).reduce((a, w) => a + (w.l || w.liters || 1), 0), risky: (s.water || []).filter(w => w.risky).reduce((a, w) => a + (w.l || w.liters || 1), 0) }), null);
    const st = G.status();
    // One real conversation with a resident, opened and answered through the engine.
    const people = safe(() => G.havenPeople(), []);
    let talk = null;
    const p = people[0];
    if (p) {
      safe(() => G.havenPersonDo(p.vid, 'talk'));
      const t1 = safe(() => G.havenTalkState(p.vid), null);
      const first = t1 && t1.choices && t1.choices[0];
      if (first) safe(() => G.havenTalkReply(p.vid, first.id));
      const t2 = safe(() => G.havenTalkState(p.vid), null);
      const conv = (G.state.village.conv || {})[p.vid] || {};
      talk = { vid: p.vid, name: p.name, tone: p.tone, acts: p.acts.map(a => ({ id: a.id, label: a.label, sub: a.sub, ok: a.ok, why: a.why })), before: t1 && { line: t1.line, choices: t1.choices.map(c => c.label) }, after: t2 && { line: t2.line, choices: (t2.choices || []).map(c => c.label), last: t2.last }, transcript: (conv.transcript || []).slice(-8).map(e => ({ who: e.who || e.speaker, text: strip(e.text || e.line) })) };
    }
    return { day: s.day, kg: st.carryKg || st.weight, kgCap: (G.carryCapacity ? Math.round(G.carryCapacity() * 10) / 10 : null), invCount: st.invCount, water, inv, worn, tools, craft, talk };
  });
  fs.writeFileSync(OUTF, JSON.stringify(data, null, 1));
  console.log('extracted', data.inv.length, 'items', data.worn.length, 'worn', data.talk ? 'talk ok' : 'no talk', 'errors', H.errors.length);
  await H.close(); await browser.close(); srv.close();
})();
