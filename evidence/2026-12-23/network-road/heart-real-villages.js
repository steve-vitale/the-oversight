// late.js <seed> <day> <node|march|heart> : a REAL village grown by capable to <day>, then a prepared Network.
const L=(...a)=>require('fs').writeSync(1,a.join(' ')+'\n');
const R=process.env.ROOT||'D:/owtmp/w14/gap/bx';
const {runComparison,POLICY_REGISTRY}=require(R+'/scripts/sweep-compare');
const FB=require(R+'/scripts/lib/fight-choice-bot');const fs=require('fs');
const [seed,D,mode]=[+process.argv[2],+process.argv[3],process.argv[4]||'heart'];
const base=POLICY_REGISTRY.capable;let done=false;
class Stop extends Error{}
function kit(G){const s=G.state.scholar;return {hp:s.health,max:G.maxHealth&&G.maxHealth(),eq:Object.values(s.equipped||{}).filter(Boolean).map(e=>e.itemId||e.name),ab:(s.abilities||[]).map(a=>a.id||a).slice(0,12),kcal:s.kcal,roster:G.state.village.roster.length}}
function prep(G){const pg=G.progState(),st=G.state.titans=G.state.titans||{omens:{},musters:{},slain:{},cast:null};
 pg.overtime=3;st.slain=Object.assign(st.slain||{},{herald:true,nielsen:true,finale:true});st.musters={};
 for(const t of['herald','nielsen','finale']){try{G.titanReleaseCommitted(t)}catch(e){}}
 G.networkSummon();const said=[];const o=G.say;G.say=function(m){said.push(String(m));return o.apply(this,arguments)};
 const rd=G.titanCallReadiness('the_network');G.soundTitanCall('the_network');if(G.titanCommitOwn('the_network')==='confirm')G.titanCommitOwn('the_network');G.say=o;
 const m=st.musters.the_network||(st.musters.the_network={allies:[],haven:[],day:G.state.scholar.day,outfitted:{}});
 const real={allies:m.allies.length,haven:G.titanHavenBlades(m).length,need:G.titanNeed('the_network'),region:G.titanRegionFighters(),links:(G.hierarchyState()||[]).filter(l=>l.status==='active').length,rd:rd&&{t:rd.total,a:rd.alliesProj}};
 let i=0;while(m.allies.length+G.titanHavenBlades(m).length<20&&i<30){const b=m.allies.length?m.allies[i%Math.max(1,real.allies)]:null;m.allies.push(Object.assign({},b||{hp:100,outfitted:[],gearValue:0,wbonus:3,varmor:3},{villageId:'prep'+i,vid:'prep'+i,name:'Ally '+i}));i++}
 real.topup=i;real.said=said.filter(x=>/—|REFUSE|answers/.test(x)).slice(0,8).map(x=>x.slice(0,140));return real}
function fight(G,mid,log){const s=G.state.scholar;G.startCombat(mid);const f=G.tbfight;if(!f||f.over)return{refused:true};
 const st=FB.state({committed:true,weapons:null});let n=0,last=-1;const seen=new Set();const start=f.fighters.filter(x=>x.kind==='monster').reduce((t,m)=>t+m.hp,0);const al=f.fighters.filter(x=>x.kind==='ally').length;
 const inP=G.fightInPlace();let fed=0,cds=0,turns=0;
 while(G.tbfight&&!G.tbfight.over&&n++<2500){if(!G.tbIsPlayerTurn()){G.tbAdvance();continue}
  const v=G.fightChoices();if(!v||!v.mine)break;const h=f.fighters.find(x=>x.kind==='monster'&&x.fiCountdown>0);
  if(f.round!==last){last=f.round;turns++;const sc=v.scene||{};if(h)cds++;if(log)L('R'+f.round,'you',sc.you&&sc.you.hp,'foes',(sc.foes||[]).map(x=>x.name+' '+(x.look||x.hp)+(x.tell?' ['+String(x.tell.phase||x.tell.line||'').slice(0,60)+(x.tell.landsNext?' NEXT':'')+']':'')).join('; '),'blades',f.fighters.filter(x=>x.kind==='ally'&&x.alive&&!x.fled).length,'signs',(sc.signs||[]).join(' | '),'|',v.choices.map(c=>c.label).join(' / ').slice(0,200))}
  const feed=v.choices.find(c=>/^act:sig:.*(Feed|Sacrifice)/i.test(c.id)||/Feed/.test(c.label));
  const look=()=>JSON.stringify([f.round,(G.tbFighter('p')||{}).moveLeft,(G.tbFighter('p')||{}).acted,(G.tbFighter('p')||{}).mx,(G.tbFighter('p')||{}).my]);const b=look();
  if(feed&&h&&!(G.tbFighter('p')||{}).acted){G.fightChoose(feed.id);fed++}else{try{FB.turn(G,st)}catch(e){L('FB',e.message);}}
  if(G.tbfight&&!G.tbfight.over&&G.tbIsPlayerTurn()&&look()===b){const w=G.fightChoices();const e=(w.choices||[]).find(c=>/^end:/.test(c.id));if(e)G.fightChoose(e.id);else G.tbPlayerWait()}
 }
 const end=f.fighters.filter(x=>x.kind==='monster').reduce((t,m)=>t+Math.max(0,m.alive?m.hp:0),0);
 return{inPlace:inP,rounds:f.round,result:f.result,dealt:start-end,of:start,allies:al,left:f.fighters.filter(x=>x.kind==='ally'&&x.alive).length,you:s.health,fed,cds,over:!!G.over}}

// march: each day either rest (the run's own day goes on) or face the next node
let P0=null,fights=0,rests=0,T0=null;
const REST=+(process.env.REST==null?85:process.env.REST),SPAN=+(process.env.SPAN||60);
function meanHp(G){const m=G.state.titans.musters.the_network;if(!m)return 0;const h=(m.allies||[]).map(a=>a.hp==null?100:a.hp).concat(G.titanHavenBlades(m).map(x=>(G.state.village.health||{})[x.vid]??100));return h.length?Math.round(h.reduce((t,x)=>t+x,0)/h.length):0}
function fin(G,why){const c=G.networkCampaign();L('END',seed,mode,'rest<'+REST,why,c.done?'FALLEN':c.lost?'LOST':'at '+(G.networkCurrentNode()||{}).id,'cleared',c.cleared.length,'fights',fights,'days',G.state.scholar.day-T0,'blades',G.campaignSurvivors('the_network'),'over',!!G.over);process.exit(0)}
POLICY_REGISTRY.late=Object.assign({},base,{id:'late',daily(G,ctx){const s=G.state.scholar;
 try{
 if(!P0&&s.day>=D&&!(G.tbfight&&!G.tbfight.over)&&!G.state.activeContest){if(process.env.RESTHP!=null)G.data.titans._camp.restHp=+process.env.RESTHP;const real=prep(G);if(process.env.KITTED){const it=id=>G.data.items.find(i=>i.id===id);const mk=(id,u)=>({itemId:id,material:it(id).class==='ammo'?id:undefined,name:it(id).name,units:u||1,unit:'piece',kg:it(id).kg||0.5,kcalEach:0});for(const id of process.env.KITTED.split(','))s.inventory.push(mk(id));s.inventory.push(mk('arrow',60));const [m,r]=process.env.KITTED.split(',');s.equipped=Object.assign({},s.equipped,{melee:{itemId:m,name:it(m).name}},r?{ranged:{itemId:r,name:it(r).name}}:{});s.health=G.maxHealth();s.kcal=2800;L('KITTED (prepared)',process.env.KITTED)}P0=1;T0=s.day;L('KIT',JSON.stringify(kit(G)));L('MUSTER',JSON.stringify(real));
  if(mode==='heart'){const c=G.networkCampaign();c.idx=8;c.started=true;c.cleared=G.networkNodes().slice(0,8).map(n=>n.id);G.worldMonsters().filter(w=>w.networkNode&&w.networkNode!=='heart').forEach(w=>G.removeWorldMonster(w))}}
 if(P0&&!(G.tbfight&&!G.tbfight.over)&&!G.state.activeContest){const c=G.networkCampaign();if(c.done||c.lost||G.over)fin(G,'done');if(s.day>T0+SPAN)fin(G,'time');
  const mx=G.maxHealth(),hp=meanHp(G);{const lc=((G.state.titans.musters.the_network||{}).lastCamp)||{};if(mode==='march'||fights)L('  camp',s.day,'hp',hp,'blades',G.campaignSurvivors('the_network'),'share',lc.share,'hungry',lc.hungry)}
  if((hp>=REST||c.stuck>12)&&s.health>=mx*0.7){c.stuck=0;const nd=G.networkCurrentNode(),t=c.tiles[nd.id];const px=G.map.px,py=G.map.py,ox=s.mx,oy=s.my;G.map.px=t.x;G.map.py=t.y;s.mx=1;s.my=4;
   const r=fight(G,nd.monster,process.argv[5]&&fights===0);fights++;L('day',s.day,nd.id,'hp',hp,JSON.stringify(r),'->',G.campaignSurvivors('the_network'),'hp',meanHp(G));if(r.refused||c.done||c.lost||G.over)fin(G,r.refused?'refused':'done');
   G.map.px=px;G.map.py=py;s.mx=ox;s.my=oy}else c.stuck=(c.stuck||0)+1}
 }catch(e){L('ERR',e.stack);process.exit(1)}
 return base.daily(G,ctx)}});
runComparison({label:'late',seeds:[seed],policies:['late'],days:D+SPAN+10}).then(r=>{L('run ended before day',D,JSON.stringify((r.runs||[]).map(x=>x.endReason)));process.exit(0)});
