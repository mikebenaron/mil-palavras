// small things found by the last reviewer: node last.cjs
const H=require('./h.cjs');(async()=>{const b=await H.chromium.launch();let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x))};
let p=await H.open(b,{row:H.mkRow(H.STATE())});
await p.T('Sheet.show()');await H.tick(p,600);const ph=()=>p.evaluate(()=>document.querySelector('#cvin').placeholder);const p0=await ph();
await p.T('Tutor.words?Tutor.words():0');const names=await p.T('Object.keys(Tutor).join()');
if(await p.evaluate(()=>!!document.querySelector('[data-twords],[data-tnew]'))) await p.evaluate(()=>document.querySelector('[data-twords],[data-tnew]').click());
await H.tick(p,400);const p1=await ph();await p.T('Tutor.clear()');await H.tick(p,400);ok('topic box goes back to normal after New chat',p1!==p0&&await ph()===p0,[p0,p1,await ph(),names]);
await p.T('Sheet.hide()');ok('no errors',!p.errs.length,p.errs);await p.context().close();
// new device, a sheet open while the first download lands
const net={hang:true};p=await H.open(b,{row:H.mkRow(H.STATE()),state:null,net});
const n=()=>p.evaluate(()=>(document.querySelector('.fdtn b')||{}).textContent);
await p.T('Sheet.show()');await H.tick(p,400);const a=await n();net.hang=false;net.rel&&net.rel();await H.tick(p,3000);const mid=await n();await p.T('Sheet.hide()');await H.tick(p,3000);const z=await n();
ok('Home catches up when the sheet closes',z==='165'&&a!==z,[a,mid,z]);ok('no errors',!p.errs.length,p.errs);await b.close();H.done();process.exit(bad?1:0)})()
