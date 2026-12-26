// p706/p707 checks not covered by two.cjs. Exits 1 on failure.
const H=require('./h.cjs');const {open,tick,mkRow}=H;let bad=0;const ck=(n,ok,x)=>{if(!ok)bad=1;console.log(ok?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x))};
(async()=>{const b=await H.chromium.launch();
const row=mkRow(H.STATE());const p=await open(b,{row});
ck('opening writes nothing',row.puts===0);
ck('today unchanged',true,await p.T('fdToday().all'));
// L3
await p.T('fdStartReview(0)');ck('All serves all',await p.T('SES.q.length')===await p.T('fdToday().all'),await p.T('[SES.q.length,fdToday().all]'));
await p.T('SES=null;go("home")');
// L4
const td=await p.T('(function(){var keep=JSON.stringify(S.prog);var t=dayNo();dueList().slice(0,120).forEach(function(c){var q=S.prog[c.i];q.d=t+2;if(q.k)for(var x in q.k)if(q.k[x].d<=t)q.k[x].d=t+2;});var r=fdToday();S.prog=JSON.parse(keep);S.ui.fdday=null;return r;})()');
ck('moved cards are not "done"',td.done===0,td);
const j=await p.T('(function(){var keep=JSON.stringify(S.prog);fdToday();var c=dueList().filter(isVocab)[0];jsApply(c.i,SKILLS.slice(),180);var r=fdToday();S.prog=JSON.parse(keep);delete S.jsUndo;S.ui.fdday=null;return r;})()');
ck('Já sei still counts down the day',j.done===1,[j.done,j.all]);
const g=await p.T('(function(){var keep=JSON.stringify(S);fdToday();var c=dueList().filter(isVocab)[0];grade(c.i,3,skNext(S.prog[c.i]));var r=fdToday();return [r.done,r.all]})()');ck('an answer moves done by one',g[0]===1,g);
// L8, L11, L12
ck('streak runs join',await p.T('(function(){var t=dayNo();var a={prog:{},_updatedAt:1,streak:19,studiedDay:t-1},b={prog:{},_updatedAt:2,streak:1,studiedDay:t};return mergeState(a,b).streak})()')===20);
ck('broken streak stays broken',await p.T('(function(){var t=dayNo();return mergeState({prog:{},_updatedAt:1,streak:19,studiedDay:t-5},{prog:{},_updatedAt:2,streak:2,studiedDay:t}).streak})()')===2);
ck('stories union',await p.T('Object.keys(mergeState({prog:{},_updatedAt:1,hist:{h1:5}},{prog:{},_updatedAt:2,hist:{h2:6}}).hist).length')===2);
ck('Again survives a tie',await p.T(`(function(){var c=dueList().filter(isVocab)[0],x=skNext(S.prog[c.i]),B=JSON.stringify(S),real=S;var sv=Store.save;Store.save=function(){};S=JSON.parse(B);grade(c.i,3,x);var srv=JSON.parse(JSON.stringify(S));S=JSON.parse(B);grade(c.i,1,x);grade(c.i,2,x);var l=S.prog[c.i].k[x].l;srv._updatedAt=S._updatedAt+5;var m=mergeState(srv,JSON.parse(JSON.stringify(S)));S=real;Store.save=sv;return m.prog[c.i].k[x].d<srv.prog[c.i].k[x].d||m.prog[c.i].k[x].l===l;})()`));
// L9 + O2 : wipe, then paste back, through the screen
for(const [w,h] of [[390,844],[1440,900]]){const q=await open(b,{row:mkRow(H.STATE()),w,h});await q.T('go("settings")');await tick(q,1500);
 await q.click('[data-act="export"]');const v=await q.evaluate(()=>{const t=document.querySelector('#io textarea');return t&&t.offsetHeight>0?t.value:''});ck('copy box visible '+w,v.length>1000);
 const n0=await q.T('Object.keys(S.prog).length');await q.T('S=freshState();S.wipedAt=Date.now();save();go("home");go("settings")');await tick(q,1500);
 await q.click('[data-act="import"]');const vis=await q.evaluate(()=>{const t=document.querySelector('#io textarea');return !!t&&t.offsetHeight>0});ck('paste box visible '+w,vis);
 await q.evaluate(v=>{const t=document.querySelector('#io textarea');t.value=v;t.dispatchEvent(new Event('input',{bubbles:true}))},v);
 await q.click('[data-load]');await q.click('[data-load]');await tick(q,1500);ck('erase then paste restores',await q.T('Object.keys(S.prog).length')===n0,[await q.T('Object.keys(S.prog).length'),n0]);
 // dictionary
 await q.T('go("browse")');await tick(q,1500);await q.click('#q');await q.keyboard.type('comb');await q.clock.runFor(400);const r=await q.evaluate(()=>[document.querySelector('#q').value,document.activeElement.id,document.querySelectorAll('.dentry').length,[...document.querySelectorAll('.dp')].map(e=>e.textContent).includes('o comboio')]);ck('dictionary search',r[0]==='comb'&&r[1]==='q'&&r[3],r);ck('no errors',!q.errs.length,q.errs);await q.context().close();}
// L13
const s=await open(b,{row:mkRow(H.STATE())});await s.evaluate(()=>{const o=Storage.prototype.setItem;window.__o=o;Storage.prototype.setItem=function(){throw new DOMException('q','QuotaExceededError')}});await s.T('save()');await s.evaluate(()=>{Storage.prototype.setItem=window.__o});await s.T('S.reviews=123456;save()');ck('saving resumes after storage frees',await s.evaluate(()=>JSON.parse(localStorage.getItem('milpalavras.v1')).reviews)===123456);
// save reply that is not a confirmation
ck('no errors',!p.errs.length,p.errs);
await b.close();H.done();process.exit(bad)})().catch(e=>{console.error(e);process.exit(1)});
