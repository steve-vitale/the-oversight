const fs=require('fs');const dir=process.argv[2];const rows=[];
const med=a=>{a=a.filter(x=>x!=null).sort((x,y)=>x-y);return a.length?a[(a.length-1)>>1]:null};
for(let s=71001;s<=71016;s++){const p=dir+'/'+s+'.json';if(!fs.existsSync(p))continue;const r=JSON.parse(fs.readFileSync(p,'utf8'));
 const holder=(r.npcHeldDays||{}).hoarders_interest||(r.heldDays||{}).hoarders_interest||0;if(holder)continue;
 const f=r.foodLedger,st=r.stock;const I={},O={};const a=(o,k,n)=>o[k]=(o[k]||0)+n;
 for(const[k,n]of Object.entries(st)){const task=k.includes(':')?k.split(':')[0]:null,name=task?k.slice(task.length+1):k;
  if(/Garden harvest/.test(name))a(I,'garden',n);
  else if(/Hoarder/.test(name))a(I,'hoarders interest',n);
  else if(task)a(I,'assigned duty (forage/fish/hunt)',n);
  else if(/^(Foraged food|Fish catch|Game meat)$/.test(name))a(I,"villagers' own food trips",n);
  else if(/Expedition haul/.test(name))a(I,'bearer: expedition haul',n);
  else if(/Aid|aid|Trial feast|cache|Thornfield/.test(name))a(I,'aid/gifts/quests',n);
  else if(/leftovers/i.test(name))a(I,'meal leftovers returned',n);
  else a(I,'other stocked ('+name+')',n);}
 for(const[k,n]of Object.entries(f.in)){if(k.startsWith('stock:'))continue;const c=k.slice(7);
  if(/harvestGarden/.test(c))a(I,'garden',n);else if(/returnToVillage/.test(c))a(I,'bearer: pack put down at Haven',n);
  else if(/counterHandsTurn|putAwayFinished/.test(c))a(I,'counter: carcasses made food',n);
  else if(/linkTick|_payHeadliner|_cxWinnerShare|weregild/.test(c))a(I,'links/trade/contests',n);
  else a(I,'other direct ('+c.split('<-')[0]+')',n);}
 for(const[k,n]of Object.entries(f.out)){
  const g=/villagerMealDay/.test(k)?"residents' meals":/packKcal/.test(k)?'packed for trips away':/villageMeal/.test(k)?"bearer's meal":/sweepSpoiled/.test(k)?'spoilage':/raidCheck|commonsRaid|raidPillage/.test(k)?'raids/theft':/titan/.test(k)?'titan camp':/feedIt/.test(k)?'feeding (Feed it)':/answerBeg|aidVillage|AidBeg|visitorInteract|villageDeal|answerSystemFavor|proposeAlliance|answerAccord|feastBundle|_wfPay|winPlanBonds|answerStageChoice|answerGlobalChoice/.test(k)?'given/paid out':/objTick/.test(k)?"villagers' objectives":'other ('+k.split('<-')[0]+')';
  a(O,g,n);}
 const days=f.days||[];const atCap=days.filter(d=>d[2]&&d[1]>=0.95*d[2]).length;
 rows.push({seed:s,won:r.won,lost:r.communityLost,gameDay:r.day,capDay:f.capDay,daysAtCap:atCap,sampled:days.length,endPantry:f.endPantry,endCap:days.length?days[days.length-1][2]:null,I,O,tin:Object.values(I).reduce((x,y)=>x+y,0),tout:Object.values(O).reduce((x,y)=>x+y,0),residual:f.residual});}
const keysI=[...new Set(rows.flatMap(r=>Object.keys(r.I)))],keysO=[...new Set(rows.flatMap(r=>Object.keys(r.O)))];
const k=n=>Math.round((n||0)/1000);
const totI={},totO={};for(const r of rows){for(const[x,n]of Object.entries(r.I))totI[x]=(totI[x]||0)+n;for(const[x,n]of Object.entries(r.O))totO[x]=(totO[x]||0)+n;}
const sI=Object.entries(totI).sort((a,b)=>b[1]-a[1]),sO=Object.entries(totO).sort((a,b)=>b[1]-a[1]);
const TI=Object.values(totI).reduce((a,b)=>a+b,0),TO=Object.values(totO).reduce((a,b)=>a+b,0);
console.log('runs',rows.length,rows.map(r=>r.seed).join(' '));
console.log('\nIN, all no-holder runs (k kcal, share, per-run median)');for(const[x,n]of sI.slice(0,14))console.log(k(n)+'k',(n/TI*100).toFixed(1)+'%','med '+k(med(rows.map(r=>r.I[x]||0)))+'k',x);
console.log('\nOUT');for(const[x,n]of sO.slice(0,14))console.log(k(n)+'k',(n/TO*100).toFixed(1)+'%','med '+k(med(rows.map(r=>r.O[x]||0)))+'k',x);
console.log('\nper run: seed won capDay daysAtCap/sampled endPantry/endCap in out residual');for(const r of rows)console.log(r.seed,r.won?'W':r.lost?'L':'-',r.capDay,r.daysAtCap+'/'+r.sampled,k(r.endPantry)+'k/'+k(r.endCap)+'k',k(r.tin)+'k',k(r.tout)+'k',k(r.residual)+'k');
console.log('median capDay',med(rows.map(r=>r.capDay)),'median in',k(med(rows.map(r=>r.tin)))+'k','median out',k(med(rows.map(r=>r.tout)))+'k');
fs.writeFileSync(dir+'-final.json',JSON.stringify(rows));
