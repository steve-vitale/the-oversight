// node read.js <out folder>: the registered read-out, in its order
const fs=require('fs'),O=process.argv[2],R=(a,b,s)=>{try{const t=`${O}/${a}-${b}-${s}`;return {j:JSON.parse(fs.readFileSync(t+'.json')),h:JSON.parse(fs.readFileSync(t+'.hearth','utf8').trim().split('\n').pop())};}catch(e){return null;}};
let q=1;const rnd=()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};
const seeds=[...Array(16)].map((_,i)=>718001+i),bots=['playloop','capable'],lost=j=>!!(j.communityLost||j.famineLost);
const vals=h=>h.refused.map(r=>r.start!=null?Math.max(0,r.start-r.end):r.dmg);let exposed=0,all=0,left=[];const rows=[];
console.log('pair             refused health largest cuts over100 | after: refused over100 rose | runEnd b/a | shared days, resident-days b a d');
for(const b of bots)for(const s of seeds){const x=R('before',b,s),y=R('after',b,s);if(!x)continue;all++;const v=vals(x.h),e=x.h.refused.length>0;if(e)exposed++;
 let t=`${b} ${s} ${e?'*':' '} ${v.length} ${v.reduce((a,c)=>a+c,0)} ${Math.max(0,...v)} ${x.h.cuts.length} ${Object.keys(x.h.holders).length}(${Object.values(x.h.holders).reduce((a,c)=>a+c,0)}d)`;
 if(y){for(const r of y.h.refused)left.push([b,s,r]);const n=Math.min(x.j.residentsByDay.length,y.j.residentsByDay.length),S=j=>j.residentsByDay.slice(0,n).reduce((a,c)=>a+c,0);
  rows.push({b,s,e,d:S(y.j)-S(x.j),lb:lost(x.j),la:lost(y.j),db:x.j.humanDeaths,da:y.j.humanDeaths,wb:!!x.j.won,wa:!!y.j.won,mb:(x.j.deathCauses||{}).monster||0,ma:(y.j.deathCauses||{}).monster||0,n});
  t+=` | ${y.h.refused.length} ${Object.keys(y.h.holders).length} cuts ${y.h.cuts.length} | ${x.j.runEnd}/${y.j.runEnd} | ${n} ${S(x.j)} ${S(y.j)} ${S(y.j)-S(x.j)}`;}
 console.log(t);}
console.log(`\nexposed ${exposed} of ${all}; refusals left after: ${left.length}`);for(const l of left)console.log(JSON.stringify(l));
const ci=(rs,f)=>{const by={};for(const r of rs)(by[r.s]=by[r.s]||[]).push(f(r));const k=Object.values(by).map(a=>a.reduce((x,y)=>x+y,0)),t=[];for(let i=0;i<2000;i++){let z=0;for(let n=0;n<k.length;n++)z+=k[Math.floor(rnd()*k.length)];t.push(z);}t.sort((a,b)=>a-b);return `${k.reduce((a,c)=>a+c,0)} [${t[49]}, ${t[1949]}]`;};
for(const [n,f] of [['both',()=>1],['playloop',r=>r.b==='playloop'],['capable',r=>r.b==='capable']]){const r=rows.filter(f);if(!r.length)continue;const u=k=>r.reduce((a,c)=>a+ +c[k],0);
 console.log(`${n}: ${r.length} pairs; resident-days after-before ${ci(r,x=>x.d)}; lost ${u('lb')}->${u('la')} diff ${ci(r,x=>x.la-x.lb)}; deaths ${u('db')}->${u('da')}, by monsters ${u('mb')}->${u('ma')}; wins ${u('wb')}->${u('wa')}; same end in ${r.filter(x=>x.d===0&&x.da===x.db).length}`);}
