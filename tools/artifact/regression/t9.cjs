const {chromium}=require('playwright'); const dir=process.argv[2]; const {open,close}=require('./'+dir+'/open.cjs');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch(); const r={};
  let p=await open(b,{clockTime:'2026-12-26T09:00:00'});
  r.counts=await p.evaluate(()=>{const S=__MP__.S; return {custom:(S.custom||[]).length, prog:Object.keys(S.prog).length, due:__MP__.dueList().length, card:(document.querySelector('.fdtcard .fdtn')||{}).innerText};});
  r.keepers=await p.evaluate(()=>{const S=__MP__.S; const f=id=>{const q=S.prog[id]; if(!q) return 'none'; const k=q.k||{}; return ['v','e','o'].map(x=>k[x]&&k[x].s!=null?Math.round(k[x].s):'-').join('/');}; return ['6','1170','u|estou-um-bocado-cansado','u|desculpe-pode-repetir','u|a-vizinha-o-vizinho','448','u|eu-tambem','u|saude-a-nossa'].map(id=>id+'='+f(id)).join('  ');});
  r.gone=await p.evaluate(()=>{const S=__MP__.S; return ['u|igualmente','u|um-bocado-cansado','1103','1104','u|podes-repetir'].map(id=>id+':'+(!!S.prog[id]||(S.custom||[]).some(c=>c.i===id))).join(' ');});
  r.edits=await p.evaluate(()=>{const S=__MP__.S; const l=(S.custom||[]).find(c=>c.i==='u|a-laranja'); return l&&l.e;});
  r.gloss=await p.evaluate(()=>[133,147,1167].map(i=>__MP__.BY_ID[i].e).join(' | '));
  r.retiredInPool=await p.evaluate(()=>{ return [1075,1076,1103,1104].map(i=>!!__MP__.BY_ID[i].retired).join(','); });
  // sync re-merge with an old copy must not resurrect
  r.resync=await p.evaluate(async()=>{ const raw=await fetch('state.json').then(r=>r.json()); const M=__MP__; const o=M.mergeState(raw, M.S); M.S=o; return (o.custom||[]).some(c=>c.i==='u|igualmente') ? 'resurrected before loadCustom (expected; bridge reloads)' : 'clean'; });
  r.errors=p.errors.filter(e=>!/404|Failed to load resource/.test(e)).slice(0,5);
  console.log(dir, JSON.stringify(r,null,1)); await b.close(); close();
})();
