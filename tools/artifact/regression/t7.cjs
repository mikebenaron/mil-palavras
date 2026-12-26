const {chromium}=require('playwright'); const dir=process.argv[2]; const {open,close}=require('./'+dir+'/open.cjs');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch(); const r={};
  let p=await open(b,{clockTime:'2026-12-26T09:00:00'});
  // full session: 10 cards via picker
  await p.click('[data-fdtoday]'); await W(400); await p.click('[data-fdpgo="10"]').catch(async()=>{ const o=await p.$('[data-fdpgo]:not([data-fdpgo=resume])'); await o.click(); }); await W(600);
  let n=0; for(let i=0;i<40;i++){ const s=await p.$('[data-show]'); if(s){await s.click().catch(()=>{}); await W(150);} const g=await p.$('[data-grade="3"]'); if(g){await g.click().catch(()=>{}); n++; await W(250); continue;} const any=await p.$('.fdopt[data-fd=pick], [data-know], [data-adv]'); if(any){await any.click().catch(()=>{}); await W(250); continue;} break; }
  r.graded=n; r.endText=(await p.evaluate(()=>document.getElementById('app').innerText.slice(0,160))).replace(/\s+/g,' ');
  r.dueAfter=await p.evaluate(()=>__MP__.dueList().length);
  // visit routes
  const keys=['home','estudar','memoria','aulas','eu','settings','browse','verbos','conj','leitura','grammar','historias','explorar','trouble','imersao','verbguia','cartoes'];
  r.visited=[]; for(const k of keys){ const ok=await p.evaluate(k=>{ try{ __MP__.SES=null; __MP__.go(k); return __MP__.navTop(); }catch(e){ return 'ERR:'+e.message; } },k); r.visited.push(k+'→'+ok); await W(150); }
  r.errors=p.errors.filter(e=>!/404|Failed to load resource/.test(e)).slice(0,8);
  console.log(dir, JSON.stringify(r,null,1)); await b.close(); close();
})();
