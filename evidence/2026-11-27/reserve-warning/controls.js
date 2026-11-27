async(page)=>{
 const base=new URL(page.url()).origin,browser=page.context().browser(),rows=[];
 const ctx=await browser.newContext({viewport:{width:390,height:736},isMobile:true,hasTouch:true}),p=await ctx.newPage();
 const read=label=>p.evaluate(label=>{const G=Scattering.Game;return{label,risk:G.pantryReserveStatus(),day:G.state.scholar.day,kcal:G.state.scholar.kcal,over:G.over,lost:!!G.villageLost,ending:G.state.runEnd,text:document.body.innerText,warningCount:document.querySelectorAll('.field-reserve').length,fight:!!G.tbfight};},label);
 await p.goto(base+'/?reserve-control');
 await p.evaluate(async()=>{const f=await(await fetch('/evidence/2026-11-27/reserve-warning/prepared-scene-r2.json')).json(),d=JSON.parse(f.raw);d.village.roster=[d.villagerId];d.village.health={};localStorage.setItem(f.key,JSON.stringify(d));localStorage.removeItem('scattering-saves-index');});
 await p.reload();await p.getByRole('button',{name:/^Continue/}).first().tap();await p.getByRole('button',{name:/^Night Eyes/}).tap();rows.push(await read('CONTROL prepared sole resident; no NPC can refill pantry'));
 await p.locator('[data-field-panel="menu"]').tap();await p.locator('[data-lm="sleep"]').tap();await p.waitForTimeout(800);const lost=await read('CONTROL no donation; actual Sleep');rows.push(lost);
 if(!lost.lost||lost.risk.nights!==5)throw Error('No-gift control did not scatter');
 for(const delay of [0,900,1400]){await p.waitForTimeout(delay);const effects=await p.locator('.drama-overlay > *').count();rows.push({label:'ending overlay check',delaySincePrevious:delay,effects});if(effects)throw Error('World effect covered ending');}
 await p.screenshot({path:'.playwright-mcp/reserve-control-scattered.png'});
 await p.goto(base+'/');
 await p.evaluate(async()=>{const f=await(await fetch('/evidence/2026-10-18/mobile-combat-pagehide-r2.json')).json();for(const[k,v]of Object.entries(f.storage)){if(k.startsWith('scattering-save-v1-')){const d=JSON.parse(v);d.village.hungryDays=4;d.village.havenTier=3;localStorage.setItem(k,JSON.stringify(d));}else localStorage.setItem(k,v);}});
 await p.reload();const continueButtons=p.getByRole('button',{name:/^Continue/});
 const key=await p.evaluate(()=>{const keys=Object.keys(localStorage).filter(k=>k.startsWith('scattering-save-v1-'));return keys.find(k=>JSON.parse(localStorage.getItem(k)).run?.tbfight);});
 await p.locator('button[data-load="'+key+'"]').tap();await p.waitForTimeout(700);const fight=await read('CONTROL recorded Deer with prepared pantry warning');rows.push(fight);
 if(!fight.fight||fight.warningCount)throw Error('Pantry cue hid combat priority');
 await p.screenshot({path:'.playwright-mcp/reserve-control-combat.png'});
 for(const direction of ['east','east','west'])await p.getByRole('button',{name:'step '+direction,exact:true}).tap();await p.locator('#c-wait').tap();await p.waitForTimeout(800);
 for(const direction of ['east','east'])await p.getByRole('button',{name:'step '+direction,exact:true}).tap();await p.waitForTimeout(700);
 rows.push(await read('actual edge escape; warning returns away from Haven'));
 await p.locator('.field-reserve').tap();const away=await read('away Place explains shared reserve without remote donation');rows.push(away);
 if(away.fight||!away.text.includes('Shared food: 4/5 empty nights')||!away.text.includes('Bring food home')||await p.locator('[data-reserve-give]').count())throw Error('Away warning missing or enabled remote transfer');
 await p.screenshot({path:'.playwright-mcp/reserve-control-away.png'});
 return{scope:'Prepared sole-resident loss control; recorded Deer with only hungryDays=4 and havenTier=3 added before Continue. Normal touch inputs after preparation. No natural campaign or novice claim.',rows};
}
