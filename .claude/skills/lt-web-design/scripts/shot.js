// Screenshot any prototype pages at desktop 1440 and mobile 390, DSF 2, and fail loudly on page errors.
// Usage: node .claude/skills/lt-web-design/scripts/shot.js [--out DIR] URL [URL…]
//   Serve first:  (cd lt-redesign && python3 -m http.server 8765)   # run it in the background
//   URLs may be relative to http://localhost:8765/, e.g. "payment-result.html?s=paid&now&norv"
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const a=process.argv.slice(2);let out='shots-tmp';
const i=a.indexOf('--out');if(i>-1){out=a[i+1];a.splice(i,2)}
if(!a.length){console.error('give at least one URL');process.exit(2)}
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch();const errs=[];
 const views={d:{viewport:{width:1440,height:900},deviceScaleFactor:2},m:{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true}};
 for(const u of a){
  const url=/^https?:/.test(u)?u:'http://localhost:8765/'+u;
  const name=u.replace(/^https?:\/\/[^/]+\//,'').replace(/[^\w.-]+/g,'_').replace(/\.html/,'');
  for(const [k,o] of Object.entries(views)){
   const p=await b.newPage(o);
   p.on('pageerror',e=>errs.push(`${u} [${k}] ${e.message}`));
   p.on('requestfailed',r=>errs.push(`${u} [${k}] failed ${r.url()}`));
   p.on('console',m=>{if(m.type()==='error')errs.push(`${u} [${k}] ${m.text()}`)});
   await p.goto(url);await p.waitForTimeout(2000);
   await p.screenshot({path:path.join(out,`${name}-${k}.png`)});
   await p.screenshot({path:path.join(out,`${name}-${k}-full.png`),fullPage:true});
   await p.close();
  }
 }
 console.log('errs',errs);await b.close();process.exit(errs.length?1:0);
})();
