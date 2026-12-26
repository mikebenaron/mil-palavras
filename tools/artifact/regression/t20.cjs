const {chromium}=require('playwright'); const dir=process.argv[2]||'tf'; const {open,close}=require('./'+dir+'/open.cjs');
(async()=>{ const b=await chromium.launch(); const p=await open(b,{clockTime:'2026-12-26T09:00:00'});
 const type=async(id,txt,mode)=>p.evaluate(([id,txt,mode])=>{ const M=__MP__, c=M.BY_ID[id]; if(!c) return 'no card'; const snap=JSON.stringify(M.S.prog[id]||null);
   M.S.set.perDay=M.S.set.perDay; try{M.SES={mode,q:[c],i:0,total:1,right:0,near:0,wrong:0,shown:false,answered:false,done:0,score:null}; M.renderSession()}catch(e){return 'render '+e.message+(e.stack||'').slice(0,200)}
   const inp=document.querySelector('#app input[type=text],#app input:not([type]),#app .typein'); if(!inp) return 'no input'; inp.value=txt; document.querySelector('[data-check]').click();
   const v=M.SES&&M.SES.verdict; if(snap==='null') delete M.S.prog[id]; else M.S.prog[id]=JSON.parse(snap); return v&&v.k; },[id,txt,mode]);
 const T=[['u|gostas-gosto','Gostas? Gosto!','type','ok'],['u|gostas-gosto','Gostas? - Gosto!','listen','ok'],[985,'não só, mas também','type','ok'],[985,'não só... mas também...','listen','ok'],
  [181,'o presidente','type','ok'],[181,'a presidente','type','ok'],[181,'presidente','type','near'],['g|plr4','-ões','type','ok'],['g|ajc3','o mais forte','type','ok'],['g|pre6','a','type','ok'],['g|pre13','na','type','ok'],
  [1074,'o direito','type','no'],[1074,'a direita','type','ok'],[87,'a direita','type','no'],[846,'tarde','type','no'],[909,'atrasado','type','no'],[107,'a face','listen','no'],[107,'a cara','listen','ok'],
  [1,'tudo bem','type','ok'],[0,'ola','type','ok'],[1021,'terca-feira','type','near'],[1021,'a terça-feira','type','ok'],['c|entregar|pp|0','entregado','type','ok'],['c|entregar|pp|0','entregue','type','ok'],['c|fazer|pp|0','fazido','type','no']];
 let bad=0; for(const [id,t,m,w] of T){ const g=await type(id,t,m); if(g!==w){bad++; console.log('FAIL',id,t,m,'got',g,'want',w);} }
 const r=await p.evaluate(()=>{const M=__MP__,o={}; const pp=M.CARDS?Object.keys(M.BY_ID).filter(k=>/\|pp\|/.test(k)).slice(0,3):0; o.pp=pp; 
   M.S.set.en=true; M.go('reading:vida-12'); return o;});
 const quiz=async en=>{ await p.evaluate(en=>{__MP__.S.set.en=en; __MP__.go('home'); __MP__.go('reading:vida-12')},en); await p.clock.runFor(500);
   return p.evaluate(()=>{ const tab=[...document.querySelectorAll('#app button')].find(x=>/Perguntas|Questions/.test(x.textContent)); tab&&tab.click(); const qs=[...new Set([...document.querySelectorAll('[data-q]')].map(x=>x.dataset.q))]; qs.forEach((q,i)=>{const o=[...document.querySelectorAll('[data-q="'+q+'"]')]; const a=__MP__.READINGS?0:0; o[0].click();}); document.querySelector('[data-quizcheck]').click(); return document.querySelector('#quizres .eyebrow').textContent+' green='+document.querySelectorAll('#app [data-q].right').length+' red='+document.querySelectorAll('#app [data-q].wrong').length; }); };
 console.log(r, await quiz(true),'|', await quiz(false)); console.log(bad?'BAD '+bad:'typed '+T.length+' ok', p.errors.filter(e=>!/404|Failed to load/.test(e))); await b.close(); close(); process.exit(bad?1:0);
})();
