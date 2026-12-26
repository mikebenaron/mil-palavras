const {chromium}=require('playwright'); const {open,close}=require('../open.cjs');
(async()=>{ const b=await chromium.launch(); const p=await open(b,{clockTime:'2026-12-26T09:00:00'});
 console.log(await p.evaluate(()=>{const C=window.MIL_CONTENT; const R=window.MIL_READINGS; const l=R.find(r=>r.id==='lugar-10').lines[3].pt; return [C['o senhor'].ipa, C['a morte'].ipa, C['o passaporte'].ipa, C['os amigos']&&C['os amigos'].ipa, l];}));
 console.log(p.errors.filter(e=>!/404|Failed to load/.test(e)).slice(0,3)); await b.close(); close(); })();
