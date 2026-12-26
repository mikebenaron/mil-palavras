const {chromium}=require('playwright'); const dir=process.argv[2]; const {open,close}=require('./'+dir+'/open.cjs');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch(); const r={};
  let p=await open(b,{clockTime:'2026-12-26T09:00:00'});
  // toast visible above nav on home
  r.toast=await p.evaluate(()=>{ const nav=document.querySelector('.fdnav'); const el=document.createElement('div'); el.className='toast'; el.textContent='hello'; document.body.appendChild(el); const q=el.getBoundingClientRect(); const top=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); el.remove(); return top===el; });
  // back after a session: home > review (finish) > leitura > back
  r.backAfter=await p.evaluate(async()=>{ const M=__MP__; M.go('review'); const started=!!M.SES; M.SES=null; try{ delete M.S.ui.ses; }catch(e){} M.go('leitura'); history.back(); await new Promise(r=>setTimeout(r,600)); return {started, top:M.navTop(), ses:!!M.SES, nav:M.NAV.join('>')}; });
  // sheet + back: open review, tap "I know this"
  await p.evaluate(()=>__MP__.go('home')); await p.evaluate(()=>{__MP__.SES=null; try{delete __MP__.S.ui.ses}catch(e){}; __MP__.go('review');}); await W(500);
  const js=await p.$('[data-jasei],[data-js],[data-know],button:has-text("I know this"),button:has-text("Já sei")');
  r.jaseiBtn=!!js;
  if (js) { await js.click(); await W(400); r.sheetOpen=await p.evaluate(()=>!!document.getElementById('jssheet')); await p.goBack(); await W(600);
    r.afterBack=await p.evaluate(()=>({sheet:!!document.getElementById('jssheet'), top:__MP__.navTop(), ses:!!__MP__.SES})); }
  // picker sheet + back stays in app
  await p.evaluate(()=>{__MP__.go('home');}); await W(300);
  const len0=await p.evaluate(()=>history.length);
  await p.evaluate(()=>{ try{ document.querySelector('[data-fdpickgo]')?.click(); }catch(e){} }); await W(400);
  r.pickOpen=await p.evaluate(()=>!!document.getElementById('fdpick'));
  if (r.pickOpen) { await p.goBack(); await W(600); r.pickAfter=await p.evaluate(()=>({pick:!!document.getElementById('fdpick'), url:location.href.includes('app.html'), top:__MP__.navTop()})); }
  // Bom preview vs actual on a newly opened direction with a strong sibling
  r.preview=await p.evaluate(()=>{ const M=__MP__, S=M.S; const ids=Object.keys(S.prog).filter(id=>{const p=S.prog[id]; return p&&p.k&&p.k.v&&p.k.v.s>40&&p.k.e&&p.k.e.s==null&&p.k.e.d!=null;}); return ids.length+' candidates'; });
  r.errors=p.errors.filter(e=>!/404|Failed to load resource/.test(e)).slice(0,5);
  console.log(dir, JSON.stringify(r,null,1)); await b.close(); close();
})();
