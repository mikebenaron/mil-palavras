const {chromium}=require('playwright'); const dir=process.argv[2]; const {open,close}=require('./'+dir+'/open.cjs');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await chromium.launch(); const r={};
  let p=await open(b,{clockTime:'2026-12-26T09:00:00'});
  await p.click('[data-fdtoday]'); await W(400);
  r.pickOpen=await p.evaluate(()=>!!document.getElementById('fdpick'));
  await p.goBack(); await W(700);
  r.pickAfterBack=await p.evaluate(()=>({pick:!!document.getElementById('fdpick'), inApp:location.href.includes('app.html'), top:__MP__.navTop()}));
  // open again, choose "Not now", then back once more should not leave app/home oddly
  await p.click('[data-fdtoday]'); await W(400); await p.click('[data-fdpx]'); await W(700);
  r.afterNotNow=await p.evaluate(()=>({pick:!!document.getElementById('fdpick'), top:__MP__.navTop(), hl:history.length}));
  // open again and pick 10 -> session starts; back -> home
  await p.click('[data-fdtoday]'); await W(400); const opt=await p.$('[data-fdpgo]:not([data-fdpgo=resume])'); if(opt){await opt.click(); await W(700);}
  r.started=await p.evaluate(()=>({top:__MP__.navTop(), ses:!!__MP__.SES}));
  await p.goBack(); await W(700);
  r.backFromSession=await p.evaluate(()=>({top:__MP__.navTop(), pick:!!document.getElementById('fdpick')}));
  // discard needs two taps: answer one card first
  await p.click('[data-fdtoday]'); await W(400); const c=await p.$('[data-fdpgo=resume]'); if(c){await c.click(); await W(600);}
  r.sesNow=await p.evaluate(()=>__MP__.SES&&{done:__MP__.SES.done,total:__MP__.SES.total});
  r.errors=p.errors.filter(e=>!/404|Failed to load resource/.test(e)).slice(0,5);
  console.log(dir, JSON.stringify(r,null,1)); await b.close(); close();
})();
