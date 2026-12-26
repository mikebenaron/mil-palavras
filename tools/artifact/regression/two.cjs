// two real app instances + server with the live edge function's version-token semantics
const H=require('./h.cjs');const {open,tick,mkRow}=H;
const cards=(p,n,from=0)=>p.T(`(function(){var o=[];dueList().filter(isVocab).slice(${from},${from+n}).forEach(function(c){var x=skNext(S.prog[c.i]);o.push([String(c.i),x]);});return o;})()`);
const ans=(p,L,g=3)=>p.T(`(function(){${JSON.stringify(L)}.forEach(function(e){grade(BY_ID[e[0]].i,${g},e[1]);});return dayNo();})()`);
const has=(st,L,t)=>L.filter(e=>st.prog[e[0]]&&st.prog[e[0]].k[e[1]].lr===t).length;
const loc=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('milpalavras.v1')));
const due=p=>p.T('dueList().length');
const vis=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'));},h);
(async()=>{const b=await H.chromium.launch();const which=process.argv[2];
if(which==='A'){ // Mac offline, phone answers later, Mac reconnects, phone goes on
 const row=mkRow(H.STATE()); const mn={},pn={};
 const mac=await open(b,{row,net:mn,time:'2026-12-26T12:00:00Z',w:1440,h:900}); const ph=await open(b,{row,net:pn,time:'2026-12-26T12:00:00Z'});
 console.log('open puts',row.puts,'log',row.log, 'today', await mac.T('fdToday().all'),await ph.T('fdToday().all'));
 const M=await cards(mac,10,0),P1=await cards(ph,5,20),P2=await cards(ph,5,40);
 mn.off='server_not_connected'; const t=await ans(mac,M); await tick(mac,8000); console.log('mac offline status:',await mac.T('MilSync.status()'));
 await ph.clock.runFor(60000); await ans(ph,P1); await tick(ph,8000); console.log('row after phone',row.at,'mac reviews in row',has(row.data,M,t));
 mn.off=null; await tick(mac,30000); console.log('row after mac reconnects',row.at,row.log.slice(-3),'mac reviews in row',has(row.data,M,t),'status',await mac.T('MilSync.status()'));
 await ph.clock.runFor(20000); await ans(ph,P2); await tick(ph,8000); console.log('row after phone answers 5 more',row.log.slice(-3),'MAC REVIEWS LEFT IN ROW',has(row.data,M,t),'of 10; phone',has(row.data,P1.concat(P2),t));
 console.log('phone has mac reviews',has(await loc(ph),M,t),'mac local still',has(await loc(mac),M,t));
 // Mac looked at again (visible >60 s later), no answers
 await mac.clock.runFor(200000); await vis(mac,true); await vis(mac,false); await tick(mac,10000); const m2=await loc(mac); console.log('mac shown again: row has mac reviews',has(row.data,M,t),'mac local has all',has(m2,M.concat(P1,P2),t),await mac.T('MilSync.status()'));
 await ph.reload(); await tick(ph,8000); console.log('phone reopened: mac reviews',has(await loc(ph),M,t),'due on phone',await due(ph),'due on mac',await due(mac));
 console.log(mac.errs,ph.errs);
}
if(which==='B'){ // closed Mac with unsent reviews; reopened same day after phone pushed; no new answer
 const row=mkRow(H.STATE()); const mn={}; let mac=await open(b,{row,net:mn}); const M=await cards(mac,10); mn.off='x'; const t=await ans(mac,M); await tick(mac,4000);
 const ph=await open(b,{row,time:'2026-12-26T13:00:00Z'}); const P=await cards(ph,5,20); await ans(ph,P); await tick(ph,8000); mn.off=null; const lp=row.puts; await mac.clock.setSystemTime&&0; await mac.clock.runFor(3*3600e3); await mac.reload(); await tick(mac,10000);
 console.log('B: reopened mac; puts by mac',row.puts-lp,'mac reviews in row',has(row.data,M,t),'mac local',has(await loc(mac),M,t),'status',await mac.T('MilSync.status()'));
}
if(which==='C'){ // first pull fails, then connection back
 const row=mkRow(H.STATE()); const n={off:'server_not_connected'}; const p=await open(b,{row,net:n}); n.off=null; const M=await cards(p,10); const t=await ans(p,M); await p.evaluate(()=>window.dispatchEvent(new Event('online'))); await tick(p,60000); await vis(p,true); await vis(p,false); await p.clock.runFor(1800e3); await vis(p,true); await vis(p,false); await tick(p,10000);
 console.log('C: puts',row.puts,'reviews in row',has(row.data,M,t),'status',await p.T('MilSync.status()'),'synced',await p.T('MilSync.synced()')); await p.T('MilSync.retry()'); await tick(p,8000); console.log('after Try again',has(row.data,M,t));
}
if(which==='D'){ // leave Rever with quit; busy forever?
 const row=mkRow(H.STATE()); const p=await open(b,{row}); await p.T('fdStartReview(10)'); await tick(p,2000); await p.click('[data-end]'); await tick(p,2000);
 console.log('D: screen',await p.T('navTop()'),'SES live',await p.T('!!SES')); const o=H.clone(row.data); o._updatedAt=Date.parse('2026-12-26T12:30:00Z'); o.reviews=9999; row.data=o; row.at=new Date(o._updatedAt).toISOString();
 await p.clock.runFor(3600e3); await vis(p,true); await vis(p,false); await tick(p,8000); console.log('pulled other device after wake?',await p.T('S.reviews'),'(9999 = yes)');
 const p2=await open(b,{row:mkRow(H.STATE())}); await p2.clock.runFor(3600e3);
}
if(which==='E'){ // close right after answer; hang; quota; corrupt
 const row=mkRow(H.STATE()); let p=await open(b,{row}); const M=await cards(p,1); const t=await ans(p,M); await p.reload(); await tick(p,8000); console.log('E close-right-after: local',has(await loc(p),M,t),'row',has(row.data,M,t));
 const n={}; const row2=mkRow(H.STATE()); p=await open(b,{row:row2,net:n}); n.hang=1; await ans(p,await cards(p,1)); await tick(p,6000); n.hang=0; const M2=await cards(p,3); await ans(p,M2); await tick(p,50000); console.log('hang then ok: row has',has(row2.data,M2,t),row2.log);
 const row3=mkRow(H.STATE()); p=await open(b,{row:row3}); await p.evaluate(()=>{const o=Storage.prototype.setItem;window.__o=o;Storage.prototype.setItem=function(){throw new DOMException('q','QuotaExceededError')}}); const M3=await cards(p,2); await ans(p,M3); await tick(p,1000); console.log('quota toast',await p.evaluate(()=>/armazenamento|Storage is full/.test(document.body.innerText))); await tick(p,8000); await p.evaluate(()=>{Storage.prototype.setItem=window.__o}); await ans(p,await cards(p,2)); await tick(p,8000); console.log('quota: row has',has(row3.data,M3,t),'local after space freed',has(await loc(p),M3,t));
 for(const [nm,s] of [['truncated',JSON.stringify(H.STATE()).slice(0,200000)],['empty-obj','{}'],['nulls',JSON.stringify({...H.STATE(),prog:{...H.STATE().prog,0:null},rlog:null,ui:null})],['array','[]']]){ const r=mkRow(H.STATE()); const q=await open(b,{row:r,state:s}); console.log('corrupt',nm,'cards',await q.T('Object.keys(S.prog).length'),'today',await q.T('fdToday().all'),'row cards',Object.keys(r.data.prog).length,'puts',r.puts,'kept',await q.evaluate(()=>!!localStorage.getItem('milpalavras.v1.corrupt')),q.errs); await q.context().close(); }
}
if(which==='F'){ // stale mac open next day; wipe with stale device
 const row=mkRow(H.STATE()); const old=H.STATE(); old._updatedAt-=30*864e5; old.lastDay-=30; old.set.perDay=10; old._syncAt=old._updatedAt; old.ui={}; Object.keys(old.prog).slice(0,300).forEach(k=>{const q=old.prog[k];q.d-=20;q.lr&&(q.lr-=30);for(const x in q.k||{}){if(q.k[x].lr)q.k[x].lr-=30;q.k[x].d-=20}});
 const before=JSON.stringify(row.data.prog); const m=await open(b,{row,state:old}); console.log('stale: today',await m.T('fdToday().all'),'perDay',await m.T('S.set.perDay'),'puts',row.puts); 
 const row2=mkRow(H.STATE()); const mac=await open(b,{row:row2,time:'2026-12-26T10:00:00Z'}); await mac.context().setOffline&&0; const ph=await open(b,{row:row2,time:'2026-12-26T15:00:00Z'}); await ph.T('(function(){S=freshState();S.wipedAt=Date.now();save();})()'); await tick(ph,8000); console.log('wipe: row cards',Object.keys(row2.data.prog).length); await mac.clock.runFor(22*3600e3); await mac.reload(); await tick(mac,10000); console.log('mac opened next day: row cards',Object.keys(row2.data.prog).length,'mac',await mac.T('Object.keys(S.prog).length'));
}
await b.close();H.done();})().catch(e=>{console.error(e);process.exit(1)});
