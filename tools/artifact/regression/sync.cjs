// two devices, one account: node sync.cjs file.html
const {chromium}=require('playwright');const http=require('http'),fs=require('fs');
const html=fs.readFileSync(process.argv[2]); const snap=JSON.parse(fs.readFileSync(__dirname+'/../state.json')),live=JSON.parse(fs.readFileSync(__dirname+'/../state.json'));
const D=20813, clone=x=>JSON.parse(JSON.stringify(x));
const srv=http.createServer((q,r)=>{ if(q.url.split('?')[0]==='/'){r.writeHead(200,{'content-type':'text/html'});r.end(html);}else{r.writeHead(404);r.end();}});
(async()=>{ await new Promise(r=>srv.listen(0,r)); await new Promise(r=>setTimeout(r,50)); const url='http://localhost:'+srv.address().port+'/'; const b=await chromium.launch();
 async function dev(local,row,act,n0){ const c=await b.newContext({viewport:{width:1440,height:900}}); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.clock.install({time:new Date('2026-12-26T11:40:00Z')});
  await p.exposeFunction('__call',async(t,a)=>{ if(t==='progress_get') return {data:clone(row.data),updated_at:row.at}; if(t==='progress_put'){ if(a.base_updated_at!==row.at) return {conflict:true,data:clone(row.data),updated_at:row.at}; row.data=clone(a.data); row.puts=(row.puts||0)+1; row.at='v'+row.puts; return {updated_at:row.at}; } throw new Error('no'); });
  await p.addInitScript(s=>{ if(!localStorage.getItem('milpalavras.v1')) localStorage.setItem('milpalavras.v1',s); window.claude={use:async()=>({callTool:async(s,t,a)=>({payload:await window.__call(t,JSON.parse(JSON.stringify(a||{})))})})}; },JSON.stringify(local));
  await p.goto(url); for(let i=0;i<4;i++){await p.clock.runFor(3000);await p.waitForTimeout(500);} if(act){await act(p); for(let i=0;i<3;i++){await p.clock.runFor(4000);await p.waitForTimeout(300);}}
  const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('milpalavras.v1'))); const card=await p.evaluate(()=>{const e=document.querySelector('.fdtn b');return e&&e.textContent}); await c.close(); return {today:card,perDay:st.set.perDay,cards:Object.keys(st.prog).length,reviews:st.reviews,puts:row.puts||0,row:{perDay:row.data.set.perDay,reviews:row.data.reviews},errs,st}; }
 const show=(n,r)=>{const {st,...x}=r;console.log(n,JSON.stringify(x));return r;};
 // the Mac's copy from November: old settings, un-spread dates, stamped back then
 const old=clone(live); old._updatedAt=Date.UTC(2026,10,22); old.lastDay=20779; old._cvSynced=1; delete old._syncAt;
 await Promise.all([(async()=>{ const row={data:clone(snap),at:'v'}; const m=show('A mac opened after a month  ',await dev(old,row)); show('A phone opened next        ',await dev(clone(snap),row)); show('A mac opened again          ',await dev(m.st,row)); })(),
 (async()=>{ // offline reviews on a behind device still arrive
  const row={data:clone(snap),at:'v'}; const off=clone(snap); off._syncAt=snap._updatedAt-9e6; off._updatedAt=snap._updatedAt+1e6; const k=Object.keys(off.prog).find(k=>off.prog[k].d<=D&&off.prog[k].k&&off.prog[k].k.v); off.prog[k].lr=D; off.prog[k].k.v.lr=D; off.prog[k].d=D+40; off.prog[k].k.v.d=D+40; off.reviews++; off.set.perDay=33;
  const r=show('B offline review kept       ',await dev(off,row)); console.log('   card',k,'row due',JSON.stringify([row.data.prog[k].lr,row.data.prog[k].d,row.data.prog[k].k.v.d,row.data.prog[k].k.v.lr,D+40]),'skill due was',JSON.stringify(snap.prog[k]),'settings from account',row.data.set.perDay===10); })(),
 (async()=>{ // a setting changed here, account unmoved: this device wins
  const row={data:clone(snap),at:'v'}; const me=clone(snap); me._syncAt=snap._updatedAt; me._updatedAt=snap._updatedAt+5e6; me.set.perDay=5; show('C own setting change sent   ',await dev(me,row)); })()]);
 await b.close(); srv.close(); })();
