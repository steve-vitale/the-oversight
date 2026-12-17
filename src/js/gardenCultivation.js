// @ontology
// system: gardenCultivation
// description: Haven-sized beds, crop profiles, saved crop cycles and food-powered cultivation shared by player and NPC gardeners.
// provides:
//   - gardenCapacity()
//   - gardenCapacityHint()
//   - gardenHarvestOrigin(plot)
//   - gardenProfile(pid, form)
//   - gardenCropProfile(plot)
//   - gardenPlant(plot, pid, day)
//   - gardenGrowthLeft(plot, day)
//   - gardenHarvestUnits(plot)
//   - gardenHarvestTaken(plot, day)
//   - gardenWorkGate()
//   - gardenHome() -> {x, y}
//   - gardenHomeTile() -> tile|null
//   - gardenSlot(index)
//   - gardenMakeGate()
//   - gardenMaintain(vid)
//   - reclaimGarden(vid)
//   - gardenMagicPlan(vid)
//   - gardenMagicGate(vid)
//   - cultivateGarden(vid)
//   - gardenYardOpen() (a mustered keeper or caster still works the beds unless the monster is within the yard's reach: shelter.js musterYardOpen)
//   - gardenKeeperReady(vid)
//   - setGardenKeeper(vid)
//   - gardenKeeperTurn()
//   - gardenWeedFactor(plot)
//   - gardenExpectedUnits(pid)
//   - gardenSowValue(pid, form) -> {units, kcalHarvest, ripeDay, perDay, again, longWait}
//   - gardenMagicCasters()
//   - gardenMagicTurn()
//   - gardenHands()
//   - gardenStandIn()
//   - gardenVolunteer()
//   - gardenRipeWaiting()
// rules:
//   - owned_magic: cultivation uses the actual player's or resident's own held abilities and food; per-bed daily limits survive replanting (code: gardenMagicPlan, gardenMagicGate, cultivateGarden)
//   - care_not_chores: weeds cost yield, never a crop within days: each untended day takes care.weedLossPerDay of the harvest down to care.weedFloor, and only care.untendedDeathDays of neglect kills it; Steve: "Decisions, not chores" (code: gardenWeedFactor, gardenTick)
//   - yield_by_simulation: new crop harvests are profile units x yieldScale, set by scripts/garden-calibrate.js so a tended bed beats the same work spent foraging; Steve 2026-12-15: "Gardens need to be worth it" (code: gardenHarvestUnits)
//   - every_green_hand: each resident at Haven who holds Green Thumb or Green Whisper casts on the beds once a day when their own belly allows, strongest first, not only the caretaker (code: gardenMagicCasters, gardenMagicTurn)
//   - volunteers: with beds and no caretaker named or refused, a resident at Haven takes the garden as their own work: green magic first, then green hands, then plant knowledge; selfish sharing styles volunteer only for their own magic (code: gardenVolunteer)
//   - keeper_cover: a keeper who died or left keeps no beds (a volunteer takes them up); a keeper away, hurt, sheltering or leading other work that day leaves beds that need a hand to the first free hand, same order and sharing rule, for the day only (gardening.json volunteer.standIn, shipped off by the holdout) (code: gardenKeeperTurn, gardenStandIn, gardenHands)
//   - ripe_does_not_keep: a full pantry sends foragers to other work because the wild keeps, but a ripe bed does not: the caretaker still brings it in (code: gardenRipeWaiting, resolveOneAssignment throttle branch)
//   - honest_sowing: the sow choice says the day a crop ripens and, for a known plant, what a harvest gives and how often (code: gardenSowValue)
//   - saved_cycles: planted legacy crops retain their timing; new crop profiles and growth magic persist on the actual Haven plots (code: gardenCropProfile, gardenPlant, gardenHarvestTaken)
// consumes:
//   - state.village
//   - state.scholar
//   - gardenPlots()
//   - useAbility(abilityId, actionId, target)
(function () {
  'use strict';
  const G = globalThis.Scattering.Game;
  const day = () => G.state.scholar.day || 0;
  const rules = () => G.data.gardening;
  let paidPlayerDispatch = false;
  const methods = {
    gardenCapacity() {
      return rules().capacityByTier[Math.max(0, Math.min(3, this.havenTier()))];
    },
    gardenCapacityHint() {
      const cap = this.gardenCapacity(), tier = this.havenTier();
      return tier < 3 ? `${cap} beds available; the next Haven upgrade unlocks ${rules().capacityByTier[tier + 1]}.`
        : `${cap} beds available at the granary. Existing beds are kept if Haven changes.`;
    },
    gardenProfile(pid, form) {
      const plant = this.data.plants.find(p => p.id === pid);
      const woody = plant?.form !== 'roots' && (plant?.taxon || []).some(t => ['tree','shrub','vine','palm'].includes(t));
      return rules().plants[pid] || rules().profiles[woody ? 'woody' : (plant?.form || form)] || rules().profiles.shoots;
    },
    gardenCropProfile(plot) {
      if (plot.cultivation?.version === 1) return plot.cultivation;
      // Preserve planted old-save crops and their earned maturity. New sowing
      // always adopts an authored profile; no save is silently replanted.
      const plant = this.data.plants.find(p => p.id === plot.pid);
      return { legacy:true, maturityDays:({shoots:7,berries:12,roots:14}[plant?.form] || 10), regrowDays:3, singleHarvest:false };
    },
    gardenPlant(plot, pid, plantedDay) {
      Object.assign(plot, { pid, plantedDay, lastTend:plantedDay, lastHarvest:0, weeds:0, dead:false,
        cultivation:{version:1,...this.gardenProfile(pid)}, magicGrowth:0, magicYield:1 });
      // magicDay deliberately survives harvest/replant/reclamation: one bed
      // cannot take multiple casts today by changing its crop or caretaker.
    },
    gardenGrowthLeft(plot, atDay = day()) {
      if (!plot?.pid || plot.dead) return Infinity;
      const profile = this.gardenCropProfile(plot);
      const anchor = plot.lastHarvest || plot.plantedDay || 0;
      const needed = plot.lastHarvest ? profile.regrowDays : profile.maturityDays;
      return Math.max(0, needed - (atDay - anchor) - (plot.magicGrowth || 0));
    },
    // Weeds take part of the harvest; legacy plots keep their old halving.
    gardenWeedFactor(plot) {
      const w = plot?.weeds || 0;
      if (!plot || this.gardenCropProfile(plot).legacy) return w >= 3 ? .5 : 1;
      const c = rules().care;
      return Math.max(c.weedFloor, 1 - c.weedLossPerDay * w);
    },
    gardenHarvestUnits(plot) {
      if (!plot?.pid || plot.dead) return 0;
      const plant = this.data.plants.find(p => p.id === plot.pid), profile = this.gardenCropProfile(plot);
      const level = Math.max(1, this.state.codex?.plants?.[plot.pid]?.level || 1);
      const base = profile.legacy ? (plant?.caloriesPerUnit > 0 ? 5000 / plant.caloriesPerUnit : this.gardenProfile(plot.pid).units) : profile.units * rules().yieldScale;
      return Math.max(0, Math.round(base * (1 + .25 * (level - 1)) * this.gardenWeedFactor(plot) * (plot.magicYield || 1)));
    },
    // What a well-tended bed of this crop gives a harvest, at your knowledge.
    gardenExpectedUnits(pid) {
      const level = Math.max(1, this.state.codex?.plants?.[pid]?.level || 1);
      return Math.max(0, Math.round(this.gardenProfile(pid).units * rules().yieldScale * (1 + .25 * (level - 1))));
    },
    // The sow choice's honest numbers: the day it ripens, a harvest's food
    // (known plants only; the caller hides it otherwise) and its food per
    // bed-day over the next sowHorizonDays, which orders the seeds.
    gardenSowValue(pid, form) {
      const p = this.gardenProfile(pid, form), plant = this.data.plants.find(x => x.id === pid) || {};
      const units = this.gardenExpectedUnits(pid), kcalHarvest = units * Math.max(0, plant.caloriesPerUnit || 0);
      const H = rules().sowHorizonDays;
      const n = p.maturityDays > H ? 0 : 1 + (p.singleHarvest || !p.regrowDays ? 0 : Math.floor((H - p.maturityDays) / p.regrowDays));
      return { units, kcalHarvest, ripeDay: day() + p.maturityDays, perDay: Math.round(n * kcalHarvest / H), again: p.singleHarvest ? 0 : p.regrowDays, longWait: p.maturityDays > H };
    },
    gardenHarvestOrigin(plot) {
      if (!plot?.pid || plot.dead) return {};
      const assisted=(plot.magicGrowth || 0)>0 || (plot.magicYield || 1)>1;
      return {[plot.cultivation?.version===1 ? (assisted?'assisted':'ordinary') : (assisted?'legacyAssisted':'legacy')]:1};
    },
    gardenHarvestTaken(plot, harvestedDay) {
      const profile = this.gardenCropProfile(plot);
      plot.lastHarvest = harvestedDay;
      plot.magicGrowth = 0; plot.magicYield = 1;
      if (profile.singleHarvest) { plot.pid = null; plot.cultivation = null; }
    },
    // THE GARDEN IS AT HOME (w8 2026-12-16): the beds lie behind the
    // hall of the village the bearer lives in. Every bed read and gate
    // was pinned to tile (4,4), the first Haven, so an adopted
    // neighbour's fire (betrayal.js adoptJoinedVillage, at the far
    // record's own x/y) could never break ground or bring in a bed, and
    // its people's garden duty had nothing to tend. Home is
    // state.village px/py, (4,4) when unset: the playerAtHaven rule.
    gardenHome() {
      const v = (this.state && this.state.village) || {};
      return { x: v.px ?? 4, y: v.py ?? 4 };
    },
    // the home tile, read only (reporting must not initialize a garden)
    gardenHomeTile() {
      const h = this.gardenHome();
      return this.tileAt ? (this.tileAt(h.x, h.y) || null) : null;
    },
    gardenWorkGate() {
      if (this.over) return {ok:false, short:'run ended', reason:'This expedition has ended.'};
      if (this.inCombat()) return {ok:false, short:'in combat', reason:'Finish the fight before working the garden.'};
      const home = this.gardenHome();
      if (this.playerTile()?.type !== 'haven' || this.map.px !== home.x || this.map.py !== home.y)
        return {ok:false, short:'at Haven', reason:'The garden is on the Haven grounds.'};
      if (this.state.scholar.insideHaven) return {ok:false, short:'step outside', reason:'Step outside the hall to work the garden.'};
      return {ok:true};
    },
    gardenSlot(index) {
      return index < 6 ? {x:3 + index % 3,y:1 + Math.floor(index / 3)} : {x:3 + index - 6,y:0};
    },
    gardenMakeGate() {
      if (this.gardenPlots().length >= this.gardenCapacity()) return {ok:false,short:'Haven capacity',reason:this.gardenCapacityHint()};
      const {x,y} = this.gardenSlot(this.gardenPlots().length), t = this.playerTile();
      const home = this.gardenHome(), cells = t.groundsDetail || this.genDetail(home.x, home.y);
      if (this.cellProps(cells[y][x]).blocks || cells[y][x] === 'fire' || t.secrets?.[x+','+y]?.yours || t.traps?.some(p => p.mx === x && p.my === y))
        return {ok:false,short:'ground occupied',reason:`Bed ${this.gardenPlots().length + 1} is occupied. Move its structure or trap before breaking ground.`};
      if (this.state.scholar.kcal < 120) return {ok:false,short:'120 kcal',reason:'Breaking ground needs 120 kcal.'};
      return {ok:true};
    },
    gardenMaintain(vid) {
      if(vid!=null&&vid!==this.villagerId&&(!(this.state.village.roster||[]).includes(vid)||!this.getPerson(vid)||this.getPerson(vid).dead))return 0;
      const live = this.gardenPlots().filter(p => p.pid && !p.dead);
      const changed = live.filter(p => p.lastTend !== day() || p.weeds > 0).length;
      for (const plot of live) { plot.lastTend = day(); plot.weeds = 0; }
      return changed;
    },
    // A ripe, edible bed waiting to be picked. The full-pantry rule leaves
    // the wild standing because the wild keeps; a ripe crop does not.
    gardenRipeWaiting() {
      const d=day();
      return this.gardenPlots().some(p=>p.pid&&!p.dead&&this.plotRipe(p,d)&&(this.data.plants||[]).find(x=>x.id===p.pid)?.edibility==='safe');
    },
    // THE PARTIAL MUSTER (shelter.js, 2026-12-17): the garden is yard work on
    // Haven's own tile; a mustered keeper or green hand still works the beds
    // in pairs unless the monster is within the yard's reach.
    gardenYardOpen() {
      return !!(this.state.village?.shelterMustered&&this.musterYardOpen&&this.musterYardOpen());
    },
    gardenKeeperReady(vid) {
      const v=this.state.village,person=this.getPerson(vid);
      if(vid===this.villagerId||!(v.roster||[]).includes(vid)||!person||person.dead)return false;
      if(this.waterFavorCompanions?.().includes(vid))return false;
      if(this.companyFavorHolding?.(vid))return false;
      const node=this.npcNode(vid);
      const home=this.gardenHome();
      return node?.nx===home.x&&node?.ny===home.y&&(v.health?.[vid]??100)>=40&&(!this.isSheltered?.(vid)||this.gardenYardOpen());
    },
    setGardenKeeper(vid) {
      if(this.over||this.inCombat()||this.playerTile()?.type!=='haven')return false;
      if(vid!=null&&!this.gardenKeeperReady(vid)){this.say('Choose a living resident who can work at Haven.');return false;}
      this.state.village.gardenKeeper=vid;
      this.state.village.gardenKeeperDeclined=!vid;
      this.say(vid?`${this.displayName(vid)} will work the garden once each day while at Haven. Other orders take priority.`:'The garden has no standing caretaker.');
      this.tickAction(16);this.save();return true;
    },
    gardenKeeperTurn() {
      const v=this.state.village;
      if(this.over||this.inCombat())return;
      // A keeper who died or left the Haven keeps no beds: the garden goes
      // back to whoever takes it up (gardenVolunteer), not to a name.
      const kept=v.gardenKeeper;
      if(kept&&(!(v.roster||[]).includes(kept)||!this.getPerson(kept)||this.getPerson(kept).dead)){v.gardenKeeper=null;v.gardenKeeperDeclined=false;}
      if(!v.gardenKeeper&&!v.gardenKeeperDeclined&&this.gardenPlots().length)this.gardenVolunteer();
      let vid=v.gardenKeeper;
      if(!vid||v.gardenKeeperDay===day()||!this.gardenPlots().length)return;
      const busy=id=>Object.entries(v.taskLeads||{}).some(([task,lead])=>lead===id&&task!=='garden')||(!!v.assignments?.[id]&&v.assignments[id].task!=='garden');
      if(!this.gardenKeeperReady(vid)||busy(vid)){
        // The keeper is away, hurt, sheltering or leading other work today.
        // Beds that need a hand get one from whoever would take the garden
        // up (the same order and sharing rule), for the day only.
        vid=this.gardenStandIn();
        if(!vid)return;
      }
      v.gardenKeeperDay=day();
      // One real assignment, not a second free harvest. Explicit garden
      // orders are consumed here so the normal resolver cannot double work.
      if(v.assignments?.[vid]?.task==='garden')delete v.assignments[vid];
      this.resolveOneAssignment(vid,{task:'garden'});
    },
    // Residents at Haven free to take the garden as their own work, in the
    // order their path makes likely: green magic, then green hands, then
    // plant knowledge. Selfish styles do it only for their own green magic
    // (their power, not a chore for Haven).
    gardenHands() {
      const v=this.state.village,skip=rules().volunteer.skipSharing;
      const occ=id=>String(this.getPerson(id)?.formerOccupation||'').toLowerCase();
      const green=id=>['farmer','gardener','botanist','herbalist','forager'].some(w=>occ(id).includes(w));
      const magic=id=>!!this.gardenMagicPlan(id);
      const knows=id=>((this.villagerKnowsPlants&&this.villagerKnowsPlants(id))||[]).length;
      return (v.roster||[]).filter(id=>this.gardenKeeperReady(id)&&!Object.values(v.taskLeads||{}).includes(id)&&(!v.assignments?.[id]||v.assignments[id].task==='garden'))
        .filter(id=>magic(id)||!skip.includes(this.getPerson(id)?.personality?.sharing))
        .sort((a,b)=>(magic(b)-magic(a))||(green(b)-green(a))||(knows(b)-knows(a))||String(a).localeCompare(String(b)));
    },
    // The keeper cannot work the beds today: if a bed needs a hand (it would
    // weed tonight, is weedy, or a crop is ripe), the first free hand works
    // it for the day. The keeper stays the keeper.
    gardenStandIn() {
      const v=this.state.village;
      if(!rules().volunteer.standIn)return null;
      const d=day();
      const need=this.gardenPlots().some(p=>p.pid&&!p.dead&&((p.weeds||0)>0||d-(p.lastTend||0)>=2||this.plotRipe(p,d)));
      if(!need)return null;
      return this.gardenHands().find(id=>id!==v.gardenKeeper)||null;
    },
    // Beds with nobody keeping them: someone at Haven takes them up as their
    // own work (gardenHands decides who).
    gardenVolunteer() {
      const v=this.state.village;
      const vid=this.gardenHands()[0];
      if(!vid)return null;
      v.gardenKeeper=vid;
      this.say(`🌱 ${this.displayName(vid)} takes up the garden behind the hall: "Someone has to keep it. I will." They will work the beds once a day while at Haven.`);
      return vid;
    },
    // Residents at Haven who can cast on the beds today, strongest first.
    gardenMagicCasters() {
      const v=this.state.village;
      const home=this.gardenHome(),at=id=>{const n=this.npcNode(id);return n?.nx===home.x&&n?.ny===home.y;};
      return (v.roster||[]).filter(id=>id!==this.villagerId&&this.getPerson(id)&&!this.getPerson(id).dead&&at(id)
          &&(v.health?.[id]??100)>=40&&(!this.isSheltered?.(id)||this.gardenYardOpen())&&!this.waterFavorCompanions?.().includes(id)&&this.gardenMagicPlan(id))
        .map(id=>({vid:id,plan:this.gardenMagicPlan(id)}))
        .sort((a,b)=>(b.plan.growth-a.plan.growth)||(b.plan.yield-a.plan.yield)||String(a.vid).localeCompare(String(b.vid)));
    },
    // Each part of the day: the strongest green hand who can afford it casts
    // on whatever beds can still take magic today (gardenMagicGate decides).
    gardenMagicTurn() {
      if(this.over||this.inCombat()||!this.gardenPlots().length)return 0;
      let n=0;
      for(const {vid} of this.gardenMagicCasters())if(this.gardenMagicGate(vid).ok&&this.cultivateGarden(vid))n++;
      return n;
    },
    reclaimGarden(vid) {
      const npc = vid != null && vid !== this.villagerId;
      if (!npc) { const gate=this.gardenWorkGate(); if(!gate.ok){this.say(gate.reason);return false;} }
      const plot = this.gardenPlots().find(p => p.dead);
      if (!plot) { if(!npc)this.say('No dead bed needs clearing.'); return false; }
      if (!npc && this.state.scholar.kcal < 40) { this.say('Clearing a dead bed needs 40 kcal.'); return false; }
      if (npc && (!(this.state.village.roster || []).includes(vid) || !this.getPerson(vid) || this.getPerson(vid).dead)) return false;
      Object.assign(plot,{pid:null,dead:false,weeds:0,plantedDay:0,lastHarvest:0,lastTend:day(),cultivation:null,magicGrowth:0,magicYield:1});
      if (npc) {
        const needs=this.npcNeeds(vid);if(needs)needs.hunger=Math.min(100,(needs.hunger||0)+40/25);
        this.say(`${this.displayName(vid)} clears a dead bed. The soil is ready for new seed.`);
      } else {
        this.state.scholar.kcal -= 40;
        this.say('You clear a dead bed. Sow fresh seed to start a new crop. (40 kcal.)');
        this.tickAction(32); this.save();
      }
      return true;
    },
    gardenMagicPlan(vid = this.villagerId) {
      // A villager's abilities are held as plain ids (level 1, as the mantle
      // reads them); the player's are records with a level.
      const abilities = (vid === this.villagerId ? this.state.scholar.abilities || [] : this.state.village.npcAbilities?.[vid] || []).map(a => typeof a === 'string' ? { id: a, level: 1 } : a).filter(Boolean);
      const level = id => Math.max(0,...abilities.filter(a=>a.id===id||a.evolvedFrom===id).map(a=>Math.min(3,a.level||1)));
      const thumb=level('green_thumb'),whisper=level('green_whisper'),corn=level('cornucopia'),magic=rules().magic;
      if (!thumb && !whisper) return null;
      const source=thumb >= whisper ? 'green_thumb' : 'green_whisper';
      const cost=this.abilityActionDef(source,'cultivate')?.action?.cost?.kcal;
      if(!Number.isFinite(cost)||cost<=0)return null;
      return {source,costKcal:cost,growth:magic.growthByLevel[Math.max(thumb,whisper)] + (thumb && whisper ? magic.whisperSynergyByLevel[whisper] : 0),
        yield:magic.thumbYieldByLevel[thumb] * magic.cornucopiaYieldByLevel[corn]};
    },
    gardenMagicGate(vid = this.villagerId) {
      if (vid === this.villagerId) { const gate=this.gardenWorkGate(); if(!gate.ok)return{ok:false,why:gate.reason}; }
      else if (!(this.state.village.roster || []).includes(vid) || !this.getPerson(vid) || this.getPerson(vid).dead)
        return {ok:false,why:'Only a living resident can tend these beds.'};
      const plan=this.gardenMagicPlan(vid);
      if (!plan) return {ok:false,why:'Cultivation magic needs your own Green Thumb or Green Whisper.'};
      if (!this.gardenPlots().some(p=>p.pid&&!p.dead&&p.magicDay!==day()&&!this.plotRipe(p,day())))
        return {ok:false,why:'No growing bed can take more magic today. Harvest ripe crops or return tomorrow.'};
      if (vid === this.villagerId) {
        const gate=this.foodPowerGate(); if(!gate.ok)return gate;
        if(this.state.scholar.kcal<plan.costKcal)return{ok:false,why:`Cultivation needs ${plan.costKcal} kcal.`};
      } else {
        const needs=this.npcNeeds(vid);
        if(!needs || (needs.hunger||0)+plan.costKcal/25>=rules().magic.npcHungerLimit)return{ok:false,why:'Too hungry to burn food on garden magic.'};
      }
      return {ok:true};
    },
    cultivateGarden(vid = this.villagerId) {
      if(vid===this.villagerId&&!paidPlayerDispatch){
        const plan=this.gardenMagicPlan();
        if(!plan){this.say('Cultivation magic needs Green Thumb or Green Whisper.');return false;}
        return this.useAbility(plan.source,'cultivate');
      }
      const gate=vid===this.villagerId?this.gardenWorkGate():this.gardenMagicGate(vid);
      if(!gate.ok){if(vid===this.villagerId)this.say(gate.reason||gate.why);return false;}
      const plan=this.gardenMagicPlan(vid),npc=vid!==this.villagerId;
      // Player cost is paid by useAbility before dispatch. NPCs use their own
      // belly, at the same kcal-to-hunger conversion as other NPC spell casts.
      if(npc)this.npcNeeds(vid).hunger=Math.min(100,(this.npcNeeds(vid).hunger||0)+plan.costKcal/25);
      let n=0;
      for(const plot of this.gardenPlots()){
        if(!plot.pid||plot.dead||plot.magicDay===day()||this.plotRipe(plot,day()))continue;
        plot.magicGrowth=(plot.magicGrowth||0)+plan.growth;plot.magicYield=Math.max(plot.magicYield||1,plan.yield);
        plot.magicDay=day();plot.magicOwner=vid;plot.lastTend=day();plot.weeds=0;n++;
      }
      if(npc){
        // Practice: a held record deepens; a plain-id ability (how villagers
        // hold them) has no level, so the cast is a day's gardening deed on
        // their own field track instead.
        const held=(this.state.village.npcAbilities[vid]||[]).find(a=>a&&typeof a==='object'&&(a.id===plan.source||a.evolvedFrom===plan.source));
        if(held){if(this.advanceAbilityPractice(held,2))this.say(`${this.displayName(vid)}'s ${plan.source.replace(/_/g,' ')} deepens to level ${held.level}.`);}
        else this.creditDeed?.(vid,'gardening');
        if(this.map.px===this.gardenHome().x&&this.map.py===this.gardenHome().y&&!this.state.scholar.insideHaven)this.noteVillagerAbilityUse(vid,plan.source);
      }
      this.say(`${npc?this.displayName(vid):'You'} coax ${n} growing bed${n===1?'':'s'} forward by ${plan.growth} days. The next harvest carries the growth magic.`);
      if(!npc){this.tickAction(16);this.save();}
      return true;
    }
  };
  Object.assign(G,methods);
  for(const source of ['green_thumb','green_whisper']){
    globalThis.AbilityActionPrechecks[source+'.cultivate']=game=>game.gardenMagicGate();
    globalThis.AbilityActionImpls[source+'.cultivate']=game=>{
      paidPlayerDispatch=true;
      try{return game.cultivateGarden();}finally{paidPlayerDispatch=false;}
    };
  }
  const useAbility=G.useAbility;
  G.useAbility=function(ability,action,target){
    const result=useAbility.call(this,ability,action,target);
    if(action==='cultivate'&&['green_thumb','green_whisper'].includes(ability)&&result!==false)this.save();
    return result;
  };
})();
