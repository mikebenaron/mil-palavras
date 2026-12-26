const {chromium}=require('playwright'); const dir=process.argv[2]; const {open,close}=require('./'+dir+'/open.cjs');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch(); const r=[];
  let p=await open(b,{clockTime:'2026-12-26T09:00:00'});
  const ids=await p.evaluate(()=>{const S=__MP__.S; return Object.keys(S.prog).filter(id=>{const q=S.prog[id]; return q&&q.k&&q.k.v&&q.k.v.s>40&&q.k.e&&q.k.e.s==null;}).slice(0,4);});
  for (const id of ids) {
    await p.evaluate(()=>{__MP__.go('home');}); await W(200);
    await p.evaluate(id=>{ const M=__MP__; M.SES=null; try{delete M.S.ui.ses}catch(e){}; M.go('review'); M.SES.q=[M.BY_ID[id]]; M.SES.dir="en"; M.SES.i=0; M.SES.total=1; M.SES.done=0; M.SES.shown=false; M.renderSession(); }, id); await W(300);
    const show=await p.$('[data-show]'); if(show){await show.click(); await W(300);}
    const labels=await p.$$eval('[data-grade]',bs=>bs.map(b=>b.getAttribute('data-grade')+':'+b.innerText.replace(/\s+/g,' ').trim()));
    const before=await p.evaluate(id=>JSON.stringify(__MP__.S.prog[id].k),id);
    const bom=await p.$('[data-grade="3"]'); if(bom){await bom.click(); await W(300);}
    const after=await p.evaluate(([id,b])=>{const k=__MP__.S.prog[id].k, B=JSON.parse(b); const ch=Object.keys(k).filter(x=>JSON.stringify(k[x])!==JSON.stringify(B[x])); return ch.map(x=>x+':iv='+k[x].iv).join(' ');},[id,before]);
    r.push({id, word:await p.evaluate(id=>__MP__.BY_ID[id].p,id), labels:labels.join(' | '), gaveOnBom:after});
  }
  console.log(dir, JSON.stringify(r,null,1)); await b.close(); close();
})();
