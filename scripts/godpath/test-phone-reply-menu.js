'use strict';
const K=require('./lib'),T=K.reporter('phone reply menu'),source=K.readSrc('src/js/app.js');
const start=source.indexOf('  function dialogueBoxHTML(cv)'),end=source.indexOf('  // NARRATION (Steve',start);
if(start<0||end<0)throw Error('Actual dialogue renderer missing');
let mobile=true;
const G={state:{village:{conv:{ella:{offeredReplies:{'ask:goal':'What are you working toward?',leave:'I should go.'}}}}},
 data:{villagers:[{id:'ella',name:'Ella'}]},nameKnown:()=>true,
 convoUI:()=>({active:true,transcript:[],choices:[{id:'menu:more',label:'More things to say'},{id:'leave',label:'I should go.'}]})};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const render=new Function('Game','esc','matchMedia',source.slice(start,end)+';return dialogueBoxHTML;')(G,esc,()=>({matches:mobile}));
const before=JSON.stringify(G.state),html=render({vid:'ella'});
T.ok('phone presents the already filtered complete offer rather than nested engine navigation',html.includes('data-cid="ask:goal"')&&!html.includes('data-cid="menu:more"'));
T.ok('rendering the recorded menu leaves Game state unchanged',JSON.stringify(G.state)===before);
T.ok('unoffered trade and invitation answers stay absent',!html.includes('data-cid="trade_yes"')&&!html.includes('data-cid="betrayal:accept"'));
T.ok('hesitation cannot expose answers before their spoken beat',!render({vid:'ella',thinking:true}).includes('data-cid='));
mobile=false;T.ok('desktop retains its existing engine navigation',render({vid:'ella'}).includes('data-cid="menu:more"'));
mobile=true;delete G.state.village.conv.ella.offeredReplies;
T.ok('older absent snapshots fall back to actual returned choices',render({vid:'ella'}).includes('data-cid="menu:more"'));
T.done();
