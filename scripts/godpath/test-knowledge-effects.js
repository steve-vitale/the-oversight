#!/usr/bin/env node
// Knowledge does what its text promises (2026-11-14).
//
// Runs the real game through the shared harness and checks one or more live
// effects from each wired family — unlocks, mechanical keys / targets
// (player and villager holders), techniques, and the knowledge-driven forage
// helper. Every family carries a FAILING CONTROL: the same scenario with the
// actual hook removed at runtime (hasKnowledgeUnlock, the knowledge
// modifier collectors, techniqueActive, plantsKnownBy) must lose the effect.
// Prepared scenes isolate the hook; they say nothing about how often a
// player earns the knowledge or about balance.
'use strict';
const K = require('./lib');
const T = K.reporter('knowledge-effects');

const fixed = (x, fn) => { const r = Math.random; Math.random = () => x; try { return fn(); } finally { Math.random = r; } };

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 20261114) });
  K.newRun(G);
  const S = globalThis.Scattering;
  const s = G.state.scholar;
  const v = G.state.village;
  G.state.codex.skills = {};          // start from no skills: the test owns what is known
  G.state.codex.techniques = {};
  const learn = (id, level) => { G.state.codex.skills[id] = { level: level || 1, learnedDay: 0, via: 'test' }; };
  const forget = (...ids) => { for (const id of ids) delete G.state.codex.skills[id]; };

  // --- controls: remove the real hook, run, restore ---
  const noUnlock = (fn) => { const o = G.hasKnowledgeUnlock; G.hasKnowledgeUnlock = () => false; try { return fn(); } finally { G.hasKnowledgeUnlock = o; } };
  const noMods = (fn) => {
    const o = S.modifiers.collectKnowledgeModifiers, t = G.techniqueModifiers;
    S.modifiers.collectKnowledgeModifiers = () => []; G.techniqueModifiers = () => [];
    try { return fn(); } finally { S.modifiers.collectKnowledgeModifiers = o; G.techniqueModifiers = t; }
  };
  const noTechnique = (fn) => { const o = G.techniqueActive; G.techniqueActive = () => false; try { return fn(); } finally { G.techniqueActive = o; } };

  // ================= UNLOCKS =================
  T.section('Unlocks add an option, a better outcome, or remove a penalty');
  T.ok('no knowledge: a boil takes 32 ticks', G.boilTicks() === 32);
  learn('purify_boil', 1);
  T.ok('Boiling Water L1 (boil_water): a boil takes 24 ticks', G.boilTicks() === 24);
  T.ok('control: without the unlock hook it is 32 again', noUnlock(() => G.boilTicks()) === 32);
  learn('purify_boil', 3);
  T.ok('fuel_save reads as authored at the top level (L3 = 0.6x fuel, not 0.8*0.6)', Math.abs(G.modTarget('fire.fuel', 1) - 0.6) < 1e-9, String(G.modTarget('fire.fuel', 1)));
  forget('purify_boil');

  const risky = (n, chem) => Array.from({ length: n }, () => ({ quality: 'risky', source: 'creek', chemical: !!chem }));
  const cleanCount = () => s.water.filter(b => b.quality === 'clean').length;
  G.state.weather = 'clear'; s.water = risky(3);
  T.ok('no knowledge: a day of sun purifies nothing', G.solarPurifyTick() === 0 && cleanCount() === 0);
  learn('purify_solar', 1);
  T.ok('Solar Purification L1 (solar_purify): 1L made safe on a clear day, no fire', G.solarPurifyTick() === 1 && cleanCount() === 1);
  s.water = risky(3);
  T.ok('control: without the unlock hook nothing is purified', noUnlock(() => G.solarPurifyTick()) === 0 && cleanCount() === 0);
  G.state.weather = 'rain';
  T.ok('L1 does nothing under rain', G.solarPurifyTick() === 0);
  learn('purify_solar', 3);
  T.ok('L3 still manages 1L under cloud', G.solarPurifyTick() === 1);
  G.state.weather = 'clear'; s.water = risky(4);
  T.ok('L3 does 3L on a clear day', G.solarPurifyTick() === 3 && cleanCount() === 3);
  s.water = risky(2, true);
  T.ok('chemical contamination survives the sun, as it survives boiling', G.solarPurifyTick() === 0);
  G.state.weather = 'storm'; s.water = risky(2);
  T.ok('nothing in a storm', G.solarPurifyTick() === 0);
  G.state.weather = 'clear'; s.water = []; forget('purify_solar');

  // crafting: hands that know the work
  const stock = (rid) => { const r = G.data.recipes.find(x => x.id === rid); for (const [material, units] of Object.entries(r.materials)) s.inventory.push({ material, units, name: material, kg: 0.1 }); };
  // RE-PIN (w10 2026-12-22, player craft by the cause tally, a54d0c14ba):
  // craft() no longer reads Math.random; it holds when the recipe's tally
  // plus its odds reaches 1. Starting the tally at 1 - roll is the old coin
  // exactly (holds iff odds >= roll), so every assertion below is unchanged.
  // Bisect: these 3 checks failed first at a54d0c14ba, passed at 21541b3976.
  const tryCraft = (rid, roll) => { s.inventory = []; s.tools = []; G.learnRecipe(rid, 3); stock(rid); const T0 = G.state.causeTally = G.state.causeTally || {}; (T0.craft = T0.craft || {})['p:' + rid] = 1 - roll; return fixed(roll, () => G.craft(rid)); };

  T.ok('no knowledge: a 0.90 roll fails a known stone knife (85%)', !tryCraft('stone_knife', 0.9));
  learn('tool_knap', 1);
  T.ok('Knapping L1 (knap_tool): the same roll succeeds — stone work does not fail', !!tryCraft('stone_knife', 0.9));
  T.ok('control: without the unlock hook the roll fails again', !noUnlock(() => tryCraft('stone_knife', 0.9)));
  forget('tool_knap');
  T.ok('no knowledge: a 0.90 roll fails braided cord', !tryCraft('braided_cord', 0.9));
  learn('cordage', 1);
  T.ok('Cordage L1 (make_cordage): fiber work does not fail', !!tryCraft('braided_cord', 0.9));
  forget('cordage');
  tryCraft('snare', 0.1);
  T.ok('no knowledge: a crafted snare has its recipe uses (10)', (s.tools.find(t => t.recipeId === 'snare') || {}).uses === 10);
  learn('tool_knap', 3); learn('cordage', 1);
  tryCraft('snare', 0.1);
  T.ok('Knapping L3 (craft.tool_uses +2): the snare has 12 uses', (s.tools.find(t => t.recipeId === 'snare') || {}).uses === 12);
  noMods(() => tryCraft('snare', 0.1));
  T.ok('control: without the knowledge modifiers it is 10 again', (s.tools.find(t => t.recipeId === 'snare') || {}).uses === 10);
  forget('tool_knap', 'cordage'); s.inventory = []; s.tools = [];

  // gates that used to hard-code a skill id now read the unlock key
  const baseTrack = G.trackKnown(), baseHerb = G.herbKnown(), basePres = G.knowsTechnique('preserve');
  learn('track_read', 1); learn('herbal_medicine', 1); learn('preserve_food', 1);
  T.ok('Reading Tracks L1 (track): sign reads as knowledge', G.trackKnown() === true);
  T.ok('Herbal Medicine L1 (herbal_remedy): herb lore counts for diagnosis', G.herbKnown() === true);
  T.ok('Food Preservation L1 (preserve): you know the smoke without the rough first try', G.knowsTechnique('preserve') === true);
  T.ok('control: without the unlock hook all three fall back to the baseline', noUnlock(() => G.trackKnown() === baseTrack && G.herbKnown() === baseHerb && G.knowsTechnique('preserve') === basePres));
  forget('track_read', 'herbal_medicine', 'preserve_food');

  if (G.temperature && typeof G.temperature.canReadSky === 'function') {
    G.state.skyLore = {};
    const baseSky = G.temperature.canReadSky();
    learn('weather_read', 1);
    T.ok('Reading Weather L1 (weather_sense): you can read the sky yourself', G.temperature.canReadSky() === true);
    T.ok('control: without the unlock hook the sky is as unreadable as before', noUnlock(() => G.temperature.canReadSky()) === baseSky);
    forget('weather_read');
  } else T.ok('temperature module exposes canReadSky', false);

  // forage_read: an empty sweep tells you where the food is
  {
    // wild ground next to Haven (the Haven tile itself is walls and hall)
    let wx = G.map.px + 1, wy = G.map.py;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]]) { const tt = G.tileAt(G.map.px + dx, G.map.py + dy); if (tt && tt.type !== 'ruin' && tt.type !== 'haven') { wx = G.map.px + dx; wy = G.map.py + dy; break; } }
    const t = G.tileAt(wx, wy), detail = G.genDetail(wx, wy);
    const spots = [[0, 0], [8, 8], [0, 8], [8, 0], [4, 4]];
    T.ok('no knowledge: an empty sweep gives no direction', spots.every(([x, y]) => G.forageReadHint(t, detail, x, y) === ''));
    learn('forage_sense', 1);
    let draws = 0; const r0 = Math.random; Math.random = () => { draws++; return r0(); };
    const tileBefore = JSON.stringify(t);
    const hints = spots.map(([x, y]) => G.forageReadHint(t, detail, x, y)).filter(Boolean);
    Math.random = r0;
    T.ok('the hint is a pure read (no species rolled, no RNG)', draws === 0 && tileBefore === JSON.stringify(t));
    T.ok('Reading the Land L1 (forage_read): it names the nearest food plant', hints.length > 0 && /nearest food plant is \d+ steps (north|south|east|west)/.test(hints[0]), JSON.stringify(hints));
    forget('forage_sense');
  }

  // comfort: calm
  {
    const vid = (v.roster || []).find(id => id !== G.villagerId);
    const scare = () => { const n = G.npcNeeds(vid); n.fear = 95; return n; };
    scare();
    if (G.npcMood(vid) === 'scared') {
      G.comfort(vid); const plain = G.npcNeeds(vid).fear;
      learn('calm_panic', 1); scare(); G.comfort(vid); const calm = G.npcNeeds(vid).fear;
      T.ok('Calming Panic L1 (calm): sitting with them lifts 30 fear, not 20', plain === 75 && calm === 65, `${plain} / ${calm}`);
      scare(); noUnlock(() => G.comfort(vid));
      T.ok('control: without the unlock hook comfort lifts 20 again', G.npcNeeds(vid).fear === 75);
      // L3: the whole room
      const others = (v.roster || []).filter(id => id !== G.villagerId && id !== vid).slice(0, 3);
      learn('calm_panic', 3); scare(); for (const o of others) G.npcNeeds(o).fear = 50;
      G.comfort(vid);
      T.ok('Calming Panic L3 (village.comfort_cheer 2): everyone else eases by 20', others.length > 0 && others.every(o => G.npcNeeds(o).fear === 30));
      forget('calm_panic');
    } else T.ok('prepared scared villager reads as scared', false, G.npcMood(vid));
  }

  // ================= MECHANICAL KEYS / TARGETS =================
  T.section('Mapped keys and targets have real readers (player)');
  learn('fear_manage', 3);
  T.ok('fear_resist is the L3 number (0.9), not L2+L3', Math.abs(G.modTarget('psych.fear_resist', 0) - 0.9) < 1e-9);
  s.trauma = 0; G.addTrauma(20);
  T.ok('Managing Fear L3: a 20-point mark lands as 2', s.trauma === 2, String(s.trauma));
  s.trauma = 0; noMods(() => G.addTrauma(20));
  T.ok('control: without the knowledge modifiers it lands as 20', s.trauma === 20);
  s.trauma = 0; forget('fear_manage');

  learn('wound_care', 3);
  T.ok('keys that were already live keep the old cumulative rule (heal_bonus L3 = 5 + 12)',
    S.modifiers.resolve(30, 'healing.amount', S.modifiers.collectKnowledgeModifiers(G.state.codex.skills, G.data.knowledge), {}) === 47);
  forget('wound_care'); G.state.codex.techniques = {};

  learn('night_hunting', 3); learn('nocturnal_patterns', 3);
  T.ok('night_hunt is data-driven with the old numbers (L3 = 0.35)', Math.abs(G.modTarget('hunt.night_bonus', 0) - 0.35) < 1e-9);
  T.ok('night_spot reads as authored (L3 = 0.30)', Math.abs(G.modTarget('monster.night_detect', 0) - 0.30) < 1e-9);
  forget('night_hunting', 'nocturnal_patterns');

  learn('herbal_medicine', 3);
  const caught = fixed(0.1, () => G.contractDisease('disease', { source: 'test' }));
  T.ok('Herbal Medicine L3 (health.disease_resist 0.3): a 0.10 roll shrugs the sickness off', caught === false && !G.hasStatus('scholar', 'disease'));
  T.ok('opts.force skips the resist roll', fixed(0.1, () => G.contractDisease('disease', { source: 'test', force: true })) === true && G.hasStatus('scholar', 'disease'));
  try { G.removeStatus && G.removeStatus('scholar', 'disease'); } catch (e) { console.warn('removeStatus', e); }
  if (!G.hasStatus('scholar', 'disease')) {
    T.ok('control: without the knowledge modifiers the same roll contracts it', noMods(() => fixed(0.1, () => G.contractDisease('disease', { source: 'test' }))) === true);
    try { G.removeStatus('scholar', 'disease'); } catch (e) { console.warn('removeStatus', e); }
  }
  forget('herbal_medicine');

  learn('system_theology', 3);
  s.integration = 10; G.integrate(10, 'test');
  T.ok('System Theology L3 (system.favor 0.5): +10 integration lands as +15', s.integration === 25, String(s.integration));
  s.integration = 10; noMods(() => G.integrate(10, 'test'));
  T.ok('control: without the knowledge modifiers it lands as +10', s.integration === 20);
  forget('system_theology');

  {
    const vid = (v.roster || []).find(id => id !== G.villagerId);
    const plain = G.trustTone(vid);
    learn('read_people', 1);
    // In words since 2026-12-25 (w12, coordinator): a finer read than the
    // band, never the number.
    T.ok('Reading People L1 (social.trust_read): the card shows where they actually stand, in words', /\((near|barely|firmly) [A-Z][a-z]+\)$/.test(G.trustTone(vid)) && G.trustTone(vid) !== plain && !/\d/.test(G.trustTone(vid)) && !/\d/.test(plain), `${plain} -> ${G.trustTone(vid)}`);
    T.ok('control: without the knowledge modifiers it is the band alone', noMods(() => G.trustTone(vid)) === plain);
    forget('read_people');
  }

  learn('mediate', 3); learn('morale_keep', 3); learn('ritual_meaning', 2);
  T.ok('Mediation L3 puts +0.6 on social.conflict_resolve', Math.abs(G.modTarget('social.conflict_resolve', 0) - 0.6) < 1e-9);
  T.ok('Ritual & Meaning L2 (village.grief_recover 0.5): 5 days of grief become 3', G.griefDays(5) === 3);
  T.ok('Keeping Morale L3 (village.morale 2): a 1-day cheer lasts 3', G.cheerDays(1) === 3);
  T.ok('Keeping Morale L3 (village.desertion_resist): the village holds', G.villageKnowTarget('village.desertion_resist', 0) > 0);
  T.ok('control: without the knowledge modifiers grief and cheer are the base numbers', noMods(() => G.griefDays(5) === 5 && G.cheerDays(1) === 1 && !(G.villageKnowTarget('village.desertion_resist', 0) > 0)));
  forget('mediate', 'morale_keep', 'ritual_meaning');

  // crit in the real strike roll
  {
    const strikeSays = () => {
      // K.fight empties the roster for a solo fight: put the village back after.
      const roster0 = v.roster.slice(), pos0 = JSON.stringify(v.positions || {});
      const out = strikeOnce();
      v.roster = roster0; v.positions = JSON.parse(pos0);
      return out;
    };
    const strikeOnce = () => {
      const m = K.fight(G, 'hushwolf', { px: 2, py: 4, mx: 3, my: 4, hp: 500 });
      const f = G.tbfight, p = G.tbFighter('p');
      f.turnIdx = f.order.indexOf('p'); p.acted = false;
      const says = K.captureSays(G);
      fixed(0.05, () => G.tbPlayerStrike(m.key));
      says.restore();
      try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; }
      return says.join(' | ');
    };
    const plain = strikeSays();
    learn('anatomy', 3);
    const crit = strikeSays();
    T.ok('Anatomy L3 (combat.crit 0.2): a 0.05 roll in the real strike is a critical', /Critical ×1\.5/.test(crit) && !/Critical ×1\.5/.test(plain), crit.slice(0, 160));
    const ctl = noMods(strikeSays);
    T.ok('control: without the knowledge modifiers the same roll is no critical', !/Critical ×1\.5/.test(ctl));
    forget('anatomy'); G.over = false;
  }

  // ================= VILLAGER HOLDERS =================
  T.section('Villagers who know a skill get it too (holder-aware)');
  {
    const vid = (v.roster || []).find(id => id !== G.villagerId);
    const person = G.getPerson(vid);
    const job0 = person.formerOccupation;
    const bgOf = (sid) => (G.data.knowledge.find(k => k.id === sid).backgrounds || [])[0];
    v.npcSkills = v.npcSkills || {};
    const had = v.npcSkills[vid];
    v.npcSkills[vid] = ['purify_boil', 'tactics_small', 'ritual_meaning', 'fear_manage', 'track_human'];
    person.formerOccupation = 'zz-nothing';
    T.ok('a taught villager knows the skill at L1', (G.knowledgeSkillsOf(vid).tactics_small || {}).level === 1);
    T.ok('the unlock is theirs (boil_water)', G.hasKnowledgeUnlock('boil_water', vid) === true && G.hasKnowledgeUnlock('boil_water') === false);
    T.ok('L1 tactics: party.coord +1 for that villager, nothing for the player', G.knowTarget('party.coord', 0, vid) === 1 && G.modTarget('party.coord', 0) === 0);
    person.formerOccupation = bgOf('tactics_small');
    T.ok('a villager whose old job is the skill knows it at L2 (party.damage x1.15)', (G.knowledgeSkillsOf(vid).tactics_small || {}).level === 2 && Math.abs(G.knowTarget('party.damage', 1, vid) - 1.15) < 1e-9);
    person.formerOccupation = bgOf('ritual_meaning');
    T.ok('one living villager who knows ritual carries grief for the village (4 -> 2)', G.griefDays(4) === 2);
    person.formerOccupation = bgOf('fear_manage');
    for (const rid of v.roster) if (rid !== G.villagerId) G.npcNeeds(rid).fear = 0;
    const atHaven0 = G.playerAtHaven();
    if (atHaven0) {
      G.villageEvent('monster_attack', {});
      const other = v.roster.find(id => id !== G.villagerId && id !== vid);
      T.ok('a monster attack frightens the villager who manages fear half as much', G.npcNeeds(vid).fear === 18 && (!other || G.npcNeeds(other).fear === 35), `${G.npcNeeds(vid).fear}`);
    } else T.ok('player starts at Haven for the village-event scene', false);
    person.formerOccupation = bgOf('track_human');
    T.ok('a scout who tracks people adds scout.find 0.2 to their own reveal chance', Math.abs(G.knowTarget('scout.find', 0, vid) - 0.2) < 1e-9);
    T.ok('control: without the knowledge collectors the villager gets nothing', noMods(() => G.knowTarget('scout.find', 0, vid) === 0 && G.griefDays(4) === 4));
    const snap = JSON.stringify(v.npcSkills) + JSON.stringify(v.npcSkillsSeeded || null);
    G.knowledgeSkillsOf(vid); G.knowTarget('party.damage', 1, vid); G.villageKnowTarget('village.morale', 0);
    T.ok('the holder helpers are pure reads (no seeding)', snap === JSON.stringify(v.npcSkills) + JSON.stringify(v.npcSkillsSeeded || null));
    person.formerOccupation = job0;
    if (had) v.npcSkills[vid] = had; else delete v.npcSkills[vid];
  }

  // ================= TECHNIQUES =================
  T.section('Techniques have an effect of their own, and say so');
  G.state.codex.skills = {}; G.state.codex.techniques = {};
  {
    const says = K.captureSays(G);
    G.learnSkill('wound_care', 1, 'test');
    says.restore();
    const line = says.find(l => /TECHNIQUE UNLOCKED: Precise Mend/.test(l)) || '';
    T.ok('Precise Mend unlocks (wound_care + field_medicine) and the line names the mechanic', /\+50% to all healing/.test(line), line.slice(0, 200));
    // wound_care also carries the triage / field_medicine skill-lane
    // abilities (their own healing multipliers), so isolate the technique:
    // the same resolve with only the technique collector removed.
    const noTechMods = (fn) => { const o = G.techniqueModifiers; G.techniqueModifiers = () => []; try { return fn(); } finally { G.techniqueModifiers = o; } };
    const healWith = G.modTarget('healing.amount', 100), healWithout = noTechMods(() => G.modTarget('healing.amount', 100));
    T.ok('Precise Mend: healing x1.5 through the one pipeline', G.techniqueActive('precise_mend') && Math.abs(healWith / healWithout - 1.5) < 1e-9, `${healWith} / ${healWithout}`);
    T.ok('control: with the technique collector removed the x1.5 is gone', healWithout < healWith && noTechMods(() => G.modTarget('healing.amount', 100)) === healWithout);
    const listed = G.techniqueList().find(t => t.name === 'Precise Mend') || {};
    T.ok('the Codex entry shows the mechanic text', /\+50% to all healing/.test(listed.effect || '') && listed.active === true);
    T.ok('the saved technique entry itself is unchanged in shape', !('mechanic' in G.state.codex.techniques.wound_care_field_medicine));
  }
  {
    // the other order: the skill first, the ability second
    G.state.codex.skills = {}; G.state.codex.techniques = {};
    G.learnSkill('mediate', 2, 'test');
    T.ok('skill alone: no Peaceweaver yet', !G.techniqueActive('peaceweaver'));
    K.giveAbility(G, 'diplomat', { force: true });
    G.recomputeActiveSynergies();
    T.ok('ability arriving second still unlocks Peaceweaver', G.techniqueActive('peaceweaver') === true);
    T.ok('control: with the technique hook removed the rule is off', noTechnique(() => G.techniqueActive('peaceweaver')) === false);
  }
  {
    G.state.codex.skills = {}; G.state.codex.techniques = {};
    G.learnSkill('anatomy', 2, 'test'); G.learnSkill('wound_care', 1, 'test');
    G.recomputeActiveSynergies();
    if (G.techniqueActive('surgical_grace')) {
      T.ok('Surgical Grace: a 0.10 roll doubles the heal', fixed(0.1, () => G.critHeal(20)) === 40 && fixed(0.9, () => G.critHeal(20)) === 20);
      T.ok('control: with the technique hook removed no heal is critical', noTechnique(() => fixed(0.1, () => G.critHeal(20))) === 20);
    } else T.ok('Surgical Grace unlocks from anatomy L2 + field_medicine', false);
  }
  {
    G.state.codex.skills = {}; G.state.codex.techniques = {};
    G.learnSkill('night_hunting', 2, 'test');
    K.giveAbility(G, 'night_eyes', { force: true }); G.recomputeActiveSynergies();
    T.ok('Still Hunt: +0.15 on top of night_hunt L2 (0.2)', Math.abs(G.modTarget('hunt.night_bonus', 0) - 0.35) < 1e-9, String(G.modTarget('hunt.night_bonus', 0)));
    s.abilities = (s.abilities || []).filter(a => ((a && a.id) || a) !== 'night_eyes');
    T.ok('a technique sleeps when the ability it amplifies is gone', Math.abs(G.modTarget('hunt.night_bonus', 0) - 0.2) < 1e-9 && (G.techniqueList().find(t => t.name === 'Still Hunt') || {}).active === false);
  }
  G.state.codex.skills = {}; G.state.codex.techniques = {};

  // ================= KNOWLEDGE DRIVES FORAGE CHOICES =================
  T.section('knownForageValue: a forager is worth what they know');
  {
    const vid = (v.roster || []).find(id => id !== G.villagerId);
    let spot = null;
    for (let y = 0; y < 9 && !spot; y++) for (let x = 0; x < 9 && !spot; x++) {
      const t = G.tileAt(x, y);
      if (t && t.type !== 'ruin' && t.type !== 'haven' && (t.stock || 0) > 0 && G.data.plants.some(p => (p.tileAffinity || []).indexOf(t.type) >= 0)) spot = { x, y, t };
    }
    T.ok('found stocked wild ground with plants that favor it', !!spot);
    if (spot) {
      const local = G.data.plants.filter(p => (p.tileAffinity || []).indexOf(spot.t.type) >= 0).map(p => p.id);
      const foreign = G.data.plants.filter(p => (p.tileAffinity || []).length && (p.tileAffinity || []).indexOf(spot.t.type) < 0).map(p => p.id);
      const saved = { f: v.familiar, t: v.taught, pk: v.plantKnowledge };
      v.familiar = {}; v.taught = {}; v.plantKnowledge = { [vid]: [] };
      const none = G.knownForageValue(vid, spot.x, spot.y);
      v.plantKnowledge[vid] = foreign.slice(0, 4);
      const wrong = G.knownForageValue(vid, spot.x, spot.y);
      v.plantKnowledge[vid] = local.slice(0, 2);
      const two = G.knownForageValue(vid, spot.x, spot.y);
      v.plantKnowledge[vid] = local.slice(0, 4);
      const four = G.knownForageValue(vid, spot.x, spot.y);
      T.ok('knowing nothing that grows there is half value; plants from elsewhere do not help', none === 0.5 && wrong === 0.5, `${none} ${wrong}`);
      T.ok('each known local plant adds (2 -> 1.0, 4 -> 1.5)', two === 1 && four === (local.length >= 4 ? 1.5 : 0.5 + 0.25 * Math.min(4, local.length)), `${two} ${four}`);
      const pk0 = G.plantsKnownBy;
      G.plantsKnownBy = () => [];
      T.ok('control: with what-they-know removed the value is the ignorant base', G.knownForageValue(vid, spot.x, spot.y) === 0.5);
      G.plantsKnownBy = pk0;
      const stock0 = spot.t.stock; spot.t.stock = 0;
      T.ok('stripped ground is worth nothing to anyone', G.knownForageValue(vid, spot.x, spot.y) === 0);
      spot.t.stock = stock0;
      let ruin = null;
      for (let y = 0; y < 9 && !ruin; y++) for (let x = 0; x < 9 && !ruin; x++) { const t = G.tileAt(x, y); if (t && t.type === 'ruin') ruin = { x, y }; }
      if (ruin) T.ok('a ruin is not forage ground', G.knownForageValue(vid, ruin.x, ruin.y) === 0);
      // purity: no RNG, no writes
      const before = JSON.stringify(G.state.village.plantKnowledge) + JSON.stringify(G.map.tiles);
      const tilesBefore = JSON.stringify(G.map.tiles);
      let draws = 0; const r0 = Math.random; Math.random = () => { draws++; return r0(); };
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) G.knownForageValue(vid, x, y);
      // which ground a villager works: ranked by what they know
      const zone = { min: 1, max: 3 };
      const key = (list) => list.map(c => c.x + ',' + c.y).join(' ');
      const blind = key(G.forageTilesInZone(zone, 40));
      v.plantKnowledge[vid] = [];
      const ignorant = key(G.forageTilesInZone(zone, 40, vid));
      v.plantKnowledge[vid] = local.slice(0, 4);
      const knowing = G.forageTilesInZone(zone, 40, vid);
      Math.random = r0;
      T.ok('the helper and the ranking draw no RNG and write nothing to the map', draws === 0 && before.length > 0 && tilesBefore === JSON.stringify(G.map.tiles));
      T.ok('a forager who knows nothing ranks the ground exactly as before (lushest first)', ignorant === blind && blind.length > 0);
      // mean rank of the ground they know (lower = worked sooner)
      const meanRank = (keys) => { const idx = keys.map((k, i) => { const [x, y] = k.split(',').map(Number); return G.tileAt(x, y).type === spot.t.type ? i : -1; }).filter(i => i >= 0); return idx.length ? idx.reduce((a, b) => a + b, 0) / idx.length : null; };
      const rBlind = meanRank(blind.split(' ')), rKnow = meanRank(key(knowing).split(' '));
      const allSame = new Set(blind.split(' ').map(k => { const [x, y] = k.split(',').map(Number); return G.tileAt(x, y).type; })).size === 1;
      T.ok('a forager who knows what grows on one kind of ground works that ground sooner',
        allSame || (rKnow != null && rBlind != null && rKnow < rBlind), `${rBlind} -> ${rKnow}`);
      const pkc = G.knownForageValue; G.knownForageValue = () => 0.5;
      T.ok('control: with the knowledge helper flattened the ranking is the old one', key(G.forageTilesInZone(zone, 40, vid)) === blind);
      G.knownForageValue = pkc;
      v.familiar = saved.f; v.taught = saved.t; v.plantKnowledge = saved.pk;
    }
  }

  T.section('The Journal reads the mixed learned-technique store without inventing knowledge');
  G.state.codex.techniques={clean:true,cook:true,preserve:false,shell:true,render:false,
    tick_removal:{level:1,learnedDay:1,learnedFrom:'the camp healer',via:'taught'},
    old_custom:{name:'An old lesson',effect:'A retained field note.'}};
  const journalBefore=JSON.stringify(G.state);
  let journalDraws=0;const journalRng=Math.random;
  let listed;
  try{Math.random=()=>{journalDraws++;return journalRng();};listed=G.techniqueList();}finally{Math.random=journalRng;}
  T.ok('learned food preparation, ordinary technique and old named note remain readable',listed.length===5&&listed.every(t=>typeof t.name==='string'&&t.name.length&&typeof t.effect==='string'&&t.effect.length));
  T.ok('false preparation flags do not become learned techniques',!listed.some(t=>/preserv|render/.test(t.name)));
  T.ok('ordinary taught technique keeps its source and learned day',listed.some(t=>t.name==='tick removal'&&t.effect.includes('the camp healer')&&t.effect.includes('day 1')));
  T.ok('reading the Journal changes no state and draws no randomness',JSON.stringify(G.state)===journalBefore&&journalDraws===0);
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
