const fs=require('fs');const D='D:/owtmp/w7/depth/out/';
for(const f of fs.readdirSync(D).filter(f=>/^lab-.*\.json$/.test(f)).sort()){let rows;try{const l=fs.readFileSync(D+f,'utf8').split('\n').find(l=>l.startsWith('{"rows"'));rows=JSON.parse(l).rows;}catch(e){console.log(f,'pending');continue;}
const by={};let err=0;for(const r of rows){if(r.error||r.leftAtStart){err++;continue;}const k='w'+r.wave;const b=by[k]=by[k]||{n:0,dmg:0,won:0,died:0};b.n++;b.dmg+=r.dmg;b.won+=r.won;b.died+=r.died;}
console.log(f.replace('.json','').padEnd(16),'skipped',err,'|',Object.entries(by).sort().map(([k,b])=>k+' '+b.n+'f '+(b.dmg/b.n).toFixed(1)+'hp win '+(100*b.won/b.n).toFixed(0)+'% died '+b.died).join(' | '));}
