const fs=require('fs');const dir=process.argv[2];
const G={},add=(k,h)=>{const o=G[k]=G[k]||{n:0,kcal:0,work:0};o.n++;o.kcal+=h.kcal;o.work+=h.work;};
let F={kcal:0,days:0},runs=0,tot=0;const castsT={};const holderRuns=[];
const hunger={rd:0,o70:0,a80:0},mw={days:0,full:0,short:0,away:0,shortSum:0};
for(let s=71001;s<=71016;s++){const p=dir+'/'+s+'.json';if(!fs.existsSync(p))continue;const r=JSON.parse(fs.readFileSync(p,'utf8'));runs++;
 const hold=(r.npcHeldDays||{}).hoarders_interest||(r.heldDays||{}).hoarders_interest||0;if(hold)holderRuns.push(s);
 if(!hold){const h=r.foodLedger.hunger;hunger.rd+=h.residentDays||0;hunger.o70+=h.hungerOver70||0;hunger.a80+=h.hungerAtLeast80_versRefused||0;}
 const m=r.mealWhy;for(const k of ['days','full','short','away','shortSum'])mw[k]+=m[k]||0;
 F.kcal+=(r.forage||{}).kcal||0;F.days+=(r.forage||{}).days||0;
 for(const[k,n]of Object.entries(r.gardenObs.casts.by||{}))castsT[k]=(castsT[k]||0)+n;
 for(const h of r.gardenObs.harvests){tot+=h.kcal;add('all',h);add(h.assisted?'magic':'ordinary',h);add((h.assisted?'magic':'ordinary')+' / '+h.by,h);
  add('season '+h.season+' / '+(h.assisted?'magic':'ordinary'),h);add((h.glass?'glass':'open')+' / '+(h.assisted?'magic':'ordinary'),h);
  if(h.assisted)add('magic by '+(h.owner||'?')+' ['+(h.ownerAbs||[]).sort().join('+')+']',h);
  add('v'+h.version+' / '+(h.assisted?'magic':'ordinary'),h);}}
console.log('runs',runs,'holder runs',holderRuns.join(' '),'garden kcal (plot yields at harvest)',Math.round(tot/1000)+'k');
for(const[k,o]of Object.entries(G).sort((a,b)=>b[1].kcal-a[1].kcal))console.log(Math.round(o.kcal/1000)+'k',(o.kcal/tot*100).toFixed(1)+'%','n',o.n,'kcal/harvest',Math.round(o.kcal/o.n),'work-days',o.work.toFixed(1),'kcal/work-day',o.work?Math.round(o.kcal/o.work):'-',' ',k);
console.log('forage: kcal',Math.round(F.kcal/1000)+'k','days',F.days.toFixed(1),'kcal/work-day',Math.round(F.kcal/F.days));
console.log('casts',JSON.stringify(castsT));
console.log('hunger (no-holder runs): resident-days',hunger.rd,'over70',hunger.o70,(hunger.o70/hunger.rd*100).toFixed(1)+'%','at80',hunger.a80,(hunger.a80/hunger.rd*100).toFixed(1)+'%');
console.log('meals (all runs): full',(mw.full/mw.days*100).toFixed(1)+'%','short',(mw.short/mw.days*100).toFixed(1)+'%','away',(mw.away/mw.days*100).toFixed(1)+'%','mean short',Math.round(mw.shortSum/Math.max(1,mw.short)));
