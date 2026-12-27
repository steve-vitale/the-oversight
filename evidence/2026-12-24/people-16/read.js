'use strict'; const fs=require('fs'),D='D:/owtmp/w15/p16',E=require('D:/owtmp/w15/armp/scripts/goals-eval.js');
const sum=v=>v.reduce((a,b)=>a+b,0),S=[];for(let s=86401;s<=86416;s++)S.push(s);
const iv=d=>{const n=d.length,m=sum(d)/n,sd=Math.sqrt(sum(d.map(x=>(x-m)**2))/(n-1)),h=2.131*sd/Math.sqrt(n);return `${m.toFixed(2)} [${(m-h).toFixed(2)}, ${(m+h).toFixed(2)}]`;};
const won=r=>!!r.won||/^table-won/.test(r.runEnd||''),fell=r=>+(!!r.over&&!won(r));
const read=(a,b,s)=>{const p=`${D}/${a}-${b}-${s}`,r=JSON.parse(fs.readFileSync(p+'.json'));r.L=fs.readFileSync(p+'.jsonl','utf8').trim().split('\n').filter(Boolean).map(x=>JSON.parse(x));r.s=s;return r;};
for(const b of['capable','playloop']){const R={};for(const a of['before','after'])R[a]=S.map(s=>read(a,b,s));console.log('\n'+b);
 const P=S.map((_,i)=>[R.before[i],R.after[i]]);
 console.log('resident-days, shared window',iv(P.map(([x,y])=>{const t=E.pairWindow(x,y);return sum(y.residentsByDay.slice(0,t))-sum(x.residentsByDay.slice(0,t));})),'lost Havens',iv(P.map(([x,y])=>fell(y)-fell(x))),'| lost',sum(R.before.map(fell)),sum(R.after.map(fell)),'won',R.before.filter(won).length,R.after.filter(won).length,'people dead',sum(R.before.map(r=>r.humanDeaths)),sum(R.after.map(r=>r.humanDeaths)));
 for(const a of['before','after']){const days=sum(R[a].map(r=>r.day)),st=[],en=[],dn=[];for(const r of R[a])for(const e of r.L){e.s=r.s;if(e.peopleFight)st.push(e);else if(e.fightEnd!=null&&(e.people+e.strangers)>0)en.push(e);else if(e.bearerDown!=null)dn.push(e);}
  const two=st.filter(e=>e.foes>=2),e2=en.filter(e=>e.foes>=2),c=l=>{const o={};for(const e of l)o[e]=(o[e]||0)+1;return JSON.stringify(o);};
  console.log(` ${a}: days ${days}; all fights with people ${st.length} in ${new Set(st.map(e=>e.s)).size} runs ${c(st.map(e=>e.peopleFight))}; with two or more ${two.length} in ${new Set(two.map(e=>e.s)).size} runs, somebody armed ${two.filter(e=>e.armed).length}, friends there ${two.filter(e=>e.friends).length}, days ${two.map(e=>e.day).join(' ')}`);
  console.log(`   ended (two or more) ${c(e2.map(e=>e.fightEnd))}; attackers ${sum(e2.map(e=>e.foes))}: dead ${sum(e2.map(e=>e.dead))}, ran ${sum(e2.map(e=>e.ran))}, gave up ${sum(e2.map(e=>e.gaveUp))}; median rounds ${e2.map(e=>e.round).sort((x,y)=>x-y)[e2.length>>1]}; one attacker ended ${c(en.filter(e=>e.foes<2).map(e=>e.fightEnd))}`);
  const d2=dn.filter(e=>e.fight&&e.fight.foes>=2);console.log(`   bearers down ${dn.length}; in a fight with two or more people ${d2.length} (${(1000*d2.length/days).toFixed(2)} per 1,000 days), with one ${dn.filter(e=>e.fight&&e.fight.foes===1).length}`);}
}
