// test-god-keeps-kit.js: A GOD KEEPS ITS KIT (broken-build search #4,
// 2026-12-17). Steve: "Why would the sim drop the godhood path? They should
// pretty much be end game, and not looking to renounce their godhood." The
// build brain (villager-build.js buildDecide) swapped out the weakest-scoring
// held ability for a strong offer, and its score did not know the holder was
// a god, so a god traded its kit away a piece at a time.
// Claims:
//   1. the cases are real: for a holder who is NOT a god, a strong off-path
//      offer with full slots swaps out a piece of that god's kit
//   2. a villager god in the same spot keeps the whole kit (buildDecide and
//      the real level-up sheet, villagerResolveLevelUps)
//   3. a player god keeps it too: buildDecide, and the player bot's sheet
//      (capable.js chooseOffers), with and without a draft priority
//   4. offers from the god's own path score exactly as before
//   5. the game rule is unchanged: a player god who lets a kit piece go by
//      hand may, the godhood stays, and it is logged (god_kit_shed)
// Usage: node scripts/godpath/test-god-keeps-kit.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('A god keeps its kit');
const { chooseOffers } = require('../policies/capable');

(async () => {
  const seed = Number(process.argv[2]) || 9401;
  const G = await K.load({ seed });
  K.newRun(G);
  G.state.systemArrived = true;
  K.openSlots(G, 6);
  const S = globalThis.Scattering || {};
  const s = G.state.scholar, v = G.state.village;
  const vid = v.roster.find(x => x !== G.villagerId);
  const magic = id => { const a = G.abilityDef(id); return !!a && a.lane === 'magic'; };
  const gods = S.Godhood.godhoods();
  const setPlayer = (held, god) => {
    s.abilities = held.map(id => ({ id, name: id, level: 1, xp: 0 }));
    s.activeSynergies = [];
    s.godhood = { recognized: god ? { [god]: 1 } : {}, active: god ? [god] : [] };
  };
  const setVillager = (held, god) => {
    v.npcAbilities[vid] = held.slice();
    v.npcSynergies = v.npcSynergies || {}; v.npcSynergies[vid] = [];
    v.npcGodhood = v.npcGodhood || {};
    v.npcGodhood[vid] = { recognized: god ? { [god]: 1 } : {}, active: god ? [god] : [] };
  };
  // Every (god, four of its kit + two of another path's, an offer from the
  // other path) where a holder who is not a god swaps out a kit piece.
  const cases = who => {
    const out = [];
    for (const gh of gods) {
      const kit = (gh.requires.abilityPool || []).filter(magic).slice(0, 4);
      if (kit.length < 4) continue;
      for (const og of gods) {
        if (og === gh) continue;
        const op = (og.requires.abilityPool || []).filter(id => magic(id) && !kit.includes(id));
        if (op.length < 4) continue;
        const held = kit.concat(op.slice(0, 2));
        for (const o of op.slice(2)) {
          if (who === 'player') setPlayer(held, null); else setVillager(held, null);
          const d = G.buildDecide(who, [o]);
          if (d.replace && kit.includes(d.replace)) out.push({ god: gh.id, kit, held, o, rep: d.replace });
        }
      }
    }
    return out;
  };

  // 1-2. Villagers.
  const vc = cases(vid);
  T.ok('a villager who is not a god swaps a kit piece for a strong off-path offer (the case is real)', vc.length >= 3, String(vc.length));
  let vKept = 0, vBad = [];
  for (const c of vc) {
    setVillager(c.held, c.god);
    const kit = G.buildGodKit(vid);
    const d = G.buildDecide(vid, [c.o]);
    if (!kit.has(c.rep) || (d.replace && kit.has(d.replace))) vBad.push([c.god, c.o, d.replace]); else vKept++;
  }
  T.ok('a villager god keeps its kit in buildDecide', vc.length && !vBad.length, JSON.stringify({ vKept, vBad: vBad.slice(0, 3) }));
  // The real sheet: the villager's level-up resolves through buildDecide.
  {
    const offers0 = G.villagerLevelUpOffers, refuse0 = G.villagerRefusesSystem;
    G.villagerRefusesSystem = () => ({ refuses: false });
    const x = G.npcXp(vid);
    // The first case where the real sheet, for a non-god, gives up a kit piece.
    let c = null, held2 = null;
    for (const k of vc) {
      G.villagerLevelUpOffers = () => [k.o];
      setVillager(k.held, null);
      x.sheets = [{ track: 'combat', level: 2, day: s.day || 1 }];
      G.villagerResolveLevelUps(vid);
      held2 = v.npcAbilities[vid] || [];
      if (k.kit.some(id => !held2.includes(id))) { c = k; break; }
    }
    T.ok('control: the real level-up sheet for a non-god swaps a kit piece out', !!c, JSON.stringify({ held2 }));
    c = c || vc[0];
    G.villagerLevelUpOffers = () => [c.o];
    setVillager(c.held, c.god);
    x.sheets = [{ track: 'combat', level: 3, day: s.day || 1 }];
    G.villagerResolveLevelUps(vid);
    const held = v.npcAbilities[vid] || [];
    T.ok('on the same sheet the villager god still holds every kit piece', c.kit.every(id => held.includes(id)), JSON.stringify({ held, kit: c.kit, offer: c.o }));
    G.villagerLevelUpOffers = offers0; G.villagerRefusesSystem = refuse0;
  }

  // 3. The player and the player bot.
  const pc = cases('player');
  T.ok('a player who is not a god swaps a kit piece for a strong off-path offer (the case is real)', pc.length >= 3, String(pc.length));
  let pBad = [];
  for (const c of pc) {
    setPlayer(c.held, c.god);
    const kit = G.buildGodKit('player');
    const d = G.buildDecide('player', [c.o]);
    if (!kit.has(c.rep) || (d.replace && kit.has(d.replace))) pBad.push([c.god, c.o, d.replace]);
  }
  T.ok('a player god keeps its kit in buildDecide', pc.length && !pBad.length, JSON.stringify(pBad.slice(0, 3)));
  const heldNow = () => (s.abilities || []).map(e => (e && (e.evolvedFrom || e.id)) || e);
  const botSheet = (c, god, ctx) => {
    setPlayer(c.held, god);
    s.abilityChoices = [{ id: c.o, name: c.o, src: 'level_up:combat', description: '' }];
    chooseOffers(G, ctx);
    s.abilityChoices = null;
    return heldNow();
  };
  {
    // The first case where the bot's sheet, for a non-god, gives up a kit piece.
    const found = pc.find(k => { const b = botSheet(k, null, {}); return k.kit.some(id => !b.includes(id)); });
    T.ok('control: the player bot\'s sheet for a non-god swaps a kit piece out', !!found);
    const c = found || pc[0];
    const a = botSheet(c, c.god, {});
    T.ok('the player bot (capable sheet) keeps a god\'s kit', c.kit.every(id => a.includes(id)), JSON.stringify({ a, kit: c.kit }));
    const p = botSheet(c, c.god, { capOfferPriority: [c.o] });
    T.ok('a draft priority (build-seeking bot) does not make a god give up its kit', c.kit.every(id => p.includes(id)), JSON.stringify({ p, kit: c.kit }));
    const q = botSheet(c, null, { capOfferPriority: [c.o] });
    T.ok('control: with a draft priority a non-god swaps a kit piece out', c.kit.some(id => !q.includes(id)), JSON.stringify({ q, kit: c.kit }));
  }

  // 4. Offers from the god's own path score as before.
  {
    const c = pc[0];
    const gh = S.Godhood.byId(c.god);
    const own = (gh.requires.abilityPool || []).filter(id => magic(id) && !c.held.includes(id));
    setPlayer(c.held, null);
    const before = own.map(id => G.buildScore('player', id, { onSheet: true }));
    setPlayer(c.held, c.god);
    const after = own.map(id => G.buildScore('player', id, { onSheet: true }));
    T.ok('the god\'s own-path offers score exactly as before', own.length > 0 && JSON.stringify(before) === JSON.stringify(after), JSON.stringify({ own, before, after }));
  }

  // 5. The rule is unchanged for a player who lets a kit piece go by hand.
  {
    const c = pc[0];
    setPlayer(c.held, c.god);
    s.abilityChoices = [{ id: c.o, name: c.o, src: 'level_up:combat', description: '' }];
    const t0 = (G.state.telemetry || []).filter(e => e.type === 'god_kit_shed').length;
    G.chooseAbility(c.o, c.rep);
    const h = heldNow();
    T.ok('a player god may still let a kit piece go by hand', !h.includes(c.rep) && h.includes(c.o), JSON.stringify(h));
    T.ok('the godhood stays (no fade, no price)', (s.godhood.active || []).includes(c.god));
    const t1 = (G.state.telemetry || []).filter(e => e.type === 'god_kit_shed');
    T.ok('the shed is logged', t1.length === t0 + 1 && t1[t1.length - 1].id === c.rep, JSON.stringify(t1.slice(-1)));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
