const {chromium}=require('playwright'); const dir=process.argv[2]; const {open,close}=require('./'+dir+'/open.cjs');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch(); const r={};
  let p=await open(b,{clockTime:'2026-12-26T09:00:00'});
  await p.evaluate(()=>__MP__.go('settings')); await W(500);
  await p.evaluate(()=>document.querySelector('[data-act="import"]').click()); await W(300);
  const old=JSON.stringify({prog:{0:{r:1,iv:3,d:20000,e:2.5,l:0}}, _updatedAt:1});   // tiny old export, no set
  await p.evaluate(v=>{document.getElementById('ta').value=v;}, old);
  await p.evaluate(()=>document.querySelector('[data-load]').click()); await W(300);
  r.afterOneTap=await p.evaluate(()=>Object.keys(__MP__.S.prog).length);
  await p.evaluate(()=>{const b=document.querySelector('[data-load]'); if(b) b.click();}); await W(500);
  r.afterTwoTaps=await p.evaluate(()=>Object.keys(__MP__.S.prog).length);
  r.reviewStillWorks=await p.evaluate(()=>{ try{ __MP__.go('home'); __MP__.SES=null; __MP__.go('review'); return !!__MP__.SES; }catch(e){ return 'ERR '+e.message; } });
  // nav restore: go to a theme page, wait, reload
  await p.evaluate(()=>{ __MP__.SES=null; try{delete __MP__.S.ui.ses}catch(e){}; __MP__.go('home'); __MP__.go('estudar'); }); await W(1500);
  await p.reload(); await W(3500);
  r.afterReload=await p.evaluate(()=>__MP__.navTop());
  r.errors=p.errors.filter(e=>!/404|Failed to load resource/.test(e)).slice(0,5);
  console.log(dir, JSON.stringify(r,null,1)); await b.close(); close();
})();
