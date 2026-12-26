// F21: the microphone is asked for from a tap, says why when refused, and a recording reaches the scorer
const H=require('./h.cjs');(async()=>{const b=await H.chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x===undefined?'':JSON.stringify(x))};
const init=`(()=>{const P=window.__pol={ok:false,n:0,mode:'deny',calls:[]};
Object.defineProperty(document,'featurePolicy',{value:{allowsFeature:f=>f!=='microphone'||P.ok}});
const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
navigator.mediaDevices.getUserMedia=c=>{P.n++;return P.mode==='deny'?Promise.reject(new DOMException('no','NotAllowedError')):g(c)};
const u=window.claude.use;window.claude.use=async n=>{const m=await u(n);return m&&Object.assign({},m,{callTool:async(s,t,a,o)=>{if(t==='pronounce'){P.calls.push({text:a.text,len:a.audio_base64.length,head:atob(a.audio_base64.slice(0,16)).slice(0,4)});return {payload:{heard:true,text:a.text,overall:88,accuracy:90,fluency:85,completeness:100,words:[]}}}return m.callTool(s,t,a,o)}})}})()`;
const st=H.STATE(),p=await H.open(b,{row:H.mkRow(st),state:st,init});const P=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__pol)));const txt=()=>p.evaluate(()=>document.body.innerText);
ok('nothing asked at start',(await P()).n===0);
await p.T(`go('speak')`);await H.tick(p,600);
ok('gate offers a button',await p.locator('[data-askmic]').count()===1);ok('opening the screen does not ask',(await P()).n===0);
await p.setViewportSize({width:390,height:844});await p.screenshot({path:'mic.png'});
await p.locator('[data-askmic]').click();await H.tick(p,500);
ok('refusal explains',/abre a Mil Palavras no browser|open Mil Palavras in a browser/.test(await txt())&&await p.locator('[data-askmic]').isEnabled());
await p.evaluate(()=>{window.__pol.ok=true;window.__pol.mode='allow'});
await p.locator('[data-askmic]').click();await H.tick(p,800);ok('allowed goes on to the decks',await p.locator('[data-askmic]').count()===0);
const n0=(await P()).n;await p.T(`startSession('speak',[BY_ID[846]])`);await H.tick(p,600);ok('a card does not open the mic by itself',(await P()).n===n0);
await p.locator('[data-rec]').click();await p.waitForTimeout(1800);await H.tick(p,500);await p.locator('[data-rec]').click();await p.waitForTimeout(800);await H.tick(p,1000);
const r=await P();ok('one recording sent, as WAV',r.calls.length===1&&r.calls[0].head==='RIFF'&&r.calls[0].len>5000,r.calls);
ok('score shown',/88/.test(await txt()));ok('no errors',!p.errs.length,p.errs);await b.close();H.done();process.exit(bad?1:0)})()
