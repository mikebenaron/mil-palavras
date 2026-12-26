// node audit.cjs theme W H : contrast, touching/overlapping text, invisible fills
const {chromium}=require('playwright'); const {open,close}=require('./open.cjs'); const fs=require('fs');
const [theme,W,H]=[process.argv[2],+process.argv[3]||390,+process.argv[4]||844];
(async()=>{ const b=await chromium.launch(); const p=await open(b,{clockTime:'2026-12-26T12:28:00',width:W,height:H,dark:theme!=='light'});
 const html=fs.readFileSync(__dirname+'/app.html','utf8');
 let keys=(process.argv[5]||'').split(',').filter(Boolean);
 if(!keys.length){ const i=html.indexOf('ROUTES = {')<0?html.indexOf('ROUTES={'):html.indexOf('ROUTES = {'); const set=new Set(); for(const m of html.slice(i,i+9000).matchAll(/["']?([a-z]\w*)["']?\s*:\s*(?:function|render|\()/gi)) set.add(m[1]); for(const m of html.matchAll(/ROUTES\.(\w+)\s*=|ROUTES\["(\w+)"\]\s*=/g)) set.add(m[1]||m[2]);
  for(const k of ['reading:cafe','historia:h1','guide:p','guide:fs','verb:falar','tema:conhecer','topic:artigos']) set.add(k); keys=[...set]; }
 await p.evaluate(t=>{__MP__.S.set.theme=t; document.documentElement.setAttribute('data-theme',t); let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}},theme);
 const seen={}; let n=0;
 for(const k of keys){ let r; try{ r=await p.evaluate(k=>{try{__MP__.go(k);return __MP__.navTop()}catch(e){return 'ERR'}},k);}catch(e){continue} if(r!==k) continue; n++; await p.clock.runFor(4000); await p.waitForTimeout(120);
  const o=await p.evaluate(()=>{ const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true}); const memo={};
   const rgba=c=>{ if(memo[c])return memo[c]; cx.clearRect(0,0,1,1);cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return memo[c]=[d[0],d[1],d[2],d[3]/255]};
   const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
   const L=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]}; const CR=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
   const bgOf=e=>{const st=[];for(;e;e=e.parentElement){const c=getComputedStyle(e);if(c.backgroundImage!=='none')return null;const x=rgba(c.backgroundColor);if(x[3]>0){st.push(x);if(x[3]>=.99)break;}} let r=st.length&&st[st.length-1][3]>=.99?st.pop():[255,255,255,1];while(st.length)r=over(st.pop(),r);return r};
   const op=e=>{let o=1;for(;e;e=e.parentElement)o*=+getComputedStyle(e).opacity;return o};
   const name=e=>e.tagName.toLowerCase()+'.'+(typeof e.className==='string'?e.className.trim().replace(/\s+/g,'.'):''); const out=[]; const app=document.getElementById('app');
   const vis=e=>{const c=getComputedStyle(e);const r=e.getBoundingClientRect();if(e.checkVisibility&&!e.checkVisibility({contentVisibilityAuto:true}))return false;return c.visibility!=='hidden'&&c.display!=='none'&&r.width>1&&r.height>1};
   const texts=[]; const w=document.createTreeWalker(document.body,4); let t;
   while(t=w.nextNode()){ if(!t.data.trim())continue; const e=t.parentElement; if(!e||/SCRIPT|STYLE/.test(e.tagName)||e.closest('svg')||!vis(e))continue; const g=document.createRange();g.selectNodeContents(t);const rs=[...g.getClientRects()].filter(r=>r.width>2); if(!rs.length)continue; const o=op(e); if(o<.05)continue; const c=getComputedStyle(e);
    texts.push({e,rs,txt:t.data.trim().slice(0,30),fs:parseFloat(c.fontSize)}); const bg=bgOf(e); if(!bg)continue; const f=rgba(c.color); if(f[3]===0)continue; const fg=over([f[0],f[1],f[2],f[3]*o],bg); const cr=CR(fg,bg),big=parseFloat(c.fontSize)>=24||(parseFloat(c.fontSize)>=18.6&&+c.fontWeight>=700); if(cr<(big?3:4.5)&&!e.closest(':disabled,[aria-hidden=true]')) out.push(['CONTRAST',name(e),cr.toFixed(2),t.data.trim().slice(0,30)]); }
   const fixed=e=>{for(;e;e=e.parentElement){const x=getComputedStyle(e).position;if(x==='fixed'||x==='sticky')return true}return false};
   const boxes=[...app.querySelectorAll('*')].filter(e=>!e.textContent.trim()&&!e.closest('svg')&&!e.children.length&&vis(e)&&!/IMG|CANVAS|INPUT|VIDEO|IFRAME/.test(e.tagName));
   boxes.forEach(e=>{const c=getComputedStyle(e),f=rgba(c.backgroundColor),r=e.getBoundingClientRect(); if(f[3]===0||c.backgroundImage!=='none'||r.width<3||r.height<3)return; const bg=bgOf(e.parentElement); if(!bg)return; const cr=CR(over([f[0],f[1],f[2],f[3]*op(e)],bg),bg); if(cr<1.6) out.push(['FILL',name(e.parentElement)+'>'+name(e),cr.toFixed(2),Math.round(r.width)+'x'+Math.round(r.height)]);});
   const blk=[...app.querySelectorAll('*')].filter(e=>!e.closest('svg')&&!fixed(e)&&!e.textContent.trim()&&vis(e)&&(rgba(getComputedStyle(e).backgroundColor)[3]>.1||/^(IMG|svg|CANVAS)$/i.test(e.tagName)));
   const T=texts.filter(x=>app.contains(x.e)&&!fixed(x.e));
   blk.forEach(e=>{const r=e.getBoundingClientRect(); if(r.height>60&&r.width>200)return; T.forEach(x=>x.rs.forEach(q=>{ const cy=(q.top+q.bottom)/2,ink={t:cy-x.fs*.38,b:cy+x.fs*.38}; const h=Math.min(q.right,r.right)-Math.max(q.left,r.left); if(h<3||x.e.contains(e)&&0)return; const gap=Math.max(ink.t-r.bottom,r.top-ink.b); if(gap<3&&r.width>24) out.push(['TOUCH',name(e),gap.toFixed(1),x.txt]);}));});
   for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length&&j<i+40;j++){ if(T[i].e===T[j].e)continue; T[i].rs.forEach(a=>T[j].rs.forEach(c=>{const h=Math.min(a.right,c.right)-Math.max(a.left,c.left),ca=(a.top+a.bottom)/2,cc=(c.top+c.bottom)/2; const v=Math.min(ca+T[i].fs*.36,cc+T[j].fs*.36)-Math.max(ca-T[i].fs*.36,cc-T[j].fs*.36); if(h>3&&v>1) out.push(['OVERLAP',name(T[i].e),v.toFixed(1),T[i].txt+' / '+T[j].txt]);})); }
   const B=[...app.querySelectorAll('button,a.btn,.btn')].filter(e=>vis(e)&&!fixed(e)&&(()=>{const c=getComputedStyle(e);return rgba(c.backgroundColor)[3]>.1||parseFloat(c.borderTopWidth)>1||/inset/.test(c.boxShadow)})());
   B.forEach(e=>{const c=getComputedStyle(e),f=rgba(c.backgroundColor);if(f[3]<.1||c.backgroundImage!=='none'||/inset/.test(c.boxShadow)||parseFloat(c.borderTopWidth)>0)return;const g=bgOf(e.parentElement);if(!g)return;const cr=CR(over(f,g),g);if(cr<1.12)out.push(['GHOSTBTN',name(e),cr.toFixed(2),e.textContent.trim().slice(0,24)])});
   B.forEach((e,i)=>{const r=e.getBoundingClientRect(); if(r.height>90)return; B.slice(i+1,i+6).forEach(g=>{if(e.contains(g)||g.contains(e))return;const q=g.getBoundingClientRect();const h=Math.min(q.right,r.right)-Math.max(q.left,r.left),gap=Math.max(q.top-r.bottom,r.top-q.bottom);if(h>20&&gap<5)out.push(['TIGHTBTN',name(e)+' ~ '+name(g),gap.toFixed(1),e.textContent.trim().slice(0,24)])});
    T.forEach(x=>{if(e.contains(x.e)||x.e.closest('button'))return;x.rs.forEach(q=>{const cy=(q.top+q.bottom)/2,h=Math.min(q.right,r.right)-Math.max(q.left,r.left),gap=Math.max(cy-x.fs*.38-r.bottom,r.top-(cy+x.fs*.38));if(h>3&&gap<6)out.push(['TIGHTTXT',name(e),gap.toFixed(1),x.txt])})})});
   T.forEach(x=>x.rs.forEach(q=>{if((q.right>innerWidth+1||q.left<-1)&&!(()=>{for(let e=x.e;e;e=e.parentElement)if(/auto|scroll|hidden/.test(getComputedStyle(e).overflowX)&&e!==document.body)return 1})()) out.push(['OFFSCREEN',name(x.e),q.right.toFixed(0),x.txt])}));
   return out; });
  o.forEach(x=>{const id=x[0]+' '+x[1]; (seen[id]=seen[id]||{v:x[2],t:x[3],k:new Set()}).k.add(k);});
 }
 console.log('##',theme,W,'screens',n,'errors',p.errors.filter(e=>!/404|Failed to load/.test(e)).length); Object.keys(seen).sort().forEach(i=>console.log(i,'|',seen[i].v,'|',seen[i].t,'|',[...seen[i].k].slice(0,4).join(','),seen[i].k.size));
 await b.close(); close(); })();
