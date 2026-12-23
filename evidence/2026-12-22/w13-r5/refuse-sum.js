const fs=require('fs');const dir=process.argv[2];let T={runs:0,days:0,apps:0,ref:0,acc:0,people:0,maxPer:0,returnSame:0,returnChanged:0,askAnswers:0};
const K=['famine','trouble','room','food','ties'];
for(const f of fs.readdirSync(dir).filter(f=>/^p-.*json$/.test(f))){const R=JSON.parse(fs.readFileSync(dir+'/'+f));T.runs++;T.days+=R.end.day;T.apps+=R.apps.length;
T.ref+=R.answers.filter(a=>a.c==='refuse').length;T.acc+=R.answers.filter(a=>a.c==='accept').length;T.askAnswers+=Object.values(R.asks).reduce((s,n)=>s+n,0);
const by={};for(const a of R.answers)(by[a.id]=by[a.id]||[]).push(a);T.people+=Object.keys(by).length;T.maxPer=Math.max(T.maxPer,...Object.values(by).map(l=>l.length),0);
for(const L of Object.values(by))for(let i=1;i<L.length;i++){if(L[i-1].c!=='refuse')continue;(K.every(x=>L[i-1].w[x]===L[i].w[x])?T.returnSame++:T.returnChanged++)}
T['end'+f]=R.end.day+(R.end.won?'W':'');}
T.refPerDay=+(T.ref/T.days).toFixed(3);T.refShareOfAsks=+(T.ref/T.askAnswers).toFixed(3);console.log(JSON.stringify(T));
