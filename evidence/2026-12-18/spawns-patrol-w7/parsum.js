const fs=require('fs');const D='D:/owtmp/w7/r8/par/';
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.json')).sort()){let rows;try{const l=fs.readFileSync(D+f,'utf8').split('\n').find(l=>l.startsWith('{"rows"'));rows=JSON.parse(l).rows;}catch(e){console.log(f,'unreadable',e.message);continue;}
const by={};for(const r of rows){if(r.error||r.leftAtStart)continue;const k='w'+r.wave;const b=by[k]=by[k]||{n:0,dmg:0,won:0,died:0,rounds:0,al:0};b.n++;b.dmg+=r.dmg;b.won+=r.won;b.died+=r.died;b.rounds+=r.rounds;b.al+=r.alliesLost||0;}
const tot=Object.values(by).reduce((a,b)=>({n:a.n+b.n,dmg:a.dmg+b.dmg,died:a.died+b.died,won:a.won+b.won}),{n:0,dmg:0,died:0,won:0});
console.log(f.replace('.json','').padEnd(28),'fights',tot.n,'HP lost/fight',(tot.dmg/tot.n).toFixed(1),'won',tot.won,'died',tot.died,'|',Object.entries(by).sort().map(([k,b])=>k+' '+b.n+'f '+(b.dmg/b.n).toFixed(1)+'hp won'+b.won+' died'+b.died+' alLost'+b.al).join(' | '));}
