const {chromium}=require('playwright'); const {open,close}=require('../open.cjs');
(async()=>{ const b=await chromium.launch(); const p=await open(b,{clockTime:'2026-12-26T09:00:00'});
 console.log(await p.evaluate(()=>{const S=__MP__.S; const g=i=>{const c=(S.custom||[]).find(c=>c.i===i); const k=__MP__.BY_ID[i]; return i+':'+(c&&c.c)+'/'+(k&&k.c);}; return ['u|quem','u|duzentos','u|quinhentos','u|posso-ver','u|peco-o-bacalhau','u|o-que-e-que-pedes'].map(g).join('  ')+' | today '+(document.querySelector('.fdtcard .fdtn')||{}).innerText;}));
 for (const s of ['estudar','verbos','browse','memoria']) await p.evaluate(s=>__MP__.go(s),s);
 console.log(p.errors.filter(e=>!/404|Failed to load/.test(e))); await b.close(); close(); })();
