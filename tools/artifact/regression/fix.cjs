// F22: "Fix today's tricky ones" is built from the struggled cards, never touches a schedule or a count, never shows a Já sei card
// optional: FIXSTATE=<a progress copy whose last review day is FIXTIME>  SHOTS=1 for pictures  THEME=dark|night
const H=require('./h.cjs'),fs=require('fs');(async()=>{const b=await H.chromium.launch();let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x))};
const E=process.env,st=E.FIXSTATE?JSON.parse(fs.readFileSync(E.FIXSTATE)):H.STATE(),W=Number(E.W)||390,HH=Number(E.HT)||844;if(E.THEME)st.set.theme=E.THEME;if(E.PT)st.set.en=false;
if(!E.FIXSTATE){const t=20813;st.rlog=st.rlog.filter(e=>e[2]<t).slice(-1100);for(const k in st.prog){const p=st.prog[k];p.d=Math.max(p.d,t+5);if(p.k)for(const s in p.k)if(p.k[s])p.k[s].d=Math.max(p.k[s].d||0,t+5)}st.set.perDay=0;
 const ids=['g|dmc2','g|dmc7','g|dmc9','g|dmc10','g|dmc12','g|dmc13','g|dmc14','g|dmc15',116,231,243,253,264,294,296,307,371,549,661,858];ids.forEach((i,n)=>{st.prog[i]={d:t+3,iv:3,r:1,l:0,s:3,df:6,lr:t};st.rlog.push([i,n%5?2:1,t,1,1])});st.prog[0].js=t;st.rlog.push([0,2,t,1,1]);st.rlog.push([6,3,t,1,1]);}
const row=H.mkRow(st),p=await H.open(b,{row,state:st,w:W,h:HH,time:E.FIXTIME||'2026-12-26T20:00:00Z'});
const T=s=>p.T(s),shot=async n=>{if(E.SHOTS){await H.tick(p,300);await p.screenshot({path:`fix_${E.THEME||(E.PT?'pt':W>700?'desk':W<340?'small':'light')}_${n}.png`})}};
const snap=()=>T(`JSON.stringify([S.prog,S.rlog,S.reviews,S.newToday,S.streak,S.act,doneToday(),fdToday().all,fdToday().done])`);
const s0=await snap(),pool=await T(`(function(){var q=fxPool();return q&&{d:q.d,n:q.all.length,ids:q.all.map(function(c){return c.i})}})()`);
ok('offered on Home under Today',!!pool&&await p.locator('.fxstrip').count()===1,pool&&pool.n);
ok('no Já sei, every one marked Hard or Again at some point',await T(`fxPool().all.every(function(c){return !fxIsJs(S.prog[c.i])&&S.rlog.some(function(e){return String(e[0])===String(c.i)&&e[1]<3})})`));
ok('worst first',await T(`(function(){var a=fxPool().all.map(function(c){return S.tricky[c.i][0]-S.tricky[c.i][2]});return a.every(function(x,i){return !i||a[i-1]>=x})})()`));
await shot('home');await p.locator('.fxs').click();await H.tick(p,500);ok('the list shows every one',await p.locator('.fxlist .fxrow:not(.fxout *)').count()>=pool.n,pool.n);await shot('list');await p.locator('.fxgo').click();await H.tick(p,500);
const od=await T(`FX.q.map(function(x){return x.k==='dem'?'D':x.k==='look'?'L':(fxDem(x.c)?'d':'w')}).join('')`);ok('one topic at a time: picture, its cards, then the other words',/^(Dd+)?(L+w+)?$/.test(od),od);
ok('each word says how often',await T(`FX.cards.every(function(c){return fxTimes(c)>0})`));
const target=new Set(),MAXR=Number(E.ROUNDS)||99;let steps=0,dump=[],rounds=0,seen={},first=true,wrongs=0,ov=[];
const box=async tag=>{const o=await p.evaluate(()=>{const r=[];document.querySelectorAll('.fx button,.fx p,.fx h2,.fx input,.fxz b,.fxz span').forEach(e=>{const q=e.getBoundingClientRect();if(q.width&&(q.left<-1||q.right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'))r.push(e.className+':'+e.innerText.slice(0,40))});if(document.documentElement.scrollWidth>innerWidth+1)r.push('page');return r});if(o.length)ov.push(tag,...o)};
const kinds={};
while(steps++<1500){const it=await T(`FX&&FX.i<FX.q.length?(function(){var it=FX.q[FX.i];return {k:it.k,i:it.c&&it.c.i,back:!!it.back,ok:it.c&&it.k!=='recall'?(it.k==='zone'?fxDem(it.c).z:(fxOpts(it),it.ok)):null,op:it.op,p:it.c&&it.c.p,a:it.c&&it.c.a,z:it.k==='recall'&&it.c?fdNorm(it.c.p).split(' ').length>3:0}})():null`);
 if(!it){await box('end');if(rounds<5)await shot('end'+rounds);rounds++;const more=p.locator('[data-fxmore]');const left=await T(`fxPool().rest.length`);if(await more.count()&&left&&rounds<MAXR){await more.click();await H.tick(p,300);continue}break}
 if(!kinds[it.k]){await shot(it.k)}await box(it.k+it.i);
 if(it.k==='dem'||it.k==='look'){kinds[it.k]=1;await p.locator('[data-fxgo]').click();await H.tick(p,120);continue}
 seen[it.i]=(seen[it.i]||0)+1;
 if(it.op){if(it.op.filter(x=>x===it.ok).length!==1||new Set(it.op).size!==it.op.length||it.op.length<3)ok('options '+it.i,false,it);if(!it.back)dump.push(`${it.k}\t${it.p}\t= ${it.ok}\t[${it.op.join(' | ')}]`)}
 const slip=!it.back&&(steps%7===3);if(slip)wrongs++;
 if(it.k==='recall'){if(it.z){await p.locator('[data-fxshow]').click();await H.tick(p,120);await p.locator(`[data-fxself="${slip?0:1}"]`).click();await H.tick(p,120);continue}
  await p.locator('#fxin').fill(slip?'xyz':(it.a?it.a[0]:it.p.split(' / ')[0]));await p.locator('[data-fxcheck]').click();await H.tick(p,120);
  const v=await T(`FX.q[FX.i].v`);if((v==='ok'||v==='accent')!==!slip)ok('judged '+it.p,false,v);}
 else if(it.k==='zone')await p.locator(`[data-fxz="${slip?(it.ok+1)%3:it.ok}"]`).click();
 else await p.locator(`[data-fxo="${slip?it.op.findIndex(x=>x!==it.ok):it.op.indexOf(it.ok)}"]`).click();
 await H.tick(p,120);if(!kinds[it.k]||(slip&&!kinds[it.k+'x'])){await shot(it.k+(slip?'_wrong':'_done'));kinds[it.k]=1;if(slip)kinds[it.k+'x']=1}await box(it.k+it.i+' after');
 await p.locator('[data-fxgo]').click();await H.tick(p,120)}
if(MAXR>90)ok('every card on the list practised, 8 a round at most',Object.keys(seen).length===pool.n&&rounds>=Math.ceil(pool.n/8),{cards:Object.keys(seen).length,rounds,steps});
ok('each answer kept: solid ones counted once for today',await T(`Object.keys(S.ui.fix.done).filter(function(i){return S.ui.fix.done[i]===1}).every(function(i){var r=S.tricky[i];return r[2]>=1&&r[3]===dayNo()})`));
ok('nothing cut off or off screen',!ov.length,ov.slice(0,8));
ok('no date, count, streak or log moved',await snap()===s0);
const so=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.keys(o).sort().reduce((a,k)=>(a[k]=so(o[k]),a),{}):o,cm=o=>JSON.stringify(so(o));ok('the account copy has the same progress',cm(row.data.prog)===cm(JSON.parse(JSON.parse(s0)[0]?JSON.stringify(JSON.parse(s0)[0]):'{}')),row.puts);
await p.locator('[data-fxdone]').click();await H.tick(p,500);ok('Done goes back to the list',await p.locator('.fxh1').count()===1);await shot('list2');
await T(`go('memoria')`);await H.tick(p,500);ok('the list is in Memória too',await p.locator('.fxmem').count()===(await T(`fxPool()?1:0`)));await shot('memoria');
ok('typing rules',await T(`(function(){var c=BY_ID[294],d=BY_ID['g|dmc12'];return [fxJudge(c,'a prateleira'),fxJudge(c,'prateleira'),fxJudge(c,'o prateleira'),fxJudge(BY_ID[388],'a arvore'),fxJudge(c,'mesa'),fxJudge(d,'aí')].join()})()`)==='ok,article,article,accent,no,ok');
ok('leaves after 2 solid days, or 2 good review days; a new miss brings it back; two devices agree',await T(`(function(){var o=S.tricky,l=S.rlog,t=dayNo(),r=[];
 S.tricky={};S.rlog=[[116,2,t-9,1,1],[231,2,t-9,1,1],[231,3,t-6,1,1],[231,3,t-3,1,1],[243,2,t-9,1,1],[243,3,t-6,1,1]];fxTrack();r.push(!S.tricky[116][4],!!S.tricky[231][4],!S.tricky[243][4]);
 S.tricky[116][2]=2;S.tricky[116][3]=t-1;fxTrack();r.push(S.tricky[116][4]===t-1);
 S.rlog.push([116,1,t,1,1],[231,2,t,1,1]);fxTrack();r.push(!S.tricky[116][4]&&S.tricky[116][2]===0&&S.tricky[116][0]===2,!S.tricky[231][4]);
 var a={prog:{},_updatedAt:2,tricky:{116:[2,t,0,t-1,0],7:[1,t-5,2,t-2,t-2]}},b={prog:{},_updatedAt:1,tricky:{116:[1,t-9,2,t-1,t-1],7:[1,t-5,1,t-3,0],8:[1,t,0,0,0]}},m=mergeState(a,b).tricky;
 r.push(!m[116][4]&&m[116][0]===2,m[7][4]===t-2,!!m[8]);S.rlog=[];fxTrack();r.push(!!S.tricky[116]);S.tricky=o;S.rlog=l;return r.join()})()`)==='true,true,true,true,true,true,true,true,true,true');
ok('no errors',!p.errs.length,p.errs);if(E.DUMP)console.log(dump.join('\n'));await b.close();H.done();process.exit(bad?1:0)})().catch(e=>{console.log("FAIL crashed",e.message.slice(0,300));process.exit(1)})
