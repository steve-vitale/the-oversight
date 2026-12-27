const fs=require('fs');const rd=(r,p,s)=>JSON.parse(fs.readFileSync(`rT/${r}-${p}-${s}.json`));
const sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/Math.max(1,a.length);let g=1;const rnd=()=>{g=(g*16807)%2147483647;return g/2147483647};
const ci=d=>{g=20261226;const m=[];for(let i=0;i<2000;i++)m.push(mean(d.map(()=>d[Math.floor(rnd()*d.length)])));m.sort((x,y)=>x-y);return[m[50],m[1949]]};
const last=r=>r.rows[r.rows.length-1];const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
for(const p of ['capable','playloop']){const P=[];for(let s=727401;s<=727416;s++){const a=rd('za',p,s),b=rd('zb',p,s);P.push([a,b,Math.min(last(a).day,last(b).day),s]);}
const at=(r,T)=>r.rows.filter(x=>x.day<=T);
const M={pantryMean:(r,T)=>mean(at(r,T).map(x=>x.pantry)),pantryPerRes:(r,T)=>mean(at(r,T).map(x=>x.pantry/Math.max(1,x.res))),pantryDay30:(r,T)=>(at(r,30).pop()).pantry,pantryDay60:(r,T)=>(at(r,60).pop()).pantry,pantryEnd:(r,T)=>at(r,T).pop().pantry,
work:(r,T)=>mean(at(r,T).map(x=>x.produced)),workPerRes:(r,T)=>sum(at(r,T).map(x=>x.produced))/sum(at(r,T).map(x=>x.res)),socThemEnd:(r,T)=>at(r,T).pop().socialThem/at(r,T).pop().res,socThemPerResDay:(r,T)=>at(r,T).pop().socialThem/sum(at(r,T).map(x=>x.res)),talksT:(r,T)=>at(r,T).pop().talks};
console.log('\n'+p);for(const[n,f]of Object.entries(M)){const a=P.map(q=>f(q[0],q[2])),b=P.map(q=>f(q[1],q[2])),d=a.map((x,i)=>b[i]-x),c=ci(d);console.log(n.padEnd(18),mean(a).toFixed(2),mean(b).toFixed(2),'diff',mean(d).toFixed(2),c.map(x=>x.toFixed(2)).join('..'),'median',med(d).toFixed(2),'up',d.filter(x=>x>0).length,/pantryMean|^work$/.test(n)?d.map(x=>Math.round(x/1000)).join(' '):'');}
console.log('first day differing',P.map(q=>{for(let i=0;i<q[0].rows.length;i++)if(JSON.stringify(q[0].rows[i])!==JSON.stringify(q[1].rows[i]))return q[0].rows[i].day}).join(' '));}
