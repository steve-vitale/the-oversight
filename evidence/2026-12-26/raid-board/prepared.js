// prepared raids: the same Haven, band and bearer in both ways of fighting. node prep.js <board|line> <n>
const K=require('D:/owtmp/w15/base04/scripts/godpath/lib.js'),[,,way,N]=process.argv;
(async()=>{const G=await K.load({seed:90501});K.newRun(G);G.say=()=>{};for(const o of G.state.otherVillages)if(!Array.isArray(o.roster))G.genVillageRoster(o);
const snap=JSON.stringify(G.state),me0=G.villagerId;if(way==='line')G.raidOnBoard=()=>false;
for(const size of [3,4,5,8]){const T={n:0,lost:0,hp:[],me:0,dead:0,hurt:0,theirDead:0,ran:0,knelt:0,rounds:[],stuck:0};
for(let i=0;i<+N;i++){G.state=JSON.parse(snap);G.tbfight=null;G.over=false;G.villagerId=me0;const v=G.state.village,s=G.state.scholar;s.day=40;s.health=100;s.kcal=2200;G.map.px=v.px??4;G.map.py=v.py??4;v.away={};v.health={};G.stockPantry(60000,'t');
const ov=G.state.otherVillages[i%G.state.otherVillages.length],up=ov.roster.filter(p=>p.alive!==false&&p.age>=18);if(up.length<size)continue;const go=up.slice(0,size),fc=G.ensureFaces(ov);fc.champion.name=go[0].name;
G.state.pendingRaidDefense={villageId:ov.id,champion:go[0].name,raiders:go.slice(1).map(p=>p.name.split(' ')[0]),party:go.map(p=>({id:p.id,name:p.name,temperament:p.temperament})),demand:5000,day:40};
const r0=v.roster.slice(),me=G.villagerId;let said=null,rounds=0;const st=G._raidSettle;G._raidSettle=function(a,b,c,t){said=st.apply(this,arguments);T.theirDead+=t.theirDead;T.ran+=t.theirFled;T.knelt+=t.theirKnelt||0;T.hurt+=t.wounded.length;T.dead+=t.dead.length;return said;};
const ret=G.answerRaidDefense('fight');if(way==='board'&&ret!=='board')T.other=(T.other||'')+' '+ret;let n=0,hp=100;
while(G.tbfight&&!G.tbfight.over&&n++<900){const q=G.tbFighter('p');rounds=G.tbfight.round;hp=q.hp;if(!G.tbIsPlayerTurn())break;const t=G.tbfight.fighters.filter(x=>x.kind==='hostile'&&x.alive&&!x.fled).sort((a,b)=>G.fighterDistTo(a,q.mx,q.my)-G.fighterDistTo(b,q.mx,q.my))[0];
if(t&&!q.acted&&G.fighterDistTo(t,q.mx,q.my)<=1)G.tbPlayerStrike(t.key);else if(t&&q.moveLeft>0&&G.fighterDistTo(t,q.mx,q.my)>1){const z=globalThis.Scattering.combat.stepToward(q.mx,q.my,t.mx,t.my,(x,y)=>!G.tbCanOccupy(q,x,y),null,8);if(!z||G.tbPlayerMove(z.x-q.mx,z.y-q.my)===false)G.tbPlayerWait();}else G.tbPlayerWait();}
G._raidSettle=st;T.n++;if(!said)T.stuck++;if(said==='lost')T.lost++;if(G.villagerId!==me||G.over)T.me++;else T.hp.push(Math.round(G.state.scholar.health));T.rounds.push(rounds);}
const m=a=>a.sort((x,y)=>x-y)[a.length>>1];console.log(way,'band',size,JSON.stringify({fights:T.n,lost:T.lost,bearerDied:T.me,medianHealthAfter:m(T.hp),havenDead:T.dead,havenHurt:T.hurt,other:T.other,theirDead:T.theirDead,ran:T.ran,gaveUp:T.knelt,medianRounds:m(T.rounds),mostRounds:Math.max(...T.rounds),notSettled:T.stuck}));}
process.exit();})();
