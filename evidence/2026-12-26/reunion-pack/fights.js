// fights.js <before|after> <spread|tight> <from> <to>: the Reunion against a late-run bearer with three of Haven's people
const R=process.cwd()+'/scripts/',K=require(R+'godpath/lib.js'),F=require(R+'lib/fight-fixture'),B=require(R+'lib/fight-choice-bot');
const [arm,form,lo,hi]=[process.argv[2],process.argv[3],+process.argv[4],+process.argv[5]];
(async()=>{const G=await K.load({seed:1});if(arm==='before')G.data.monsterBehaviors.behaviors.reunion.preTurnHooks=['sigReunion'];
for(let s=lo;s<=hi;s++){Math.random=K.H.mulberry32(s*7919);let mf=null;try{mf=F.meet(G,'reunion',{i:s%8,known:s%4<2,late:true,party:3});}catch(e){console.log(JSON.stringify({s,err:e.message}));continue;}
 if(!mf){console.log(JSON.stringify({s,none:1}));continue;}
 const f=G.tbfight,side=f.fighters.filter(o=>o.kind!=='monster'),mon=f.fighters.filter(o=>o.kind==='monster'),n=G.tbGridMax?G.tbGridMax():8;
 const apart=form==='spread'?(s%2?side[0]:side[side.length-1]):null,rest=side.filter(o=>o!==apart),cheb=(o,x,y)=>Math.max(Math.abs(o.mx-x),Math.abs(o.my-y));
 // put everybody on free ground: the others together, the one apart three or more off
 const base=rest[0],place=(o,ok)=>{let best=null;for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){if(!G.tbCanOccupy(o,x,y))continue;const v=ok(x,y);if(v!=null&&(!best||v<best[0]))best=[v,x,y];}if(best){o.mx=best[1];o.my=best[2];}return!!best;};
 for(const o of rest.slice(1))place(o,(x,y)=>{const d=cheb(base,x,y);return d>=1&&d<=2?d:null;});
 let set=true;if(apart)set=place(apart,(x,y)=>{const d=Math.min(...rest.map(r=>cheb(r,x,y)));return d>=3?d:null;});
 const iso0=G.tbIsolatedFighter();const p=side[0],hp0=p.hp;let foc=0,focRounds=0,seen={},hurt={};const turn=G.tbMonsterTurn;G.tbMonsterTurn=function(m){const r=turn.apply(this,arguments);if(m.packFocusKey){foc++;}return r;};
 const dmg=G.tbDamage;G.tbDamage=function(k){const o=this.tbFighter(k),h=o&&o.hp,r=dmg.apply(this,arguments);if(o)hurt[k]=(hurt[k]||0)+Math.max(0,h-Math.max(0,o.hp));return r;};
 const st=B.state({committed:!!process.env.STAY});B.drive(G,st);G.tbMonsterTurn=turn;G.tbDamage=dmg;
 const down=o=>!o.alive&&!o.fled;
 console.log(JSON.stringify({s,n:mon.length,side:side.length,set,iso:iso0&&iso0.key,who:apart&&apart.key,rounds:f.round,over:!!f.over,you:down(p)?'down':p.fled?'ran':'stood',hp:Math.max(0,p.hp),hp0,help:side.slice(1).filter(down).length,apartDown:apart?down(apart):null,ran:side.slice(1).filter(o=>o.fled).length,mdown:mon.filter(down).length,foc,hurtYou:hurt.p||0,hurtAll:Object.keys(hurt).filter(k=>side.some(o=>o.key===k)).reduce((a,k)=>a+hurt[k],0)}));}
})();
