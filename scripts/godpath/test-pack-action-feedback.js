'use strict';
const K=require('./lib'),T=K.reporter('Pack action feedback');
const src=K.readSrc('src/js/app.js').replace(/\r\n/g,'\n');
(async()=>{
 const G=await K.load({seed:181031,narration:true});K.newRun(G);
 const a=src.indexOf('  function packActionFeedback('),b=src.indexOf('  function renderInvInline(',a);
 T.ok('Pack uses a shared outcome feedback handler',a>=0&&b>a);
 if(a<0){T.done();return;}
 const run=new Function('Game',src.slice(a,b)+'\nreturn packActionFeedback;')(G),s=G.state.scholar;
 s.water=[{quality:'clean',source:'prepared bottle'}];s.hydration=100;let ticks=s.dayTicks;
 let result=run(()=>G.doAction('drink'),'Drank.');
 T.ok('refused drink displays its actual reason',/not thirsty/i.test(result)&&!/^Drank\./.test(result));
 T.ok('refused drink consumes no bottle or time',s.water.length===1&&s.dayTicks===ticks&&s.hydration===100);
 s.hydration=40;result=run(()=>G.doAction('drink'),'Drank.');
 T.ok('successful drink displays the actual clean-water result',/Drank clean water/i.test(result));
 T.ok('successful drink settles one bottle and the actual hydration gain',s.water.length===0&&s.hydration===90&&s.dayTicks===ticks+1);
 T.ok('paid actions show elapsed time separately from ambient narration',/Time spent: 0% of a day\./.test(result)===false&&/Time spent:/.test(result));
 result=run(()=>{G.tickAction(64);for(let i=0;i<7;i++)G.say('Ambient teaching message '+i);},'Tested.');
 T.ok('long tests keep their actual clock cost when later messages displace the test narration',result.startsWith('Time spent: 13% of a day.')&&result.includes('Ambient teaching message 6'),result);
 s.inventory=[{name:'Prepared meal',units:2,kcalEach:100,spoilDay:9999}];s.insideHaven=false;
 let inv=JSON.stringify(s.inventory);result=run(()=>G.donateToPantry(0),'Donated to the pantry.');
 T.ok('remote donation displays the actual pantry refusal',/pantry is in the hall/i.test(result)&&!/^Donated/.test(result));
 T.ok('remote donation leaves physical food in the pack',JSON.stringify(s.inventory)===inv);
 s.insideHaven=true;result=run(()=>G.donateToPantry(0),'Donated to the pantry.');
 T.ok('actual pantry donation displays its real settlement',/Donated Prepared meal/i.test(result)&&s.inventory.length===0);
 {const save=G.save;G.save=()=>false;
 for(const [why,says] of [['room',/Storage may be full\.$/],['blocked',/This browser won\u2019t let the game save\.$/]]){G.unsavedWhy=why;s.kcal=900;s.inventory=[{name:'Prepared meal',units:2,kcalEach:100,spoilDay:9999}];result=run(()=>G.donateToPantry(0),'Donated.',true);
 T.ok('an action that could not be saved says why: '+why,says.test(result)&&/could not be saved/.test(result),result);}
 G.save=save;G.unsavedWhy=null;s.inventory=[];}
 T.ok('an opaque return value cannot fabricate generic success',run(()=>({status:'opaque'}),'Crafted.')==null);
 T.ok('a browser handled flag cannot fabricate success',run(()=>true,'Drank.')==null);
 T.ok('silent refusal retains its explicit reason',run(()=>({ok:false,why:'The counter is closed.'}),'Packed.')==='The counter is closed.');
 T.ok('explicit silent success retains its fallback',run(()=>({ok:true}),'Packed.')==='Packed.');
 G.learnRecipe('arrow',3);s.inventory=[];ticks=s.dayTicks;
 result=run(()=>G.craft('arrow'),'Crafted.');
 T.ok('actual missing-material craft shows its refusal rather than generic success',!!result&&!/^Crafted\.$/.test(result)&&G.ammoCount('arrow')===0&&s.dayTicks===ticks,result);
 const buttonSource=src.match(/  function craftButtonHTML\(recipe, level\) \{[\s\S]*?\n  \}/)?.[0];
 if(!buttonSource)throw Error('Actual crafting button renderer missing');
 const button=Function('Game',buttonSource+'\nreturn craftButtonHTML;')(G);
 // The button says the odds in words, craft's own (Game.craftRead), and
 // names what is short before the press (blind study 1, F: "Make (100%)"
 // then "Need 1 vine"). Level 1: the materials are unknown, so the odds.
 const setL=l=>{G.state.codex.recipes=G.state.codex.recipes||{};G.state.codex.recipes.arrow=Object.assign({},G.state.codex.recipes.arrow,{level:l});};setL(1);let html=button({id:'arrow'},1),rd=G.craftRead('arrow');
 T.ok('real L1 button states the engine odds in words and the failed-material cost',html.includes('>Try blind \u00b7 '+rd.odds+'<')&&html.includes('Materials are used even if crafting fails.'),html);
 for(const level of[2,3]){setL(level);s.inventory=[];rd=G.craftRead('arrow');html=button({id:'arrow'},level);const sh=rd.short[0];
  T.ok('real L'+level+' button with an empty pack names what is short, and cannot be pressed',!!sh&&html.includes('>Need '+(sh.need-sh.have)+' '+sh.mat)&&/ disabled /.test(html),html);}
 const ar=G.data.recipes.find(r=>r.id==='arrow');s.inventory=Object.entries(ar.materials).map(([m,n])=>({material:m,name:m,units:n,kg:0.1,spoilDay:9999}));rd=G.craftRead('arrow');html=button({id:'arrow'},3);
 T.ok('real L3 button with the materials says Make and the odds',!rd.short.length&&html.includes('>Make \u00b7 '+rd.odds+'<')&&!/ disabled /.test(html),html);
 T.done();
})().catch(e=>{console.error(e);process.exitCode=1;});
