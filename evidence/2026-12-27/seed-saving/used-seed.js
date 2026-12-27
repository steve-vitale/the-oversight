const fs=require('fs');const J=p=>JSON.parse(fs.readFileSync(p));
for(const p of ['capable','playloop']){let same=0,used=[],un=[];for(let s=90701;s<=90716;s++){const D='pressure/ss16/'+p;const a=J(`${D}-before-${s}.json`),b=J(`${D}-after-${s}.json`),z=J(`${D}-after-${s}.t61`);
const eq=JSON.stringify(a.residentsByDay)===JSON.stringify(b.residentsByDay)&&a.humanDeaths===b.humanDeaths;const u=z.saved+Object.values(z.spent).reduce((x,y)=>x+y,0);const n=Math.min(a.residentsByDay.length,b.residentsByDay.length);const d=b.residentsByDay.slice(0,n).reduce((x,y)=>x+y,0)-a.residentsByDay.slice(0,n).reduce((x,y)=>x+y,0);
if(eq)same++;(u?used:un).push(s+':'+d+(eq?'=':''))}
console.log(p,'same residents and deaths',same,'\n used seed',used.join(' '),'\n no seed used',un.join(' '))}
