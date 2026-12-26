const {chromium}=require('playwright'); const dir=process.argv[2]; const {open,close}=require('./'+dir+'/open.cjs');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch(); const r={};
  let p=await open(b,{clockTime:'2026-12-26T09:00:00'});
  r.card=(await p.evaluate(()=>document.querySelector('.fdtcard')?.innerText||'')).replace(/\s+/g,' ');
  r.due=await p.evaluate(()=>__MP__.dueList().length);
  r.openings=await p.evaluate(()=>{const S=__MP__.S,t=__MP__.dayNo(),m={}; for(const id in S.prog){const q=S.prog[id]; if(!q||!q.k) continue; for(const x in q.k){const k=q.k[x]; if(k&&k.u&&k.lr==null&&k.d!=null&&k.d>t) m[k.d-t]=(m[k.d-t]||0)+1;}} return Object.keys(m).slice(0,16).map(d=>d+':'+m[d]).join(' ');});
  await p.evaluate(()=>__MP__.go('explorar')); await W(300);
  r.tile=(await p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.innerText).find(t=>/review|revis/i.test(t))||'')).replace(/\s+/g,' ');
  await p.evaluate(()=>__MP__.go('estudar')); await W(300);
  r.estudar=(await p.evaluate(()=>document.querySelector('.escdue')?.innerText||'')).replace(/\s+/g,' ');
  await p.evaluate(()=>__MP__.go('home')); await W(300);
  await p.click('[data-fdtoday]'); await W(400);
  r.picker=(await p.evaluate(()=>document.querySelector('#fdpick')?.innerText||'')).replace(/\s+/g,' ').slice(0,260);
  await p.goBack(); await W(400);
  // credit: find a word with e and v both opened, v due soon
  r.credit=await p.evaluate(()=>{const M=__MP__,S=M.S,t=M.dayNo(); const id=Object.keys(S.prog).find(id=>{const q=S.prog[id]; return q&&q.k&&q.k.v&&q.k.e&&q.k.v.s!=null&&q.k.e.s!=null&&q.k.v.d<=t+2&&q.k.v.lr!==t&&q.k.e.lr!==t;}); if(!id) return 'none'; const before=JSON.stringify(S.prog[id].k.v); M.grade(+id,3,'e'); const v=S.prog[id].k.v; return M.BY_ID[id].p+': v.d '+JSON.parse(before).d+'→'+v.d+' (t='+t+') cr='+v.cr;});
  // first ask: no Easy button; Easy grade on first ask becomes Good
  r.firstEasy=await p.evaluate(()=>{const M=__MP__,S=M.S; const id=Object.keys(S.prog).find(id=>{const q=S.prog[id]; return q&&q.k&&q.k.v&&q.k.v.s!=null&&q.k.e&&q.k.e.s==null;}); const snap=JSON.stringify(S.prog[id]); M.grade(+id,4,'e'); const k=S.prog[id].k.e; const out='s='+k.s.toFixed(2)+' iv='+k.iv; S.prog[id]=JSON.parse(snap); return out;});
  // memoria recall box
  await p.evaluate(()=>__MP__.go('memoria')); await W(500);
  r.recall=(await p.evaluate(()=>{const h=[...document.querySelectorAll('.a1box')].map(e=>e.innerText).find(t=>/actually remember|realmente/i.test(t)); return h||'MISSING';})).replace(/\s+/g,' ');
  r.errors=p.errors.filter(e=>!/404|Failed to load resource/.test(e)).slice(0,5);
  console.log(dir, JSON.stringify(r,null,1)); await b.close(); close();
})();
