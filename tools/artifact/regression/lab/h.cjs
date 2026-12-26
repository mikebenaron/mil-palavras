const fs=require('fs'),path=require('path');
const F=process.env.APP_DIR||path.join(__dirname,'../..');
let chromium; for(const m of ['playwright','/opt/node22/lib/node_modules/playwright','playwright-core']){try{chromium=require(m).chromium;break}catch(e){}}
const O=require(F+'/open.cjs'); const T=process.env.THREE_DIR+'/';
const SC=['corpo','dia','tempo','sentir','cafe','transportes','ano','manda','rua','mercado','animais','casa','familia','horas','cidade','mesa','opostos'];
async function launch(){return chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})}
async function page(b,o={}){
  // open.cjs navigates itself; hook newContext to add routes first
  const nc=b.newContext.bind(b); const ctl={cdn:true,failModel:null,reqs:[],bytes:0};
  b.newContext=async(x)=>{const c=await nc({...x,...(o.touch?{hasTouch:true,isMobile:true}:{})});
    await c.route('**/*',async r=>{const u=r.request().url();
      if(u.startsWith('blob:')||u.startsWith('data:')) return r.continue();
      const p=decodeURIComponent(new URL(u).pathname);
      if(u.includes('cdn.jsdelivr.net')){ if(!ctl.cdn) return r.abort(); const f=T+p.replace(/^\/npm\/three@[^/]+\//,''); ctl.reqs.push(p); return r.fulfill({path:f,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}})}
      if(!u.includes('localhost')) return r.abort();
      if(/\/lab\/(k3\/|michelle)/.test(p)){ if(ctl.failModel&&ctl.failModel.test(p)) {ctl.reqs.push('FAIL '+p);return r.abort();} const f=F+p.replace(/^.*\/lab\//,'/lab/'); if(!fs.existsSync(f)){ctl.reqs.push('404 '+p);return r.fulfill({status:404,body:''})} ctl.reqs.push(p); ctl.bytes+=fs.statSync(f).size; return r.fulfill({path:f})}
      if(p.endsWith('/lab/lab_app.js')) return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(F+'/lab/lab_app.js','utf8').replace('    this.el = el;\n','    this.el = el; (window.__ST = window.__ST || []).push(this); this.frames = 0;\n').replace('self.renderer.render(self.scene, self.camera);','self.renderer.render(self.scene, self.camera); self.frames++;')});
      if(/\/lab\/kit_/.test(p)) {ctl.reqs.push('kit '+p);return r.abort()}
      return r.continue();});
    return c;};
  const p=await O.open(b,o); b.newContext=nc; p.ctl=ctl;
  await p.evaluate(()=>{window.__SAID=[];addEventListener('lab:say',e=>__SAID.push(e.detail.text));window.__EV=[];['lab:round','lab:act'].forEach(n=>addEventListener(n,e=>__EV.push([n,e.detail])));
   window.R=()=>window.__LAB_ROOT; window.D=id=>R().querySelector('.demo[data-scene="'+id+'"]'); window.PT=id=>{const e=D(id);const x=e.querySelector('.roundend');return x?'ROUNDEND '+x.innerText:e.querySelector('.panel').innerText};
   window.ST=id=>(window.__ST||[]).find(s=>D(id).contains(s.el));
   // client point where object with tag k is actually hit by the scene's own hit test
   window.FIND=(id,k,step=6)=>{const s=ST(id),r=s.el.getBoundingClientRect(),out=[];for(let y=r.top+4;y<r.bottom-4;y+=step)for(let x=r.left+4;x<r.right-4;x+=step){const h=s.hit({clientX:x,clientY:y});if(h&&(k instanceof RegExp?k.test(h.k):h.k===k)){const e=R().elementFromPoint(x,y);out.push([x,y,!(e&&e.closest&&e.closest('button')),h.k])}}return out};
   window.MAP=(id,step=8)=>{const s=ST(id),r=s.el.getBoundingClientRect(),m={};for(let y=r.top+4;y<r.bottom-4;y+=step)for(let x=r.left+4;x<r.right-4;x+=step){const h=s.hit({clientX:x,clientY:y});if(h){const e=R().elementFromPoint(x,y);if(e&&e.closest&&e.closest('button'))continue;(m[h.k]=m[h.k]||[]).push([x,y])}}return m};
  });
  return p;}
async function scene(p,id){ await p.evaluate(async i=>{ if(!window.__LAB){window.__MP__.go('lab:'+i)} else {if(!document.getElementById('labMount'))window.__MP__.go('lab:'+i);else window.__LAB.showTab(i,false)} },id);
  const t=Date.now(); await p.waitForFunction(i=>{const e=window.__LAB_ROOT&&window.__LAB_ROOT.querySelector('.demo[data-scene="'+i+'"]');return e&&!e.hidden&&window.ST(i)&&(i==='corpo'||ST(i).frames>2)&&!e.querySelector('.stage .nogl')},id,{timeout:45000}); return Date.now()-t;}
const seg=(p,id,m)=>p.evaluate(([i,m])=>{const b=D(i).querySelector('.seg [data-m="'+m+'"]')||D(i).querySelector('#b'+m);b.click()},[id,m]);
module.exports={launch,page,scene,seg,SC,F,close:O.close};
