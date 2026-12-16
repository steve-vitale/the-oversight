const fs=require('fs');
const load=f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l));
const A=load(process.argv[2]),B=load(process.argv[3]);
const key=r=>r.policy+'|'+r.arm+'|'+r.seed;const mb=Object.fromEntries(B.map(r=>[key(r),r]));
const lost=r=>!!(r.communityLost||r.over);
const g={};
for(const a of A){const b=mb[key(a)];if(!b)continue;const k=a.policy+'|'+a.arm;g[k]=g[k]||{n:0,lostA:0,lostB:0,aOnly:0,bOnly:0,rdA:0,rdB:0};const x=g[k];x.n++;x.lostA+=lost(a);x.lostB+=lost(b);if(lost(a)&&!lost(b))x.aOnly++;if(lost(b)&&!lost(a))x.bOnly++;x.rdA+=a.residentDays;x.rdB+=b.residentDays;}
for(const [k,x] of Object.entries(g))console.log(k.padEnd(22),'n',x.n,'lost mine',x.lostA,'head',x.lostB,'disc mine-only',x.aOnly,'head-only',x.bOnly,'resDays mine',Math.round(x.rdA/x.n),'head',Math.round(x.rdB/x.n));
