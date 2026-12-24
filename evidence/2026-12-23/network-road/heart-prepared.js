// PREPARED: heart2.js <seed> <subclass|none> <melee,ranged> <blades> : the heart in repeated assaults (a night between), fight-choice bot
const R=process.env.ROOT||'D:/owtmp/w14/treeB';const K=require(R+'/scripts/godpath/lib.js');const FB=require(R+'/scripts/lib/fight-choice-bot');const L=(...a)=>require('fs').writeSync(1,a.join(' ')+'\n');
const [seed,sub,wp,blades]=[+process.argv[2],process.argv[3],process.argv[4],+process.argv[5]||28];
// a competent hand on the same card: cover when a blow lands next, else the best ability once each, else strike or shoot the one closest to falling, else walk to it
function drv(G,v,p,st){const ch=v.choices,sc=v.scene||{},you=sc.you||{};if(process.env.SHOW&&!st.shown){st.shown=1;L(ch.map(c=>c.id+' = '+c.label+' | '+(c.promise||c.sub||c.desc||'').slice(0,90)).join('\n'))}
 st.t=st.t||{};const once=(c,k)=>{if(!c)return false;const kk=p.key+':'+G.tbfight.round+':'+(k||c.id);if(st.t[kk])return false;st.t[kk]=1;G.fightChoose(c.id);return true};
 const lands=(sc.foes||[]).some(f=>f.tell&&f.tell.landsNext);const low=you.hp<you.maxHp*.3;
 if(p.acted){if(lands&&once(ch.find(c=>/^move:cover/.test(c.id)),'cv'))return;const e=ch.find(c=>/^end:/.test(c.id));return e?G.fightChoose(e.id):0}
 if(low&&(once(ch.find(c=>/^act:(mend|heal|ability:.*(mend|heal|touch|second_wind))/.test(c.id)))))return;
 const ab=ch.filter(c=>/^act:ability:/.test(c.id)&&!/read_|calm|flee|walk_in|scream/.test(c.id));
 for(const c of ab){const k='ab'+c.id.split(':')[2];if((st.t[k]||0)<3){st.t[k]=(st.t[k]||0)+1;const b=JSON.stringify([p.acted,G.tbfight&&G.tbfight.round]);G.fightChoose(c.id);if(!G.tbfight||G.tbfight.over||JSON.stringify([p.acted,G.tbfight.round])!==b)return}}
 const foes=(sc.foes||[]);const LK={unhurt:1,hurt:.82,'badly hurt':.55,staggering:.27,'nearly down':.07};const w=c=>{const f=foes.find(x=>c.id.includes(':'+x.key));return f?(f.hp!=null?f.hp/9e3:LK[f.look]||1)+(/heart/i.test(f.name)?0:-.5):2};
 const hit=ch.filter(c=>/^act:(strike|shoot|fire|attack|throw)/.test(c.id)).sort((a,b)=>w(a)-w(b))[0];if(hit&&once(hit,'hit'))return;
 if(once(ch.find(c=>/^act:(draw|switch|equip|weapon|nock)/.test(c.id)),'dr'))return;
 const mv=ch.find(c=>/^move:(close|toward)/.test(c.id));if(mv&&once(mv,'mv'+(p.mx+','+p.my)))return;
 const e=ch.find(c=>/^end:/.test(c.id));if(e)G.fightChoose(e.id)}
(async()=>{const G=await K.load({seed,narration:true});K.newRun(G);const s=G.state.scholar,pg=G.progState();G.state.systemArrived=true;s.day=150;G.state.worldMonsters=[];
const P=G.data.godpaths.paths;let def=null;for(const k in P)if(P[k].subclasses&&P[k].subclasses[sub])def=P[k].subclasses[sub];
if(def){K.openSlots(G,8);for(const id of [def.payoff].concat(def.enablers||[]))try{K.giveAbility(G,id)}catch(e){L('no',id,e.message)}try{G.checkPlayerGodhoodAscension()}catch(e){}}
const it=id=>G.data.items.find(i=>i.id===id);const mk=(id,u)=>({itemId:id,material:it(id).class==='ammo'?id:undefined,name:it(id).name,units:u||1,unit:'piece',kg:it(id).kg||.5,kcalEach:0});
const [m,r]=wp.split(',');for(const id of [m,r,'worldroot_plate'])if(id&&it(id))s.inventory.push(mk(id));s.inventory.push(mk('arrow',80));s.equipped={melee:{itemId:m,name:it(m).name},torso:{itemId:'worldroot_plate',name:it('worldroot_plate').name}};if(r)s.equipped.ranged={itemId:r,name:it(r).name};
G.state.titans={omens:{},musters:{},slain:{herald:true,nielsen:true,finale:true},cast:{herald:'herald',apocalypse:'finale'},campaigns:{}};pg.overtime=3;G.networkSummon();const c=G.networkCampaign();c.idx=8;c.started=true;c.cleared=G.networkNodes().slice(0,8).map(n=>n.id);G.worldMonsters().filter(w=>w.networkNode&&w.networkNode!=='heart').forEach(w=>G.removeWorldMonster(w));
G.state.titans.musters.the_network={allies:Array.from({length:blades},(_,i)=>({villageId:'x'+i%6,vid:'b'+i,name:'Blade '+i,hp:100,wbonus:4,varmor:10,packKcal:9e4})),haven:[],day:150,outfitted:{}};
const t=c.tiles.heart,me=s.id;let as=0;const row=[];
while(!c.done&&!c.lost&&as<12){as++;G.map.px=t.x;G.map.py=t.y;s.mx=1;s.my=4;s.health=G.maxHealth();s.kcal=2800;const died=G.state.scholar!==s;
 G.startCombat('network_heart');const f=G.tbfight;if(!f||f.over){row.push('refused');break}
 const st=FB.state({committed:true}),tot=()=>f.fighters.filter(x=>x.kind==='monster').reduce((a,x)=>a+Math.max(0,x.alive?x.hp:0),0);const a0=tot(),b0=f.fighters.filter(x=>x.kind==='ally').length;let n=0,low=999,mine=0;const used={};const FC=G.fightChoose;G.fightChoose=function(id){const h0=tot();const k=id.split(':').slice(0,id.startsWith('act:ability')?3:2).join(':');used[k]=(used[k]||0)+1;const o=f.sigW5PDmg||0;const z=FC.apply(this,arguments);if(/^act:/.test(id))mine+=Math.max(0,(f.sigW5PDmg||0)-o);return z};
 while(G.tbfight&&!f.over&&n++<3000){if(!G.tbIsPlayerTurn()){G.tbAdvance();continue}const v=G.fightChoices();if(!v||!v.mine)break;low=Math.min(low,G.state.scholar.health);const h=f.fighters.find(x=>x.fiCountdown>0);const p=G.tbFighter('p');const look=()=>JSON.stringify([f.round,p.moveLeft,p.acted,p.mx,p.my]);const b=look();const feed=v.choices.find(c=>/Feed/.test(c.label));
  // HAND: greedy = name nothing, whenever offered (the first series); late = the same, only on the last round; trifle = on the last round, the first thing that is not yours; gives = on the last round, the thing of yours it can best spare
  const H=process.env.HAND||'greedy';let fid=feed&&feed.id;if(feed&&H==='gives'){const o=(feed.options||[]).filter(x=>x.matters);const rk=x=>/worn:acc/.test(x.id)?1:/worn:/.test(x.id)?3:/memories/.test(x.id)?2:0;o.sort((a,b)=>rk(a)-rk(b));if(o[0])fid=o[0].id}
  if(feed&&H==='trifle'){const o=(feed.options||[]).filter(x=>!x.matters);if(o[0])fid=o[0].id}
  if(feed&&h&&!p.acted&&(H==='greedy'||h.fiCountdown<=1)){const z=G.fightChoose(fid);used['FED '+fid.split(':').slice(2).join(':')]=(used['FED '+fid.split(':').slice(2).join(':')]||0)+1}else if(process.env.DRV!=='fb')drv(G,v,p,st);else{try{FB.turn(G,st)}catch(e){L('FB',e.message)}}
  if(!f.over&&G.tbfight&&G.tbIsPlayerTurn()&&look()===b){const e=(G.fightChoices().choices||[]).find(c=>/^end:/.test(c.id));if(e)G.fightChoose(e.id);else G.tbPlayerWait()}}
 G.fightChoose=FC;row.push({r:f.round,res:f.result,dealt:a0-tot(),mine,of:a0,b0,left:G.campaignSurvivors('the_network'),you:Math.round(s.health),used:process.argv[6]?used:undefined});
 if(G.state.scholar.name&&f.result==='lost'){row.push('bearer died');break}
 s.day++;const mu=G.state.titans.musters.the_network;if(mu){try{G._titanTest.titanMusterUpkeep(s.day)}catch(e){L('up',e.message)}}try{G._titanTest.titanMend&&G._titanTest.titanMend()}catch(e){}}
L('HEART',seed,sub,wp,'maxhp',Math.round(G.maxHealth()),c.done?'FALLEN':c.lost?'LOST':'held','assaults',as,JSON.stringify(row));process.exit(0)})().catch(e=>{L(e.stack);process.exit(1)})
