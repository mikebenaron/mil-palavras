const fs=require('fs'),http=require('http'),path=require('path');
let chromium; try{({chromium}=require('playwright'))}catch(e){({chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright'))}
const RUN=path.join(__dirname,'..'), STATE=fs.readFileSync(RUN+'/state.json','utf8');
let srv,port;
async function serve(){ if(srv) return port; srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u==='/'||u==='/app.html'?path.join(__dirname,'app.html'):path.join(RUN,u);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end()}else{r.writeHead(200,{'content-type':/html$/.test(f)?'text/html':'application/octet-stream'});r.end(b)}})}); await new Promise(r=>srv.listen(0,r)); return port=srv.address().port;}
// real server semantics: version token = client's _updatedAt (edge function voz v13, progressPut)
const clone=x=>JSON.parse(JSON.stringify(x));
function mkRow(st){ return {data:clone(st),at:st?new Date(st._updatedAt).toISOString():null,puts:0,conf:0,log:[]}; }
async function open(b,{row,state=STATE,time='2026-12-26T12:00:00Z',tz='Europe/Lisbon',dev=false,net={},q='',w=390,h=844,init}={}){
  const pt=await serve(); const c=await b.newContext({viewport:{width:w,height:h},timezoneId:tz}); const p=await c.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message)); p.net=net;
  if(time) await p.clock.install({time:new Date(time)});
  if(row) await p.exposeFunction('__call',async(t,a)=>{ if(net.hang) await new Promise(r=>net.rel=r); if(net.off) return {__err:net.off};
    if(t==='progress_get') return {data:clone(row.data),updated_at:row.at};
    if(t==='progress_put'){ if((a.base_updated_at??null)!==(row.at??null)){row.conf++;row.log.push('conflict');return {conflict:true,data:clone(row.data),updated_at:row.at};} row.data=clone(a.data); row.puts++; row.at=new Date(Number(a.data._updatedAt)||Date.now()).toISOString(); row.log.push('put '+row.at); return {ok:true,updated_at:row.at}; }
    return {__err:'no'}; });
  await p.addInitScript(([s,has])=>{ if(!localStorage.getItem('__seed')){ localStorage.setItem('__seed','1'); if(s) localStorage.setItem('milpalavras.v1',s);} if(has) window.claude={use:async()=>({callTool:async(s,t,a)=>{ if(t.indexOf('progress')) throw new Error('blocked'); const r=await window.__call(t,JSON.parse(JSON.stringify(a||{}))); if(r&&r.__err){const e=new Error(r.__err);e.code='server_not_connected';throw e;} return {payload:r}; }})}; },[typeof state==='string'?state:state?JSON.stringify(state):'',!!row]);
  if(init) await p.addInitScript(init);
  p.url0=`http://localhost:${pt}/app.html${dev?'?dev=1':''}`; await p.goto(p.url0); await tick(p,6000);
  p.T=s=>p.evaluate(s=>window.__T(s),s); return p; }
async function tick(p,ms){ if(!ms) return; for(let i=0;i<Math.ceil(ms/2000);i++){ try{await p.clock.runFor(2000);}catch(e){} await p.waitForTimeout(120);} }
module.exports={open,tick,mkRow,clone,STATE:()=>JSON.parse(STATE),chromium,done:()=>srv&&srv.close()};
