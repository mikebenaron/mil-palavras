// F17-F19: the meaning shows after the account turns English on; no reviewed card falls to the phone's voice
const H=require('./h.cjs');(async()=>{const b=await H.chromium.launch();let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x))};
const st=H.STATE();const p=await H.open(b,{row:H.mkRow(st),state:null});   // a device with nothing saved: English is off until the account arrives
ok('page follows the account',await p.evaluate(()=>document.documentElement.classList.contains('en'))===await p.T('enOn()')&&await p.T('enOn()'));
const show=async(i,d)=>{await p.T(`(function(){startSession('review',[BY_ID[${JSON.stringify(i)}]]);SES.dir='${d}';SES.shown=true;renderSession()})()`);await H.tick(p,500);return p.evaluate(()=>{const a=document.querySelector('.cardface .answer'),h=document.querySelector('.cardface .clzen');return {a:a&&a.getBoundingClientRect().height>0&&a.innerText,h:h&&h.getBoundingClientRect().height>0&&h.innerText}})};
let r=await show(846,'pt');ok('meaning visible on the back',/late/.test(r.a||''),r);
r=await show('g|dmc6','pt');ok('demonstrative says who',/other person/.test(r.h||''),r);await p.setViewportSize({width:390,height:844});await p.screenshot({path:'card.png'});
r=await p.T(`CARDS.filter(function(c){return speakable(c.p)&&!Recorded.srcFor(c.p)&&!(!isVocab(c)&&c.c!=='gramatica'&&tenseBlocked(c))}).map(function(c){return c.p}).slice(0,20)`);ok('every card in use has Duarte',!r.length,r);
r=await p.T(`['disso','no domingo'].map(function(t){return Recorded.srcFor(t)})`);ok('disso is Duarte',/^voz:/.test(r[0]),r);
ok('nothing vague left',!(await p.T(`CARDS.filter(function(c){return /by you\\)|near you/.test((c.q||'')+(c.hint||'')+(c.t||'')+(c.n||''))}).map(function(c){return c.i})`)).length);
ok('no errors',!p.errs.length,p.errs);await b.close();H.done();process.exit(bad?1:0)})()
