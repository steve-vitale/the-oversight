const fs=require('fs');const D='D:/owtmp/w7/r8/fx/';
const how=f=>/standoffStrike/.test(f.by)?'strike':/standoffTryLeave|standoffWalk|standoffMove/.test(f.by)?'caught':/heldAct|handleHeld/.test(f.by)?'held':/monsterTurn|cellInteract/.test(f.by)?'walkedIn':/Raid|raid/.test(f.by)?'raid':/arena|Contest|contest/i.test(f.by)?'contest':(f.atHaven?'haven':'other:'+f.by.split('<').slice(0,2).join('<'));
const cfgs=process.argv[2]?process.argv[2].split(','):['b9f','r390','d62','e1a','b3b','c8ce','H','tip','tipNoFS','tipWide','tipNoStep','tipNoKit'];
const seeds=process.argv[3]?process.argv[3].split(',').map(Number):null;
const detail=process.env.DETAIL;
for(const c of cfgs){const A={runs:0,n:0,lost:0,toP:0,hitsP:0,mT:0,toAl:0,allies:0,solo:0,soloLost:0,by:{},wave:{},res:{},fs:0};
for(const f of fs.readdirSync(D).filter(f=>f.startsWith(c+'-')&&f.endsWith('.json'))){const s=+f.match(/-(\d+)\.json/)[1];if(seeds&&!seeds.includes(s))continue;const j=JSON.parse(fs.readFileSync(D+f));A.runs++;A.fs+=(j.ctx.plFirstStrikes||0);
for(const x of j.fights){A.n++;A.lost+=x.lost||0;A.toP+=x.toP;A.hitsP+=x.hitsP;A.mT+=x.mTurns;A.toAl+=x.toAllies;A.allies+=x.allies;if(!x.allies){A.solo++;A.soloLost+=x.lost||0;}
const h=how(x);(A.by[h]=A.by[h]||[0,0,0]);A.by[h][0]++;A.by[h][1]+=x.lost||0;A.by[h][2]+=x.toAllies;const w='w'+(x.wave||'?');(A.wave[w]=A.wave[w]||[0,0]);A.wave[w][0]++;A.wave[w][1]+=x.lost||0;A.res[x.result]=(A.res[x.result]||0)+1;
if(detail)console.log(c,s,x.d,x.mid,'w'+x.wave,'al',x.allies,'lost',x.lost,'toP',x.toP,'hits',x.hitsP,'mT',x.mTurns,'toAl',x.toAllies,x.result,h);}}
if(!A.n){console.log(c,'no data');continue;}
const r=(a,b)=>(a/Math.max(1,b)).toFixed(1);
console.log(c.padEnd(9),'runs',A.runs,'fights',A.n,'(',r(A.n,A.runs),'/run) lost/fight',r(A.lost,A.n),'toP/fight',r(A.toP,A.n),'hitsP/monTurn',(A.hitsP/Math.max(1,A.mT)).toFixed(2),'toAllies/fight',r(A.toAl,A.n),'allies/fight',r(A.allies,A.n),'solo',A.solo,'soloLost/f',r(A.soloLost,A.solo),'firstStrikes',A.fs);
console.log('   by start',Object.entries(A.by).map(([k,v])=>k+' '+v[0]+'f '+r(v[1],v[0])+'hp/f al'+r(v[2],v[0])).join(' | '));
console.log('   by wave',Object.entries(A.wave).sort().map(([k,v])=>k+' '+v[0]+'f '+r(v[1],v[0])).join(' | '),' results',JSON.stringify(A.res));}
