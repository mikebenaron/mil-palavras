const {chromium}=require('playwright'); const dir=process.argv[2]; const {open,close}=require('./'+dir+'/open.cjs');
(async()=>{
  const b=await chromium.launch(); const p=await open(b,{clockTime:'2026-12-26T09:00:00'});
  const r={};
  r.home=(await p.evaluate(()=>document.body.innerText.match(/\d+\s*(waiting|à espera)/i)?.[0]))||null;
  r.due=await p.evaluate(()=>__MP__.dueList().length);
  r.plan=await p.evaluate(()=>{try{return JSON.stringify(__MP__.sessionPlan&&(({n,total})=>({n,total}))(__MP__.sessionPlan()))}catch(e){return 'e:'+e.message}});
  for (const s of ['estudar','memoria','aulas']) { r['t_'+s]=await p.evaluate(s=>{const t=performance.now(); __MP__.go(s); return Math.round(performance.now()-t);},s); }
  await p.evaluate(()=>__MP__.go('home'));
  // same-day lapses on card 0
  r.lapse=await p.evaluate(()=>{const M=__MP__, S=M.S; const snap=JSON.stringify(S.prog[0]); const out=[]; for(let i=0;i<5;i++){M.grade(0,1,'v'); const k=S.prog[0].k.v; out.push(+k.s.toFixed(2)+'/'+k.df.toFixed(1)+'/l'+k.l);} S.prog[0]=JSON.parse(snap); return out.join(' ');});
  // merge keeps older-only epHeard/wlook/custom
  r.merge=await p.evaluate(()=>{const M=__MP__; const A=JSON.parse(JSON.stringify(M.S)), B=JSON.parse(JSON.stringify(M.S)); A._updatedAt=1; B._updatedAt=2; A.epHeard=Object.assign({},A.epHeard,{999:5}); A.wlook=Object.assign({},A.wlook,{zzz:{e:'x',at:9}}); A.custom=(A.custom||[]).concat([{i:'cx_test',p:'teste',e:'test'}]); const o=M.mergeState(A,B); return [!!(o.epHeard&&o.epHeard[999]), !!(o.wlook&&o.wlook.zzz), (o.custom||[]).some(c=>c.i==='cx_test')].join(',');});
  // toast visibility on home
  r.toast=await p.evaluate(()=>new Promise(res=>{ const t=document.querySelector('.toast'); const fire=()=>{ /* trigger */ }; res(null);}));
  r.errors=p.errors.filter(e=>!/404|Failed to load resource/.test(e)).slice(0,5);
  console.log(dir, JSON.stringify(r,null,1)); await b.close(); close();
})();
