// p708 checks. node ux.cjs ; exits 1 on failure
const H=require('./h.cjs');const {open,tick,mkRow}=H;let bad=0;const ck=(n,ok,x)=>{if(!ok)bad=1;console.log(ok?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x))};
const vis=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'));},h);
const ai=`(()=>{window.__AI=[];const u=window.claude.use;window.claude.use=async n=>n==='sample'?{json:(a,o)=>new Promise((ok,no)=>window.__AI.push({a,ok,no}))}:u(n);})()`;
(async()=>{const b=await H.chromium.launch();
const w=await open(b,{});await w.context().close();
const jobs=[async()=>{ // Portuguese mode answers
 const st=H.STATE();const p=await open(b,{row:mkRow(st)});await p.evaluate(()=>document.documentElement.classList.remove('en'));const r=await p.T(`(function(){var out={n:0,hid:[]};['v','e','o'].forEach(function(x){CARDS.filter(isVocab).slice(30,34).forEach(function(c){SES={mode:'review',q:[c],i:0,total:1,right:0,wrong:0,shown:true,sk:x,ans:null};try{SES.skill=x;renderSession();}catch(e){out.err=String(e)}var a=document.querySelector('#app .answer');if(a){out.n++;if(!a.offsetHeight)out.hid.push(c.p+':'+x)}})});return out})()`);
 ck('mode',true,await p.evaluate(()=>document.documentElement.className));
 await p.evaluate(()=>document.documentElement.classList.remove('en'));
 const v=await p.evaluate(()=>{const a=document.querySelector('#app .answer');return a?[a.offsetHeight,a.textContent]:null});ck('answer visible in Portuguese mode',v&&v[0]>0&&r.n>8&&!r.hid.length,[v,r]);await p.context().close();},
async()=>{ // background sync leaves screens alone
 const row=mkRow(H.STATE());const p=await open(b,{row});const bump=()=>{const o=H.clone(row.data);o._updatedAt+=90000;o.reviews++;row.data=o;row.at=new Date(o._updatedAt).toISOString();};
 for(const [n,set,get] of [['story',`go("historia:h1")`,`document.querySelector('#app').innerText.slice(0,200)`],['dictionary',`go("browse")`,`document.activeElement.id+document.querySelector('#q').value`],['memory',`go("memoria")`,`String(scrollY)`],['settings',`go("settings")`,`String(scrollY)`]]){
  await p.T(set);await tick(p,1500);if(n==='story'){for(let i=0;i<3;i++){await p.evaluate(()=>{const b=document.querySelector('[data-hxnext]');b&&b.click()});await tick(p,600);}}if(n==='dictionary'){await p.click('#q');await p.keyboard.type('ca');await p.clock.runFor(500);}if(n==='memory'||n==='settings')await p.evaluate(()=>scrollTo(0,900));
  const a=await p.evaluate(get);const before=await p.T('S.reviews');bump();await p.clock.runFor(70000);await vis(p,true);await vis(p,false);await tick(p,5000);const c=await p.evaluate(get);ck(n+' survives a sync',a===c&&(await p.T('S.reviews'))>before,[a.slice(0,40),c.slice(0,40)]);}
 await p.T('go("home")');await tick(p,1500);bump();const t0=await p.evaluate(()=>document.querySelector('.fdtn').innerText);await p.clock.runFor(70000);await vis(p,true);await vis(p,false);await tick(p,5000);ck('home still there',!!t0&&!!(await p.evaluate(()=>document.querySelector('.fdtn').innerText)));
 // settings switch keeps scroll
 await p.T('go("settings")');await tick(p,1200);await p.evaluate(()=>document.querySelector('[data-cls]').scrollIntoView({block:'center'}));const y=await p.evaluate(()=>scrollY);await p.evaluate(()=>document.querySelector('[data-cls]').click());ck('settings switch keeps your place',y>300&&Math.abs(await p.evaluate(()=>scrollY)-y)<40,y);ck('no errors',!p.errs.length,p.errs);await p.context().close();},
async()=>{ // Paulo
 const p=await open(b,{row:mkRow(H.STATE()),init:''});await p.evaluate(ai);await p.T('Sheet.show()');await p.click('#cvin');await p.keyboard.type('Olá');await p.keyboard.press('Enter');await tick(p,300);
 await p.keyboard.type('segunda');ck('focus kept after sending',await p.evaluate(()=>document.activeElement.id==='cvin'));await p.keyboard.press('Enter');ck('message kept while he answers',await p.evaluate(()=>document.querySelector('#cvin').value)==='segunda');
 await p.evaluate(()=>__AI[0].ok({say:'Eu fico no trem.',pt:'Eu fico no trem.',en:'x'}));await tick(p,500);ck('focus kept when the answer lands',await p.evaluate(()=>document.activeElement.id==='cvin'&&document.querySelector('#cvin').value==='segunda'));
 const lab=()=>p.evaluate(()=>[...document.querySelectorAll('.cvver')].pop().innerText);
 await p.evaluate(()=>__AI[1].ok({ok:false,issues:'trem is Brazilian'}));await tick(p,500);ck('disputed answer not "verified"',!/Verificado$|checked by/.test(await lab())&&/Brazilian|disagrees|Não/i.test(await lab()),await lab());
 await p.click('#cvin');await p.keyboard.press('Enter');await tick(p,300);ck('second message sends once',await p.evaluate(()=>__AI.length)===3,await p.evaluate(()=>__AI.length));
 await p.evaluate(()=>__AI[2].ok({say:'Bem!',pt:'',en:''}));await tick(p,300);await p.evaluate(()=>__AI[3].ok({}));await tick(p,300);ck('empty review is "unchecked"',/double-check|verificado/i.test(await lab())&&!/checked by/.test(await lab()),await lab());
 await p.keyboard.type('terceira');await p.keyboard.press('Enter');await tick(p,300);await p.clock.runFor(95000);await tick(p,500);ck('stuck answer gives up',/Não consegui|Couldn.t/.test(await p.evaluate(()=>document.querySelector('.shbody').innerText)));await p.keyboard.type('quarta');await p.keyboard.press('Enter');await tick(p,300);ck('and he can be asked again',await p.evaluate(()=>__AI.length)===6,await p.evaluate(()=>__AI.length));
 await p.evaluate(()=>__AI[5].ok({say:'ok',pt:'',en:''}));await tick(p,300);await p.evaluate(()=>__AI[6].ok({ok:true}));await tick(p,300);ck('real check says so',/Verificado|checked by/.test(await lab()),await lab());
 await p.T('Tutor.wordsMode()');await tick(p,200);ck('words mode',await p.evaluate(()=>/Tema/.test(document.querySelector('#cvin').placeholder)));ck('no errors',!p.errs.length,p.errs);await p.context().close();}];
await Promise.all(jobs.map(j=>j().catch(e=>{bad=1;console.log('ERR',e.message.slice(0,400))})));
await b.close();H.done();process.exit(bad)})();
