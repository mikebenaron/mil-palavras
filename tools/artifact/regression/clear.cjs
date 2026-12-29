// F25/F26: a question shows its sentence, one right answer, and a phrase that reads differently word for word says so
const H=require('./h.cjs');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x))};
(async()=>{const b=await H.chromium.launch(),st=H.STATE(),p=await H.open(b,{row:H.mkRow(st),state:st});const J=async x=>JSON.parse(await p.T(`JSON.stringify(${x})`));
const g=await J(`CARDS.filter(function(c){return /^g\\|(dm|dmi|po|pod|pn)\\W?/.test(c.i)&&!/^g\\|(poa|pnp)/.test(c.i)}).map(function(c){return {i:c.i,q:c.q,p:c.p,h:c.hint,x:c.x,a:c.a,v:!!Recorded.srcFor(c.q.replace('___',c.p))}})`);
ok('demonstratives, possessives and pronouns are all sentences',g.length>=70&&g.every(c=>/___/.test(c.q)&&c.h),g.filter(c=>!/___/.test(c.q)||!c.h).map(c=>c.i));
ok('no grammar labels in the question',!g.some(c=>/masculine|feminine|singular|plural|invariable/.test(c.h+c.q)));
ok('one right answer, at least two wrong',g.every(c=>c.x.length>1&&!c.x.some(z=>z===c.p||(c.a||[]).includes(z))),g.filter(c=>c.x.length<2).map(c=>c.i));
const k=g.map(c=>c.q+c.h);ok('no two ask the same thing',new Set(k).size===k.length);
ok('new sentences can be heard in full',g.filter(c=>!/dmc/.test(c.i)).every(c=>c.v),g.filter(c=>!c.v&&!/dmc/.test(c.i)).map(c=>c.i));
const l=await J(`CARDS.filter(function(c){return c.c==='expressao'&&/\\s/.test(c.p)&&!/[\\/…]/.test(c.p)&&c.p.trim().split(/\\s+/).length>=3&&!litFor(c.p)}).map(function(c){return c.p})`);
ok('every phrase of three words or more has its literal reading',!l.length,l);
const t=await p.T(`(function(){return noteCards({i:'u|o-que-e-que-pedes',p:'O que é que pedes?',e:'What are you having?',c:'expressao'})})()`);ok('and the card shows it',/What is it that you ask for/.test(t));
ok('no errors',!p.errs.length,p.errs);await b.close();H.done();process.exit(bad?1:0)})()
