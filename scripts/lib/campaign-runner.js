'use strict';
// Shared process isolation for descriptive campaign and call-census tools.
// This launches the existing shared-harness drivers; it never loads a Game.
const fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process');
function validate({seeds,policies,days,jobs,timeoutSeconds},registry){
  if(!seeds.length||new Set(seeds).size!==seeds.length||seeds.some(s=>!Number.isSafeInteger(s)))throw Error('Invalid/duplicate seeds');
  if(!policies.length||new Set(policies).size!==policies.length)throw Error('Invalid/duplicate policies');
  for(const id of policies)if(!registry[id])throw Error('Unknown campaign policy: '+id);
  if(!Number.isSafeInteger(days)||days<1||!Number.isSafeInteger(jobs)||jobs<1||jobs>32||!Number.isFinite(timeoutSeconds)||timeoutSeconds<=0)throw Error('Invalid campaign days, jobs or timeout');
}
async function runCases({script,childVariable,seeds,policies,days,jobs,timeoutSeconds,registry}){
  validate({seeds,policies,days,jobs,timeoutSeconds},registry);
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'oversight-campaign-'));
  const cases=policies.flatMap(policy=>seeds.map(seed=>({policy,seed}))),rows=[],failures=[],ledger=[];let next=0;
  async function worker(){while(next<cases.length){const i=next++,current=cases[i],file=path.join(tmp,`part-${i}.json`);
    await new Promise(resolve=>{
      const child=spawn(process.execPath,[script],{cwd:path.resolve(path.dirname(script),'..'),stdio:['ignore','ignore','pipe'],env:{...process.env,[childVariable]:file,SEEDS:String(current.seed),POLICIES:current.policy,DAYS:String(days)}});
      let stderr='',timedOut=false,settled=false;
      const timer=setTimeout(()=>{timedOut=true;child.kill('SIGKILL')},timeoutSeconds*1000);
      child.stderr.on('data',d=>{stderr=(stderr+d).slice(-10000)});
      function finish(code,error){if(settled)return;settled=true;clearTimeout(timer);
        let failure=error;
        if(!failure&&code!==0)failure=timedOut?'timeout':'child_failure';
        let result;
        if(!failure)try{result=JSON.parse(fs.readFileSync(file,'utf8'));if(!Array.isArray(result)||result.length!==1||result[0].seed!==current.seed||result[0].policy!==current.policy)throw Error('Wrong or duplicate case identity');}catch(e){failure='invalid_output';stderr+='\n'+e.message}
        const entry={...current,status:failure||'completed',code};ledger.push(entry);
        if(failure){failures.push({...entry,err:stderr});fs.writeFileSync(path.join(tmp,`failure-${i}.json`),JSON.stringify({...entry,err:stderr},null,2))}else rows.push(result[0]);
        process.stdout.write(failure==='timeout'?'T':failure?'F':'.');resolve();
      }
      child.on('error',e=>finish(null,e.message));child.on('close',code=>finish(code));
    });
  }}
  await Promise.all(Array.from({length:Math.min(jobs,cases.length)},worker));
  const order=(a,b)=>policies.indexOf(a.policy)-policies.indexOf(b.policy)||seeds.indexOf(a.seed)-seeds.indexOf(b.seed);
  rows.sort(order);ledger.sort(order);failures.sort(order);
  if(!failures.length){
    const absolute=path.resolve(tmp);if(path.dirname(absolute)!==path.resolve(os.tmpdir())||!path.basename(absolute).startsWith('oversight-campaign-'))throw Error('Unexpected temporary directory');
    fs.rmSync(absolute,{recursive:true,force:true});
  }
  return {rows,failures,ledger,requestedCases:cases.length,completedCases:rows.length,...(failures.length?{rawDirectory:tmp}:{})};
}
module.exports={validate,runCases};
