// @ontology
// system: favor-water
// description: Joint dawn creek favors: temporary companion, real bottled cargo and home cistern settlement.
// provides:
//   - waterFavorCompanions() -> living temporary creek companions for this bearer
//   - waterFavorWaiting(vid) -> requester waiting at home for the agreed dawn
//   - waterFavorOpening(vid) -> structural, current-phase joint-work opening
//   - waterFavorAction(vid, favor) -> pure readiness and progress
//   - performWaterFavor(vid, favor) -> checked departure, canonical fills or physical handoff
//   - migrateWaterFavors() -> give previously unplayable saved promises a fair window once
//   - waterToPour() -> {clean, dirty, bottles}: what of your own carried water the cistern has room for, at Haven
//   - pourWater() -> {ok, line}: it goes in by the joint trip's unload rule
//   - waterAsk() -> null, {vid, name} the one to ask when Haven has under three nights of water and nobody fetches it, or {vid: null, why}
//   - askForWater() -> {ok, vid}: the ordinary ask (assignTask); a no is remembered for the day
//   - callName(vid) -> what you call them mid-sentence: a first name, or "the one with a limp" before you know it
//   - favorHomePoint() -> where joint outings start and settle: the village square, else the haven tile, else 4,4 (shared by favor-forage and favor-outing)
// consumes:
//   - state.village
//   - state.scholar
//   - fillWater()
//   - cisternRoomL(), havenStoresDays(), havenYardHeld() (havenWork.js)
//   - assignTask(), villagerCompetence()
//   - checkPromises(kind, vid, opts)
//   - travelingWith()
//   - placePartyAtPlayer()
// rules:
//   - actual_joint_deed: only collected cargo delivered at home keeps the favor (code: performWaterFavor, game.js checkPromises)
//   - one_unload: carried water and a joint trip's water enter the cistern by one rule, by quality (code: unload)
//   - physical_water: filling pays its costs; cargo keeps quality, mass and save identity (code: performWaterFavor, game.js fillWater)
//   - temporary_companion: no permanent party membership or successor escort (code: waterFavorCompanions, travelingWith wrapper)
(function(){
 'use strict';
 const G=(globalThis.Scattering||{}).Game;if(!G)return;
 const liveRun=f=>f?.kind==='water_haul'&&f.waterRun&&!f.waterRun.returned;
 const liters=xs=>(xs||[]).reduce((n,b)=>n+(Number.isFinite(b.liters)&&b.liters>0?b.liters:0),0);
 const cargo=(g,f)=>(g.state.scholar.water||[]).filter(b=>b.favorId===f.id);
 // Into the cistern by what it is: clean water stays clean, the rest waits
 // for the hearth. The joint trip and your own carried water, one rule.
 function unload(vw,bottles){
  const clean=liters(bottles.filter(b=>b.quality==='clean')),dirty=liters(bottles.filter(b=>b.quality!=='clean'));
  vw.clean=(vw.clean||0)+clean;vw.dirty=(vw.dirty||0)+dirty;
  return{clean,dirty};
 }
 function homePoint(g){
  const v=g.state.village;
  if(Number.isFinite(v.px)&&Number.isFinite(v.py))return{x:v.px,y:v.py};
  // Historical seven-square saves predate explicit village coordinates.
  for(let y=0;y<g.map.tiles.length;y++)for(let x=0;x<g.map.tiles[y].length;x++)if(g.map.tiles[y][x].type==='haven')return{x,y};
  return{x:4,y:4};
 }
 G.favorHomePoint=function(){return homePoint(this);};
 // What you call them in a sentence: a first name once you know it, else the
 // short of what you can see ("the one with a limp", "the woman"), never the
 // first word of a description ("A shrugs", phone proof 2026-12-24).
 G.callName=function(vid){
  const n=String(this.displayName(vid)||'');
  if(!/^(a|an|the)\s/i.test(n))return n.split(' ')[0]||'someone';
  const trait=n.match(/,\s*(with .+)$/);
  return trait?'the one '+trait[1]:'the '+n.replace(/^(a|an|the)\s+/i,'').split(',')[0];
 };
 function knownCreek(g){
  const candidates=[];
  for(let y=0;y<g.map.tiles.length;y++)for(let x=0;x<g.map.tiles[y].length;x++){
   if(g.map.tiles[y][x].type==='creek'&&g.mapSeen(x,y))candidates.push({x,y});
  }
  return candidates.sort((a,b)=>(Math.abs(a.x-g.map.px)+Math.abs(a.y-g.map.py))-(Math.abs(b.x-g.map.px)+Math.abs(b.y-g.map.py))||a.y-b.y||a.x-b.x)[0]||null;
 }
 function direction(g,target){
  const home=homePoint(g),dx=target.x-home.x,dy=target.y-home.y;
  return (dy<0?'north':dy>0?'south':'')+(dx!==0&&dy!==0?'-':'')+(dx<0?'west':dx>0?'east':'');
 }
 Object.assign(G,{
  // YOUR OWN WATER INTO THE CISTERN (blind study 1, 2026-12-23: a player home
  // with full bottles and Haven short of water had no way to give it). What
  // fits goes in, risky water last so the clean never waits outside; water
  // of an unfinished joint trip belongs to that trip.
  waterToPour(){
   const v=this.state.village||{},s=this.state.scholar,none={clean:0,dirty:0,bottles:[]};
   if(!v.roster||!this.playerAtHaven||!this.playerAtHaven()||this.inCombat())return none;
   let room=this.cisternRoomL();
   const own=(s.water||[]).filter(b=>b&&!b.favorId&&b.liters>0).sort((a,b)=>(a.quality==='clean'?0:1)-(b.quality==='clean'?0:1)),bottles=[];
   for(const b of own)if(b.liters<=room){bottles.push(b);room-=b.liters;}
   return{clean:liters(bottles.filter(b=>b.quality==='clean')),dirty:liters(bottles.filter(b=>b.quality!=='clean')),bottles};
  },
  pourWater(){
   const p=this.waterToPour();
   if(!p.bottles.length)return{ok:false,line:'There is nothing to pour.'};
   const v=this.state.village,s=this.state.scholar;
   unload(v.water||(v.water={clean:0,dirty:0}),p.bottles);
   s.water=s.water.filter(b=>!p.bottles.includes(b));
   const line='You pour '+(p.clean+p.dirty)+'L into the cistern.'+(p.dirty?(p.clean?' '+p.dirty+'L of it still needs boiling.':' It still needs boiling.'):'');
   this.say(line);this.tele('water_pour',{clean:p.clean,dirty:p.dirty});this.save();
   return{ok:true,line};
  },
  // SHORT OF WATER, ASK SOMEONE: the person at Haven best at it who has no
  // work of their own from you yet, by their skill and their trust. The
  // asking is the ordinary ask (assignTask): they may still say no.
  waterAsk(){
   const v=this.state.village||{},s=this.state.scholar;
   if(!v.roster||!this.playerAtHaven||!this.playerAtHaven()||this.havenStoresDays().water>=3)return null;
   const jobs=v.assignments||{},live=(v.roster||[]).filter(id=>id!==this.villagerId&&this.getPerson(id)&&!this.getPerson(id).dead&&!(v.away||{})[id]);
   if(live.some(id=>(jobs[id]||{}).task==='water'))return null;
   const no=(v.waterNo&&v.waterNo.day===s.day)?v.waterNo.ids:[],trust=id=>(v.trust||{})[id]||10;
   const who=live.filter(id=>!jobs[id]&&v.gardenKeeper!==id&&trust(id)>=20&&!no.includes(id)&&!((v.health||{})[id]<40)&&!this.havenYardHeld(id,'water'))
    .sort((a,b)=>this.villagerCompetence(b,'water')-this.villagerCompetence(a,'water')||trust(b)-trust(a)||(a<b?-1:1))[0];
   return who?{vid:who,name:this.callName(who)}:{vid:null,why:no.length?'Nobody else will go today.':'Nobody here would go on your word yet.'};
  },
  askForWater(){
   const a=this.waterAsk();
   if(!a||!a.vid)return{ok:false,line:a?a.why:''};
   const v=this.state.village,s=this.state.scholar;
   this.assignTask(a.vid,'water');
   const ok=((v.assignments||{})[a.vid]||{}).task==='water';
   if(!ok){if(!v.waterNo||v.waterNo.day!==s.day)v.waterNo={day:s.day,ids:[]};v.waterNo.ids.push(a.vid);}
   return{ok,vid:a.vid};
  },
  waterFavorCompanions(){
   const v=this.state.village;
   return Object.values(v.favorLedger||{}).filter(f=>liveRun(f)&&f.waterRun.bearer===this.villagerId&&f.vid!==this.villagerId&&
    (v.roster||[]).includes(f.vid)&&this.getPerson(f.vid)&&!this.getPerson(f.vid).dead&&!v.away?.[f.vid]).map(f=>f.vid);
  },
  waterFavorWaiting(vid){
   const v=this.state.village,f=v.favorLedger?.[vid],p=v.promises?.[vid],s=this.state.scholar;
   if(f?.kind!=='water_haul'||f.waterRun||p?.favorId!==f.id||p.kept||p.maker!==this.villagerId||this.dayPart!==0)return false;
   const home=homePoint(this),node=v.nodePos?.[vid]||{nx:home.x,ny:home.y};
   return !!(s.day>=(f.meetDay??((f.promisedDay??f.askedDay)+1))&&s.day<=this.promiseDueDay(p)&&
    node.nx===home.x&&node.ny===home.y&&!v.away?.[vid]);
  },
  waterFavorOpening(vid){
   if(!this.waterFavorCompanions().includes(vid)||this.state.activeContest||this.tableActive?.())return null;
   const f=this.convoGetFavor(vid),r=f.waterRun,at=homePoint(this),home=this.map.px===at.x&&this.map.py===at.y;
   const full=liters(cargo(this,f))>=2&&liters(r.partnerWater)>=2,creek=this.map.px===r.target.x&&this.map.py===r.target.y;
   const line=f.state==='broken'?'"We missed the promise. We still need to get home and unload what we have."':
    home&&full?'"We’re home. Let’s get this water into the cistern."':
    full?'"The buckets are full. Let’s get back to Haven."':
    creek?'"Here’s the creek. Let’s fill the buckets."':
    home?'"Ready for the creek? We still need to bring the water home."':'"Keep together. We still have the creek trip to finish."';
   return{line,thread:'want',wantId:'repay',structural:true};
  },
  migrateWaterFavors(){
   const v=this.state.village,day=this.state.scholar.day||0;
   for(const [vid,p]of Object.entries(v.promises||{})){
    const f=v.favorLedger?.[vid];
    if(p.kept||p.waterHaulVersion||!f||f.kind!=='water_haul'||p.favorId!==f.id)continue;
    // Those promises previously had no executable action and no deadline
    // penalty. Enabling the job must not retroactively break an old word.
    p.waterHaulVersion=1;p.favorDeadline=Math.max(this.promiseDueDay(p)||0,day+2);
    f.deadline=p.favorDeadline;f.meetDay=day+1;this.journalFavorPromise?.(vid,p);
   }
  },
  waterFavorAction(vid,f,ending){
   const block=reason=>({ready:false,reason}),v=this.state.village,s=this.state.scholar,r=f?.waterRun;
   if(!f||f.kind!=='water_haul'||f.vid!==vid)return block('There is no creek request to act on.');
   if(r?.returned||(!liveRun(f)&&!['asked','promised'].includes(f.state)))return block('This creek request is closed.');
   if(this.over||s.dead)return block('This life has ended.');
   if(this.inCombat())return block('Finish the fight before hauling water.');
   if(this.state.activeContest||this.tableActive?.())return block('Finish the current event before hauling water.');
   // BEARER-END (journey-establishment r265: the forage mirror —
   // a dead or roster-gone bearer can never come back to close
   // their creek trip, so the successor may end it at Haven. The
   // successor unloads only what they carry; the partner's virtual
   // water stays with the partner — see the unload below. A LIVING
   // previous bearer still owns their trip.)
   // ORDER (journey-deepening r359, seed 238103): this branch must
   // precede the partner check below, exactly as in favor-forage.js.
   // When the holder inherits the scholar seat (vid === villagerId)
   // or the partner is roster-gone/dead, the partner check otherwise
   // blocks the only honest end forever — Henry died d96, holder
   // Seamus inherited, and the run stranded with "Your partner is
   // no longer available" in a conversation with himself.
   if(ending&&r&&r.bearer!==this.villagerId){
    const bp=(()=>{try{return this.getPerson(r.bearer);}catch(e){return null;}})();
    const bearerGone=!bp||!!bp.dead||!(v.roster||[]).includes(r.bearer);
    if(bearerGone){
     const origin=homePoint(this);
     if(!(this.map.px===origin.x&&this.map.py===origin.y))return block('Return to Haven to close this trip.');
     const bFirst=(()=>{try{return this.displayName(r.bearer).split(' ')[0];}catch(e){return 'Your predecessor';}})();
     return{ready:true,action:'water_end',reason:'This creek trip belonged to '+bFirst+', who is gone. Their water is lost with them. Unload what you carry and close the books.'};
    }
   }
   if(!(v.roster||[]).includes(vid)||vid===this.villagerId||!this.getPerson(vid)||this.getPerson(vid).dead)return block('Your partner is no longer available for this trip.');
   if(r&&r.bearer!==this.villagerId)return block('That creek trip belonged to the previous bearer. It is not your promise.');
   const origin=homePoint(this),node=v.nodePos?.[vid]||{nx:origin.x,ny:origin.y},pos=v.positions?.[vid];
   const home=this.map.px===origin.x&&this.map.py===origin.y;
   if(home&&node.nx===origin.x&&node.ny===origin.y&&(v.npcInside?.[vid]!==false)!==(s.insideHaven!==false))return block(v.npcInside?.[vid]!==false?'Your partner is inside the Haven hall. Go through the door to meet them.':'Your partner is on the Haven grounds. Step outside to meet them.');
   if(v.away?.[vid]||node.nx!==this.map.px||node.ny!==this.map.py||!pos||
    (home&&(v.npcInside?.[vid]!==false)!==(s.insideHaven!==false))||
    ![pos.mx,pos.my,s.mx,s.my].every(Number.isFinite)||Math.max(Math.abs(pos.mx-s.mx),Math.abs(pos.my-s.my))>1)return{...block(this.convoFavorPartnerBlockLine(vid)),reasonKey:'favorpartner'};
   if(!r){
    const p=v.promises?.[vid];
    if(!p||p.favorId!==f.id||p.kept)return block('Accept the creek request first. Meet at Haven at dawn on the following day.');
    if(p.maker&&p.maker!==this.villagerId)return block('That creek promise belonged to the previous bearer. It is not your promise.');
    const due=this.promiseDueDay(p);
    if(due!=null&&(s.day||0)>due)return block('The deadline has passed. This trip can no longer keep the promise.');
    const meet=f.meetDay??((f.promisedDay??f.askedDay)+1);
    if(s.day<meet)return block('Meet at Haven at dawn on day '+meet+'. Each of you will carry two liters back.');
    if(!home)return block('Return to Haven with your partner to set out together.');
    if(this.dayPart!==0)return block('Set out at dawn. Return at the next dawn before the deadline.');
    const other=this.waterFavorCompanions();if(other.some(id=>id!==vid))return block('Finish your current creek trip before starting another.');
    const target=knownCreek(this);if(!target)return block('Find a creek on your map first. No known creek can be named for this trip yet.');
    if(!this.canCarry(2))return block('Make room for two liters: 2kg of water, in addition to your current pack.');
    return{ready:true,action:'water_start',target,label:'Set out together for the creek',reason:'Walk to the known creek '+direction(this,target)+' of Haven. Collect two liters each (40 kcal and four filling actions), then carry it home. Creek water still needs boiling.'};
   }
   const yours=liters(cargo(this,f)),theirs=liters(r.partnerWater),progress='You carry '+yours+'/2L; your partner carries '+theirs+'/2L. ';
   if(ending)return home?{ready:true,action:'water_end',reason:progress+'Unload what you have and end this outing. An unfinished promise will be broken.'}:block('Return to Haven together to unload and end this outing.');
   if(yours>=2&&theirs>=2){
    if(!home)return block(progress+'Walk back to Haven together and speak to your partner to unload.');
    return{ready:true,action:'water_deliver',label:'Unload both pairs of buckets (4L)',reason:progress+'Transfer the actual water to the village cistern, keeping its current quality. Risky water needs wood and boiling.'};
   }
   if(this.map.px!==r.target.x||this.map.py!==r.target.y)return block(progress+'Walk together to the known creek '+direction(this,r.target)+' of Haven, then speak to your partner.');
   if(this.playerTile()?.type!=='creek')return block(progress+'This source is no longer a creek. No water can be collected here.');
   if(yours<2&&!this.canCarry(2-yours))return block(progress+'Your pack needs room for the remaining water (1kg per liter).');
   return{ready:true,action:'water_collect',label:'Fill the creek buckets (up to 4L)',reason:progress+'Each new liter costs the existing 10 kcal and one filling action. Your partner carries two liters; you carry two. This is risky creek water.'};
  },
  performWaterFavor(vid,f,ending){
   const status=this.waterFavorAction(vid,f,ending);if(!status.ready)return{ok:false,line:status.reason};
   const v=this.state.village,s=this.state.scholar;
   if(status.action==='water_start'){
    f.waterRun={bearer:this.villagerId,startedDay:s.day,target:status.target,partnerWater:[],returned:false};
    this.setEngaged(vid,3);this.tele('favor_water_depart',{favorId:f.id,partner:vid,bearer:this.villagerId,target:status.target});this.save();
    return{ok:true,incomplete:true,line:'You set out together. '+status.reason};
   }
   const r=f.waterRun;
   if(status.action==='water_collect'){
    let filled=0;
    for(let n=0;n<4;n++){
     const next=this.waterFavorAction(vid,f);
     if(!next.ready||next.action!=='water_collect'||!this.waterFavorCompanions().includes(vid))break;
     const yours=liters(cargo(this,f)),theirs=liters(r.partnerWater);if(yours>=2&&theirs>=2)break;
     const before=new Set(s.water||[]);this.fillWater();
     if(this.over||this.villagerId!==r.bearer)break;
     const bottle=(s.water||[]).find(b=>!before.has(b));if(!bottle)break;
     bottle.favorId=f.id;
     if(theirs<2){r.partnerWater.push(bottle);s.water.splice(s.water.indexOf(bottle),1);}
     filled++;
    }
    if(this.over||this.villagerId!==r.bearer){this.save();return{ok:false,incomplete:true,line:'This life has ended. The creek water was not delivered.'};}
    if(filled>0)this.tele('favor_water_collect',{favorId:f.id,partner:vid,liters:filled,playerLiters:liters(cargo(this,f)),partnerLiters:liters(r.partnerWater)});
    this.save();
    return{ok:filled>0,incomplete:true,line:filled+'L collected from the creek. You carry '+liters(cargo(this,f))+'/2L; your partner carries '+liters(r.partnerWater)+'/2L. Carry the water back to Haven. It is still risky until boiled.'};
   }
   // BEARER-END (r265): a dead bearer's partner water is virtual — it
   // was never in any inventory — so it never becomes cistern water
   // when the successor closes the trip. The successor unloads only
   // what they carry (cargo, matched from their own pack).
   const bearerGone=(()=>{try{const bp=this.getPerson(r.bearer);return !bp||!!bp.dead||!(v.roster||[]).includes(r.bearer);}catch(e){return false;}})();
   const bottles=bearerGone?[...cargo(this,f)]:[...cargo(this,f),...r.partnerWater],vw=v.water||(v.water={clean:0,dirty:0});
   const{clean,dirty}=unload(vw,bottles);
   s.water=(s.water||[]).filter(b=>b.favorId!==f.id);r.partnerWater=[];r.returned=true;r.returnedDay=s.day;r.deliveredLiters=clean+dirty;
   // The exact run and completed cargo, not an arbitrary 'task', are the
   // receipt. Expiry is checked before credit and still allows real unloading.
   if(status.action==='water_end'){
    if(v.promises?.[vid]&&!v.promises[vid].kept)this.convoFavorRenounce(vid);
   }else this.checkPromises('task',vid,{waterFavorId:f.id});
   const missed=v.promises?.[vid]?.kept!==true;
   f.state=missed?'broken':'fulfilled';if(!missed)f.fulfilledDay=s.day;
   this.tele('favor_water_return',{favorId:f.id,partner:vid,cleanLiters:clean,riskyLiters:dirty,kept:!missed,endedEarly:status.action==='water_end'});
   this.journalFavorPromise?.(vid,v.promises?.[vid]);this.save();
   const bFirst=bearerGone?(()=>{try{return this.displayName(r.bearer).split(' ')[0];}catch(e){return 'Your predecessor';}})():null;
   return{ok:true,close:true,promiseMissed:missed,line:'You unload '+(clean+dirty)+'L into the cistern ('+clean+'L clean, '+dirty+'L risky).'+(dirty?' The risky water still needs boiling.':'')+(bearerGone&&status.action==='water_end'?' The trip belonged to '+bFirst+', who is gone — their water is lost with them.':'')+(missed?' The promise was missed; unloading does not earn kept-promise credit.':' You both made the trip and brought the water home.')};
  },
 });
 const traveling=G.travelingWith;
 G.travelingWith=function(){return[...new Set([...traveling.apply(this,arguments),...this.waterFavorCompanions()])];};
 const engaged=G.isEngaged;
 G.isEngaged=function(vid){return this.waterFavorCompanions().includes(vid)||this.waterFavorWaiting(vid)||engaged.apply(this,arguments);};
 const place=G.placePartyAtPlayer;
 G.placePartyAtPlayer=function(){
  for(const vid of this.waterFavorCompanions())this.npcSetNode(vid,this.map.px,this.map.py);
  return place.apply(this,arguments);
 };
 const load=G.load;
 G.load=function(){const ok=load.apply(this,arguments);if(ok)this.migrateWaterFavors();return ok;};
})();
