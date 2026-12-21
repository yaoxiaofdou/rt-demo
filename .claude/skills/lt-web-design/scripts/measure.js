// Measure what a page really uses: font sizes, weights, radii, text colours inside one container.
// node measure.js "<url relative to http://localhost:8765/>" [css selector, default #od]
const {chromium}=require('playwright');
(async()=>{const [u,sel='#od']=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto(/^https?:/.test(u)?u:'http://localhost:8765/'+u,{waitUntil:'networkidle'});await p.waitForTimeout(800);
const r=await p.evaluate(sel=>{const root=document.querySelector(sel)||document.body;const fs={},fw={},rad={},col={};
 for(const e of root.querySelectorAll('*')){const s=getComputedStyle(e);const rc=e.getBoundingClientRect();if(!rc.width||!rc.height)continue;
  if([...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())){fs[Math.round(parseFloat(s.fontSize))]=1;fw[s.fontWeight]=1;col[s.color]=1}
  if(s.borderTopLeftRadius!=='0px'&&(s.backgroundColor!=='rgba(0, 0, 0, 0)'||s.borderTopWidth!=='0px'))rad[s.borderTopLeftRadius]=1}
 return {sizes:Object.keys(fs).sort((a,b)=>a-b),weights:Object.keys(fw),radii:Object.keys(rad),colors:Object.keys(col)}},sel);
for(const k in r)console.log(k.padEnd(8),r[k].length,r[k].join('  '));await b.close()})();
