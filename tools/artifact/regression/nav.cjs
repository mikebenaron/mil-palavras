const {chromium}=require('playwright'); const {open,close}=require('../open.cjs');
(async()=>{ const b=await chromium.launch(); await (await open(b,{})).close(); await Promise.all([[1440,900],[1280,720],[1200,620],[900,600],[1120,580]].map(async([w,h])=>{ const p=await open(b,{clockTime:'2026-12-26T09:00:00',width:w,height:h});
 const o=await p.evaluate(()=>{const n=document.querySelector('.dknav'),c=document.querySelector('.dkn.on'),bd=document.querySelector('.fdbody');return {over:n.scrollHeight-n.clientHeight,on:getComputedStyle(c.querySelector('span')).color,bg:getComputedStyle(c).backgroundColor,body:bd.scrollHeight-bd.clientHeight}}); console.log(w,h,JSON.stringify(o));
 if(w===1440||h===620) await p.screenshot({path:'n'+w+'.png'});
 if(w===1440){ // resize through the breakpoints and back; navigation, back link
  for(const [x,y] of [[390,844],[1000,800],[1440,900]]){ await p.setViewportSize({width:x,height:y}); await p.clock.runFor(600); console.log('resize',x,await p.evaluate(()=>[document.documentElement.className,!!document.querySelector('.fdnav'),!!document.querySelector('.dknav'),!!document.querySelector('.dside'),document.querySelectorAll('.fdtcard').length].join(' ')));}
  await p.evaluate(()=>__MP__.go('review')); await p.clock.runFor(500); const q=await p.innerText('.sfcount'); await p.setViewportSize({width:700,height:800}); await p.clock.runFor(600); await p.setViewportSize({width:1440,height:900}); await p.clock.runFor(600); console.log('session kept', q, await p.innerText('.sfcount'));
  await p.evaluate(()=>__MP__.go('home')); await p.clock.runFor(300);
  for(const k of ['explorar','cartoes','aulas','historias','conversa','leitura','verbhub','gramhub','browse','memoria','eu','home']){ await p.click(`.dknav [data-fdtab=${k}]`); await p.clock.runFor(400); const r=await p.evaluate(()=>[__MP__.navTop(),(document.querySelector('.dkn.on')||{dataset:{}}).dataset.fdtab]); if(r[0]!==k||r[1]!==k) console.log('NAV',k,r);} 
  console.log('nav done',p.errors.filter(e=>!/404|Failed to load/.test(e))); }
 }));
 await b.close(); close(); })();
