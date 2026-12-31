// a missed day: the streak reads 0 until you study, the tricky ones are still offered, nothing else moves. MISSSTATE=file for another state
const H=require('./h.cjs'),fs=require('fs');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x))};
(async()=>{const b=await H.chromium.launch(),f=process.env.MISSSTATE?JSON.parse(fs.readFileSync(process.env.MISSSTATE)):H.STATE();
const D=f.studiedDay||20813;f.studiedDay=D;f.streak=20;f.best=20;if(f.ui)delete f.ui.fix;
const ids=Object.keys(f.prog).filter(k=>/^\d+$/.test(k)&&!JSON.stringify(f.prog[k]).includes('"js"')&&!f.prog[k].sus).slice(0,8);if(!process.env.MISSSTATE)f.rlog=(f.rlog||[]).filter(e=>e[2]!==D).concat(ids.map(k=>[+k,2,D,3,5]));
const run=async(n,want)=>{const st=H.clone(f),time=new Date((D+n)*864e5+10*36e5).toISOString();const row=H.mkRow(st),p=await H.open(b,{row,state:st,time});const T=x=>p.T(x);await H.tick(p,3000);
 const r=JSON.parse(await T(`JSON.stringify({s:S.streak,b:S.best,d:(fxPool()||{all:[]}).all.length,strip:!!document.querySelector('.fxstrip'),txt:document.querySelector('.fdwrap')?document.querySelector('.fdwrap').innerText.match(/(\\d+) days? in a row/):null})`));
 ok(n+' day(s) on: streak',r.s===want&&r.b===20&&(!r.txt||+r.txt[1]===want),r);ok(n+' day(s) on: the tricky list is still there',r.strip&&r.d>0,r.d);
 ok(n+' day(s) on: progress untouched',await T(`Object.keys(S.prog).length`)===Object.keys(f.prog).length&&JSON.stringify(row.data.rlog)===JSON.stringify(f.rlog));
 if(n===2){await T(`markStudied()`);ok('studying starts a new run at 1, best kept',await T(`S.streak+'/'+S.best`)==='1/20')}
 if(n===1){await T(`markStudied()`);ok('no day missed: the run goes on',await T(`S.streak`)===21)}
 ok(n+' no errors',!p.errs.length,p.errs);if(process.env.SHOTS&&n===2)await p.screenshot({path:'miss.png'});await p.context().close()};
await run(1,20);await Promise.all([run(2,0),run(5,0),run(9,0)]);await b.close();H.done();process.exit(bad?1:0)})().catch(e=>{console.log("FAIL crashed",e.message.slice(0,300));process.exit(1)})
