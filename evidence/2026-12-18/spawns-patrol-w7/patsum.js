const fs=require('fs');const B='D:/owtmp/w7/r8/';
for(const c of ['Bnone','Bwide','Pwide']){const A={n:0,patrols:0,out:{},rd:0,days:0,gone:0,goneSelf:0,causes:{},pDead:0,ended:{},vdie:0};
for(const f of fs.readdirSync(B+'q-'+c).filter(f=>f.endsWith('.json'))){const j=JSON.parse(fs.readFileSync(B+'q-'+c+'/'+f));A.n++;A.patrols+=j.patrols||0;for(const[k,v]of Object.entries(j.out||{}))A.out[k]=(A.out[k]||0)+v;A.rd+=j.residentDays||0;A.days+=j.days||0;A.gone+=j.goneInPatrol||0;A.goneSelf+=(j.gone||[]).filter(g=>g[2]==='self').length;A.vdie+=(j.deaths||[]).length;
for(const d of j.allDeaths||[]){if(d[1]==='P'){A.pDead++;continue;}const k=d[1]+':'+(d[2]||'?');A.causes[k]=(A.causes[k]||0)+1;}
const e=(j.row&&j.row.end)||'?';A.ended[e]=(A.ended[e]||0)+1;}
const top=Object.entries(A.causes).sort((a,b)=>b[1]-a[1]).slice(0,14);
console.log(c,'runs',A.n,'days',A.days,'patrols',A.patrols,'resDays',A.rd,'perRun',(A.rd/A.n).toFixed(0),'goneInPatrol',A.gone,'self',A.goneSelf,'vDie',A.vdie,'playerDeaths',A.pDead,'\n  out',JSON.stringify(A.out),'\n  causes',JSON.stringify(top),'\n  ended',JSON.stringify(A.ended));}
