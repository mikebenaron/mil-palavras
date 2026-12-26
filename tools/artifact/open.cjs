// Shared harness: node open.cjs  ->  exports open(browser, {width,height,dark,clockTime}) returning a page
// with the user's real progress seeded and the app loaded at ?dev=1 (window.__MP__ available).
const fs=require('fs'), http=require('http'), path=require('path');
const DIR=__dirname, STATE=fs.existsSync(path.join(DIR,'state.json'))?fs.readFileSync(path.join(DIR,'state.json'),'utf8'):'';
let srv=null, PORT=0;
function serve(){ if(srv) return Promise.resolve(PORT); return new Promise(res=>{ srv=http.createServer((q,r)=>{ const f=path.join(DIR, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f,(e,b)=>{ if(e){r.writeHead(404);r.end();} else {r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'application/octet-stream'});r.end(b);} }); }).listen(0,()=>{PORT=srv.address().port;res(PORT);}); }); }
async function open(browser, o={}){
  const port=await serve();
  const ctx=await browser.newContext({viewport:{width:o.width||390,height:o.height||844}, colorScheme:o.dark?'dark':'light', deviceScaleFactor:1});
  const p=await ctx.newPage(); p.errors=[];
  p.on('pageerror',e=>p.errors.push('pageerror: '+e.message));
  p.on('console',m=>{ if(m.type()==='error') p.errors.push('console: '+m.text().slice(0,200)); });
  if (o.clockTime) await p.clock.install({time:new Date(o.clockTime)});
  const seed = o.fresh ? '' : STATE;
  await p.addInitScript(s=>{ try{ if(!sessionStorage.getItem('seeded')){ if(s) localStorage.setItem('milpalavras.v1', s); sessionStorage.setItem('seeded','1'); } }catch(e){} }, seed);
  await p.goto(`http://localhost:${port}/app.html?dev=1`); await p.waitForTimeout(3500);
  return p;
}
function close(){ if(srv) srv.close(); }
module.exports={open, close};
