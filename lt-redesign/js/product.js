/* Product detail. Everything product-specific comes from GET /website/show-product/by-slug (js/pdp-data.js holds three live answers;
   ?p=wr25-50 | xc-30 | hub-215). Related products: /website/show-product/list. Labels: pages/carbon-wheels/[group]/[leaf]/[slug].vue
   and components/customize-dialog.vue */
(function(){
const LT=window.LT,$=i=>document.getElementById(i),ALL=window.LT_PDP,p=ALL[new URLSearchParams(location.search).get('p')]||ALL['wr25-50'];
const tidy=s=>s.replace(/\s+/g,' ').trim(),cap=s=>{s=tidy(s);return s.charAt(0).toUpperCase()+s.slice(1)},money=n=>p.cur+' '+n.toFixed(2);
const sys=p.attrs.length>0,CTA=sys?'CUSTOMIZE & BUY':'ADD TO CART';
document.title=p.title+' | Light Travel';$('name').textContent=p.title;
const cr=p.path.split('/').filter(Boolean),leaf=tidy(p.cat.split(',').pop());
$('crumbs').innerHTML=`<a href="products.html">PRODUCTS</a><span class="sep">/</span><a href="products.html">${leaf}</a>`;

/* ---------- gallery: the wheel straight on fills the stage, the carousel pictures follow ---------- */
(async()=>{
 const m=await LT.look(p.list),pics=(m&&m.k==='wheel'?[p.list]:[]).concat(p.imgs),look=await Promise.all(pics.map(LT.look));let n=0;
 const view=$('view'),th=$('thumbs');
 view.innerHTML=pics.map((s,i)=>`<div class="sl"><img src="${LT.img(s,1600)}" alt="${p.title}"></div>`).join('');
 th.innerHTML=pics.map((s,i)=>`<button data-i="${i}" aria-label="Preview image ${i+1}" class="${look[i]&&look[i].k==='photo'&&!look[i].w?'full':''}"><img src="${LT.img(s,200)}" alt=""></button>`).join('');
 const seat=()=>[...view.children].forEach((sl,i)=>{const k=look[i],im=sl.firstChild,W=view.clientWidth,H=view.clientHeight;
  sl.className='sl'+(i===n?' on':'')+(!k?'':k.k==='wheel'?' wh':k.w?' wt':' full');
  if(k&&k.k==='wheel')LT.seat(im,k,W/2,H/2,Math.min(W,H)/2-(W<700?18:36),H)});
 const go=i=>{n=(i+pics.length)%pics.length;seat();[...th.children].forEach((b,k)=>b.classList.toggle('on',k===n));
  const b=th.children[n];if(th.scrollWidth>th.clientWidth)th.scrollTo({left:b.offsetLeft-60,behavior:'smooth'})};
 go(0);addEventListener('resize',seat);
 th.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});
 $('gal').addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(n+1);if(e.key==='ArrowLeft')go(n-1)});
 let x=null;view.addEventListener('touchstart',e=>x=e.touches[0].clientX,{passive:true});
 view.addEventListener('touchend',e=>{if(x===null)return;const d=e.changedTouches[0].clientX-x;x=null;if(Math.abs(d)>40)go(n+(d<0?1:-1))});
})();

/* ---------- customize & buy: steps, options and prices of the live dialog ---------- */
const val=v=>String(v).trim(),same=(s,c)=>Object.keys(c).every(k=>val(s.c[k])===val(c[k]));
const cheapest=l=>l.reduce((a,b)=>!a||b.p<a.p?b:a,null);
/* a set = one price list: the rim itself, or one selectable component. sel is always a combination that exists */
const set=(attrs,skus)=>{const s=cheapest(skus),sel={};attrs.forEach(a=>sel[a.id]=s?val(s.c[a.id]):val((a.values[0]||[''])[0]));return{attrs,skus,sel}};
const main=set(p.attrs,p.skus),comps=p.comps.filter(c=>c.mode==='selectable').map(c=>Object.assign(set(c.attrs,c.skus),{name:c.name,qty:c.qty}));
const cats=p.cats.filter(([id])=>p.attrs.some(a=>a.cat===id)),rest=p.attrs.filter(a=>!cats.some(([id])=>id===a.cat));
const STEPS=[...cats.map(([id,n])=>({t:n,s:main,at:p.attrs.filter(a=>a.cat===id)})),...(rest.length?[{t:'Other Options',s:main,at:rest}]:[]),...comps.map(c=>({t:c.name,s:c,at:c.attrs}))];
if(p.addons.length)STEPS.push({t:'Services',add:p.addons});
/* a step with nothing to choose needs no opening of its own: it is read out on its line */
const add=p.addons.map(a=>a.def_||0);let qty=1,open=STEPS.findIndex(s=>s.add||s.at.some(a=>a.values.length>1));
const sku=s=>s.skus.find(k=>same(k,s.sel));
/* an option is open when some SKU carries it together with the choices above it; the live dialog blocks the others too.
   Choosing one keeps everything above, and as much as possible of what stands below */
const can=(s,id,v)=>{const up=s.attrs.slice(0,s.attrs.findIndex(a=>a.id===id));return s.skus.filter(k=>val(k.c[id])===v&&up.every(a=>val(k.c[a.id])===s.sel[a.id]))};
const pick=(s,id,v)=>{const c=can(s,id,v);s.sel[id]=v;if(!s.skus.length||sku(s))return;
 const sc=k=>s.attrs.filter(a=>val(k.c[a.id])===s.sel[a.id]).length,b=c.reduce((x,y)=>!x||sc(y)>sc(x)||sc(y)===sc(x)&&y.p<x.p?y:x,null);if(b)s.attrs.forEach(a=>s.sel[a.id]=val(b.c[a.id]))};
const unit=()=>{const m=sku(main);let t=m?m.p:p.base;comps.forEach(c=>{const k=sku(c);if(k)t+=k.p*((c.qty[(m||{}).code])||1)});return t+p.addons.reduce((n,a,i)=>n+(a.opts[add[i]]||[0,0])[1],0)};
/* options of a price list no SKU carries are not offered */
const offered=(s,a)=>a.values.filter(([v])=>!s.skus.length||s.skus.some(k=>val(k.c[a.id])===val(v)));
function render(){
 $('cfg').innerHTML=STEPS.map((s,g)=>{
  const now=s.add?s.add.map((a,i)=>tidy(a.opts[add[i]][0])):s.at.map(a=>tidy(s.s.sel[a.id]));
  const row=(l,b)=>`<div class="cf"><span>${cap(l)}</span><div>${b}</div></div>`;
  const body=s.add?s.add.map((a,i)=>row(a.name,a.opts.map(([l,c],j)=>`<button class="op${add[i]===j?' on':''}" aria-pressed="${add[i]===j}" data-a="${i}" data-j="${j}">${cap(l)}${c?`<i>+${money(c)}</i>`:''}</button>`).join(''))).join('')
   :s.at.map((a,i)=>{const o=offered(s.s,a);return row(a.name,o.length<2?`<b>${cap((o[0]||[''])[0])}</b>`:o.map(([v,l],j)=>`<button class="op${s.s.sel[a.id]===val(v)?' on':''}" aria-pressed="${s.s.sel[a.id]===val(v)}" ${s.s.skus.length&&!can(s.s,a.id,val(v)).length?'disabled ':''}data-g="${g}" data-k="${i}" data-v="${val(v).replace(/"/g,'&quot;')}">${cap(l)}</button>`).join(''))}).join('');
  return `<section class="cg${g===open?' open':''}"><button class="cg-h" data-h="${g}" aria-expanded="${g===open}"><b>${cap(s.t)}</b><span>${now.map(cap).join(', ')}</span><svg viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg></button><div class="cg-b"><div>${body}</div></div></section>`}).join('');
 const t=unit()*qty,v=(p.attrs.find(a=>/^version$/i.test(a.name))||{}).id,cur=v?main.sel[v].toLowerCase():'';
 $('price').textContent=t?money(t):'';['sub2','sub3'].forEach(i=>$(i).textContent=t?money(t):'');
 $('wts').innerHTML=[['Flyweight',p.flyweight],['Standard',p.standard]].filter(w=>w[1]).map(([l,w])=>`<div class="${!cur||cur===l.toLowerCase()?'on':''}"><dt>${l}</dt><dd>${w}</dd></div>`).join('');
 const q=$('qty');if(q)q.textContent=qty;
}
$('act').innerHTML=`<div class="qty"><button data-q="-1" aria-label="Decrease">−</button><span id="qty">1</span><button data-q="1" aria-label="Increase">+</button></div>
 <a class="btn btn-primary" href="cart.html">ADD TO CART</a>${sys?'<a class="btn btn-ink" href="order-confirmation.html">BUY NOW</a>':''}`;
$('ship').innerHTML=(sys?'<p>Made to order, typically ships in 6-8 weeks. If any options are Full Custom, that may require a few days longer.</p>':'')+LT.lines(p.content).filter(l=>l.t).map(l=>`<p>${l.h}</p>`).join('');
$('cta2').textContent=$('cta3').textContent=CTA;
document.addEventListener('click',e=>{
 const o=e.target.closest('.op'),h=e.target.closest('.cg-h'),q=e.target.closest('[data-q]');
 if(o){const d=o.dataset;if(d.a)add[d.a]=+d.j;else{const s=STEPS[d.g];pick(s.s,s.at[d.k].id,d.v)}const f=Object.entries(d).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join('');render();const b=$('cfg').querySelector('.op'+f);if(b)b.focus({preventScroll:true})}
 else if(h){const g=+h.dataset.h;open=open===g?-1:g;document.querySelectorAll('.cg').forEach((c,i)=>{c.classList.toggle('open',i===open);c.firstChild.setAttribute('aria-expanded',i===open)})}
 else if(q){qty=Math.max(1,qty+ +q.dataset.q);render()}
});
render();

/* ---------- overview ---------- */
const ov=LT.overview(p.overview),dims=LT.dims(p),sp=LT.specs(p.specs),model=sp.find(g=>g.lab)||{};
$('ovh').innerHTML=(ov.title?`<h2>${ov.title}</h2>`:'')+`<div>${LT.body(ov.intro)}</div>`;$('ovh').classList.toggle('solo',!ov.title||!ov.intro.length);
$('ovg').innerHTML=ov.groups.map(g=>`<section><h3>${g.h}</h3>${LT.body(g.body)}</section>`).join('');
const wt=(sp.flatMap(g=>g.rows).find(r=>/^weight$/i.test(r[0])&&r[1].length)||[])[1]||sp.flatMap(g=>g.rows).filter(r=>/^rim weight$/i.test(r[0])).flatMap(r=>r[1]);
LT.cut($('cut'),{src:p.list,dims,name:model.h||p.title,lab:model.lab,weight:wt.length?`<p>${wt.map(w=>w.replace(/[:：]\s*/,' ')).join('<br>')}</p>`:''}).then(ok=>{
 if(ok)return;const c=$('cut'),s=p.imgs[0]||p.list;c.hidden=!s;c.className='cut pho';c.innerHTML=`<img src="${LT.img(s,2400)}" alt="${p.title}">`});

/* ---------- technology: claims compiled from our production-line, OEM and testing pages; rims and wheels only ---------- */
const TECH=[
 ['UV-Flow Construction','105J','Impact test, UCI reference standard: 40J','UV-Flow construction for reduced drag and increased impact resistance. Tested for stiffness and impact resistance (105J).','t-impact.png','Impact resistance test','testing.html'],
 ['Validated Prepreg','100%','Raw-material validation','100% validation of T700 / T800 / T1000 prepreg batches on arrival. Carbon sheets are precision-cut by CNC-controlled machines, with fiber angles calibrated to match the rim’s structural requirements.','oem/step1-material-inspection.webp','Manufacturing','oem-manufacturing.html'],
 ['Hand-Laid Layup','FEA','Layup schedule','Technicians place each carbon fiber layer by hand, following a layup schedule developed through finite element analysis and real-world testing — material is concentrated where loads are highest, such as spoke beds and bead seats.','line/layup.webp','Carbon preparation and layup','production-step.html?s=carbon-preparation-and-layup'],
 ['Bladder-Assisted Molding','120–180°C','Cure cycle, 5–8 bar','Bladder-assisted layup removes trapped air before the mould closes. Internal bladder pressure is held throughout the cure cycle to consolidate the laminate and keep walls uniform.','line/molding.webp','Molding and curing','production-step.html?s=molding-and-curing'],
 ['Precision Drilling','±0.05mm','Hole repeatability','Spoke and drainage holes are placed with ±0.05mm repeatability and chamfered in the same setup, then deburred and reinforced so spoke tension loads the laminate evenly.','line/drilling.webp','Drilling of spoke holes','production-step.html?s=drilling-of-spoke-holes-drainage-holes'],
 ['Cross-Section Inspection','','','Wall thickness around the spoke holes is measured, and reinforcement patches and the connections between the groove base and the rim sidewalls are verified.','line/inspection.webp','Cross-sectional inspection','production-step.html?s=cross-sectional-inspection-of-cut-pieces'],
 ['Lab-Tested to ISO 4210','ISO 4210','Impact, fatigue, stiffness','Prototype layup plus internal impact and fatigue testing against ISO 4210 / EN thresholds, and lateral stiffness testing of assembled wheels.','t-lateral.webp','Lab testing','testing.html'],
 ['100% Final Inspection','QR','Traceability per rim','Finished wheels go through a final 100% inspection — true, spoke tension, air-leak and visual — before packing. A unique QR code on each rim tracks the prepreg batch, operator ID, molding parameters, and final QC data.','oem/rim-runout-inspection-dial-gauge.webp','Quality infrastructure','oem-manufacturing.html']
];
if(dims){
 $('tech').hidden=false;
 const tech=i=>{const t=TECH[i];$('tcl').innerHTML=TECH.map((x,k)=>`<li><button data-t="${k}" class="${k===i?'on':''}" aria-pressed="${k===i}">${x[0]}</button></li>`).join('');
  $('tcd').innerHTML=`<div class="im"><img src="assets/${t[4]}" alt="${t[0]}"></div><div class="tx">${t[1]?`<p class="k"><b>${t[1]}</b>${t[2]}</p>`:''}<p>${t[3]}</p><a class="link" href="${t[6]}">${t[5]}</a></div>`};
 tech(0);$('tcl').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tech(+b.dataset.t);const n=$('tcl').children[b.dataset.t].firstChild;n.focus({preventScroll:true});const l=$('tcl');if(l.scrollWidth>l.clientWidth)l.scrollTo({left:n.offsetLeft-20})}});
}

/* ---------- specs, warranty, in the box ---------- */
$('spg').innerHTML=sp.map(g=>{const im=g.imgs.map(s=>`<img src="${s}" alt="" loading="lazy">`).join(''),draw=g.lab&&g.imgs.length;
 return `<section class="sg"><div class="sg-h">${g.up?`<p>${g.up}</p>`:''}${g.h?`<h3>${g.lab?`<span>${g.lab}</span>`:''}${g.h}</h3>`:''}${draw?im:''}</div><div class="sg-b">${g.note.map(n=>`<p>${n}</p>`).join('')}${g.rows.length?`<dl>${g.rows.map(([k,v])=>`<div><dt>${k}</dt>${v.length?`<dd>${v.join('<br>')}</dd>`:''}</div>`).join('')}</dl>`:''}${draw?'':im}</div></section>`}).join('');
const doc=(id,html,label)=>{let out='';const L=LT.lines(html).filter(l=>l.t);
 $(id).innerHTML=L.map((l,i)=>{const h=l.h.replace(/📧\s*/,'').replace(/[:：]$/,'');
  if(i===0)return `<h2>${h}</h2>`;if(l.b&&/[:：]$/.test(l.t))return `<h3>${h}</h3>`;
  const m=l.h.match(/^(Attention)\s*[:：]\s*(.*)$/i);return m?`<h3>${m[1]}</h3><p>${m[2]}</p>`:`<p>${h}</p>`}).join('')};
doc('warranty',p.warranty);doc('inbox',p.in_the_box);

/* ---------- related products, buying guides ---------- */
$('rel').innerHTML=p.related.map(r=>{const w=(l,v)=>v?`<span><i>${l}</i><b>${v}</b></span>`:'';
 return `<a class="pc" href="product.html"><div class="im"><img src="assets/${r.img}" alt="${r.name}"></div><div class="bd"><h3>${r.name}</h3><div class="ft"><span class="pr">${r.price?`<small>${p.cur}</small>${r.price}+`:''}</span><span class="wt">${w('Flyweight',r.fly)}${w('Standard',r.std)}</span></div></div></a>`}).join('');
$('guides').innerHTML=[['How to choose rim tape?','how-to-choose-rim-tape'],['How to choose a valve?','how-to-choose-valve'],['How to choose spokes?','how-to-choose-spokes'],['How to choose the hub?','how-to-choose-the-hub'],['How to choose the rim?','how-to-choose-the-rim'],['How to get a discount?','how-to-get-discount']]
 .map(([t,q])=>`<li><a href="service-detail.html?q=${q}">${t}</a></li>`).join('');

/* ---------- section nav ---------- */
const TAB=[['overview','OVERVIEW'],['tech','TECHNOLOGY'],['specs','SPECS'],['warranty','WARRANTY'],['inbox','IN THE BOX']].filter(([i])=>!$(i).hidden&&$(i).textContent.trim());
$('stabs').innerHTML=TAB.map(([i,t])=>`<a href="#${i}">${t}</a>`).join('');
const tabs=[...$('stabs').children],spy=()=>{let c=0;const top=i=>Math.round($(i).getBoundingClientRect().top);TAB.forEach(([i],k)=>{if(top(i)<220&&(top(i)!==top(TAB[c][0])||location.hash==='#'+i))c=k});tabs.forEach((a,k)=>a.classList.toggle('on',k===c));document.body.classList.toggle('past',$('buy').getBoundingClientRect().bottom<140);const a=$('act').getBoundingClientRect();document.body.classList.toggle('nobuy',a.top>innerHeight-60||a.bottom<60)};
addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);addEventListener('hashchange',spy);spy();
})();
