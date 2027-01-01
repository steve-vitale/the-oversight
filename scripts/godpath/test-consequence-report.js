'use strict';
const assert=require('assert/strict'),cp=require('child_process'),K=require('./lib');
const historical=process.argv.includes('--historical');
const src=(historical?cp.execFileSync('git',['show','488880a5ecb66e7cf3dafec66803ecf419a39018:src/js/app.js'],{cwd:K.ROOT,encoding:'utf8',maxBuffer:5e6}):K.readSrc('src/js/app.js')).replace(/\r\n/g,'\n');
const extract=name=>{const m=src.match(new RegExp('  function '+name+'\\([^\\n]*\\)\\s*\\{[\\s\\S]*?\\n  \\}\\n'));assert(m,'Missing '+name);return m[0];};
(async()=>{
 const G=await K.load({seed:7002,narration:true});
 const run=new Function('Game',extract('packActionFeedback')+'return packActionFeedback;')(G);
 const fresh=()=>{K.newRun(G);G.map.px=4;G.map.py=4;const s=G.state.scholar;s.insideHaven=true;s.day=2;s.dayTicks=384;G.dayPart=3;G.location='haven';s.health=60;s.kcal=1500;s.hydration=100;s.hungerNights=1;s._hungerVid=s.villagerId;G.state.weather='fog';G.state.village.pantry=[{name:'Prepared food',units:100,kcalEach:200,spoilDay:9999,foodKind:'plant',foodState:'ready',edible:true}];return s;};
 const s=fresh();const before=s.health,report=run(()=>G.sleep());
 assert.equal(s.day,3,'actual protected Sleep must complete');
 const raw=G.log.map(String);assert(raw.some(t=>/STARVING:/.test(t)),'fixture must exercise actual night hunger');assert(raw.some(t=>/^Village meal:/.test(t)),'fixture must exercise later actual village meal');assert(s.kcal>0,'sleeper is fed at final dawn');
 if(historical){assert(report.includes('STARVING:')&&!report.includes('Food ran short overnight'));console.log('HISTORICAL stale present-tense alarm retained at a fed dawn');return;}
 assert(!report.includes('STARVING:')&&report.includes('Food ran short overnight; health and energy fell.'),'night alarm must describe the earlier event, not current starvation');
 assert(report.includes('Health '+Math.round(s.health)+' ('+(s.health-before>=0?'+':'')+Math.round(s.health-before)+')'),'net same-bearer health must match the settled body');
 assert(report.includes('Now: '+Math.round(s.kcal).toLocaleString()+' kcal'),'current food must match the actual final dawn');
 assert(raw.some(t=>/STARVING:/.test(t)),'summary cannot rewrite the detailed original warning');
 const warningBody=fresh();warningBody.kcal=2400;const warning=run(()=>G.sleep());
 assert(G.log.map(String).some(t=>/^⚠ WARNING: reserves critical\./.test(t)),'actual overnight warning must be exercised');assert(warningBody.kcal>500,'the later actual village meal must resolve the critical reserve band');
 assert(warning.includes('Food reserves ran low overnight.')&&!warning.includes('Eat tomorrow or the spiral begins.'),'earlier reserve warning cannot masquerade as current danger');
 fresh();const tile=G.tileAt(4,4);tile.plots=[{},{}];for(const p of tile.plots)G.gardenPlant(p,'dandelion',2);
 const other=G.state.otherVillages[0];other.commons={tension:80};
 // A raid tramples beds and sets them back; the crops live (agent decision on
 // Q27(b), 2026-12-16). The physical-loss report is then checked with beds that
 // die inside the reported span (prepared: killed directly, as weeds would).
 // DESIGN CHANGE ON PURPOSE (w8 2026-12-17, world causes): no roll picks
 // trample or theft; a fed band (a day of food a head or more) tramples while
 // there are two live beds, a hungry one takes food. The raiders are fed here.
 other.population=5;other.pantryKcal=500000;
 const setBack=run(()=>G.commonsRaid(other));
 assert(tile.plots.every(p=>!p.dead&&p.pid&&p.trampledDay!=null),'actual raid sets both prepared crops back without killing them');
 assert(!setBack.includes('crop beds died'),'a set-back bed is not reported dead');
 assert(G.log.map(String).some(t=>/trampled 2 garden beds flat/.test(t)),'actual raid notice remains in detailed Messages');
 const lost=run(()=>{for(const p of tile.plots){p.dead=true;p.pid=null;}G.endDay();});
 assert(lost.includes('Garden: 2 crop beds died.')&&lost.indexOf('Garden:')<lost.indexOf('Now:'),'physical loss must precede ordinary resource detail');
 const sch=G.state.scholar;sch.insideHaven=false;sch.dayTicks=110;G.dayPart=0;sch.kcal=2000;
 // Nobody else keeps the beds here: since 2026-12-18 (gardens from real rates) a keeper
 // whose day comes up in the same part clears every dead bed they have time for.
 G.state.village.gardenKeeper=null;G.state.village.gardenKeeperDeclined=true;
 const paid0=K.bodyPaid(G);const reclaim=run(()=>{G.reclaimGarden();for(let i=0;i<8;i++)G.say('Prepared ambient chatter '+i);});
 // the body's day drain billed at a part's turn is not the bed's price (early stakes 2027-01-01)
 assert.equal(sch.kcal+(K.bodyPaid(G)-paid0),1960,'real dead-bed recovery must cost40');assert.equal(tile.plots.filter(p=>p.dead).length,1,'one real bed is cleared');
 assert(reclaim.includes('You clear a dead bed.')&&reclaim.includes('Other village updates are in Messages.')&&!reclaim.includes('Prepared ambient chatter'),'paid garden result must stay concise while preserving other updates');
 assert(G.log.map(String).some(t=>t==='Prepared ambient chatter 7'),'compressed chatter remains available');
 const alive=tile.plots.find(p=>p.pid&&!p.dead)||tile.plots[0];G.gardenPlant(alive,'lambs_quarters',sch.day);K.giveAbility(G,'green_thumb',2);sch.kcal=3000;
 const paid1=K.bodyPaid(G);const cultivated=run(()=>G.cultivateGarden());assert.equal(sch.kcal+(K.bodyPaid(G)-paid1),2800,'actual L2 cultivation costs200');assert(cultivated.includes('coax')&&cultivated.includes('200 kcal — food becomes green thumb'),'compressing chatter must retain the actual cultivation price');
 const nodes=[];let opened=0;
 const line={style:{},dataset:{},prepend:(button)=>nodes.push(button)};
 const doc={querySelector:()=>line,querySelectorAll:()=>[],createElement:()=>({dataset:{}})};
 const show=new Function('Game','chatView','matchMedia','document','openGarden','fitFieldMessage','let latestFieldActionFeedback;'+extract('showFieldActionFeedback')+'return showFieldActionFeedback;')(G,null,()=>({matches:true}),doc,()=>opened++,()=>{}); // fitFieldMessage: the phone line's layout fit (DOM only)
 G.pendingEncounter=false;G.state.activeContest=null;
 show('Garden: 2 crop beds died.');assert.equal(nodes.length,1,'at-Haven report offers the real Garden entry');nodes[0].onclick();assert.equal(opened,1,'entry routes once without inventing work');
 G.state.activeContest={kind:'prepared story guard'};show('Garden: 2 crop beds died.');assert.equal(nodes.length,1,'waiting story gets no recovery shortcut');nodes[0].onclick();assert.equal(opened,1,'stale recovery cannot override the story');G.state.activeContest=null;
 G.over=true;line.textContent='Actual ending';show('Garden: 2 crop beds died.');assert.equal(line.textContent,'Actual ending','outcome feedback must never cover the actual ending');G.over=false;
 G.map.px=3;show('Garden: 2 crop beds died.');assert.equal(nodes.length,1,'away player gets no remote recovery');nodes[0].onclick();assert.equal(opened,1,'previous home shortcut refuses a moved bearer');
 console.log('PASS actual hunger/meal/recovery, real raid loss priority and paid dead-bed recovery; original notices preserved.');
 const old=cp.spawnSync(process.execPath,[__filename,'--historical'],{cwd:K.ROOT,encoding:'utf8',timeout:120000,maxBuffer:2e6});assert.equal(old.status,0,old.stdout+old.stderr);process.stdout.write(old.stdout);
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
