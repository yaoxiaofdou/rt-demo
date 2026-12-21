/* Cart — copy verbatim from the live /cart page and its cart component; options from the live configurator. */
(function(){
const money=n=>'USD '+n.toFixed(2);
const IC={
 x:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/></svg>',
 r:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'
};
let items=[
 {id:1,name:'LTC WR25-50 Disc 700C Aero Carbon Wheelset, 50mm Depth',img:'products/wr25-50.webp',custom:1,price:409,qty:1,sel:1,
  comp:[['Rim',[['Version','Flyweight'],['Access Holes','Access Holes'],['Weave','3K'],['Drain Hole','No Drain Holes'],['Finish','matte'],['Hole count','20H']]],
        ['Road Hub Front',[['Brand','DT SWISS 240'],['Road Front Axle','12*100'],['Brake System','Center lock'],['Ratchet','36T'],['Nipple Hole type','External Hole'],['Spokes type','1.8g carbon spoke']]],
        ['Road Rear Hub 20H',[['Road Rear Axle','12*142'],['Road free body','Shimano HG'],['Hub color','Black'],['Spoke Head','straight pull']]],
        ['Hook',[['Valve Stem','Apply Black Valve Stem'],['Tubeless Tape','Apply Tubeless Tape'],['Spare Spokes','+3 Spokes'],['Hook','Hook']]]],
  add:[['Rim Warranty service','Lifetime',80],['Decal','None',0]]},
 {id:2,name:'LTC R23-28 Disc 700C Climbing Carbon Rim, 28mm Ultralight',img:'products/r23-28.webp',custom:0,price:249,qty:2,sel:1,
  attrs:[['Version','Flyweight'],['Access Holes','without Access Holes'],['Weave','UD'],['Finish','glossy'],['Hole count','20H']]}
];
if(/[?&]empty/.test(location.search))items=[];
const $=id=>document.getElementById(id);
let pend=null;
function render(){
 const has=items.length>0;
 $('ct').hidden=!has;$('empty').hidden=has;
 if(!has){if(!$('rp').innerHTML)$('rp').innerHTML=['wr23-28','wr25-38','wr25-50','wr25-60'].map(id=>pcCard(LT_ROAD.find(p=>p.id===id)||LT_ROAD[0])).join('');return}
 $('sallt').textContent='Select All ('+items.length+' items)';
 const ns=items.filter(i=>i.sel).length;$('sall').checked=ns===items.length;$('sall').indeterminate=ns>0&&ns<items.length;
 $('items').innerHTML=items.map(it=>`<article class="ci ${it.sel?'':'off'}" data-id="${it.id}">
  <label class="ck"><input type="checkbox" ${it.sel?'checked':''} data-sel="${it.id}"><i></i></label>
  <a class="ci-im" href="product.html"><img src="assets/${it.img}" alt="${it.name}"></a>
  <div class="ci-b">
   <div class="ci-t"><h3><a href="product.html">${it.name}</a></h3>${it.custom?'<span class="chip">Custom</span>':''}</div>
   ${it.comp?`<dl class="spec">${it.comp.map(([g,a])=>`<div><dt>${g}</dt><dd>${a.map(([k,v])=>`<span>${k}: <b>${v}</b></span>`).join('')}</dd></div>`).join('')}
     <div class="ad"><dt>Services</dt><dd>${it.add.map(([k,v,p])=>`<span>${k}: <b>${v}</b>${p?` <em>(+USD ${p.toFixed(2)})</em>`:''}</span>`).join('')}</dd></div></dl>`
    :`<div class="attrs">${it.attrs.map(([k,v])=>`<span>${k}: <b>${v}</b></span>`).join('')}</div>`}
   <div class="ci-f">
    <div class="q"><span>Quantity:</span><div class="qty"><button data-q="-1" data-id="${it.id}" ${it.qty<=1?'disabled':''} aria-label="Decrease">−</button><b>${it.qty}</b><button data-q="1" data-id="${it.id}" aria-label="Increase">+</button></div></div>
    <button class="rm" data-rm="${it.id}">${IC.x}Remove</button>
    <p class="pr">${money(it.price*it.qty)}</p>
   </div>
  </div></article>`).join('');
 const s=items.filter(i=>i.sel);
 $('sn').textContent=s.length;
 $('st').textContent=money(s.reduce((a,i)=>a+i.price*i.qty,0));
 $('pay').textContent=s.length?'GO TO PAY':'SELECT ITEMS TO CHECKOUT';$('pay').disabled=!s.length;
}
$('gl').innerHTML=[['How to choose rim tape?','how-to-choose-rim-tape'],['How to choose a valve?','how-to-choose-valve'],['How to choose spokes?','how-to-choose-spokes'],['How to choose the hub?','how-to-choose-the-hub'],['How to choose the rim?','how-to-choose-the-rim'],['How to get a discount?','how-to-get-discount']]
 .map(([t,s],i)=>`<li><a href="service-detail.html?q=${s}"><span class="n">${String(i+1).padStart(2,'0')}</span><b>${t}</b>${IC.r}</a></li>`).join('');
document.addEventListener('change',e=>{
 if(e.target.id==='sall'){const v=e.target.checked;items.forEach(i=>i.sel=v);render()}
 const s=e.target.dataset.sel;if(s){const it=items.find(i=>i.id==s);it.sel=e.target.checked;render()}
});
document.addEventListener('click',e=>{
 const q=e.target.closest('[data-q]');if(q){const it=items.find(i=>i.id==q.dataset.id);it.qty=Math.max(1,it.qty+(+q.dataset.q));render();return}
 const r=e.target.closest('[data-rm]');if(r){pend=+r.dataset.rm;$('mdl').hidden=false;return}
 if(e.target.closest('[data-x]')||e.target.id==='mdl'){$('mdl').hidden=true;return}
 if(e.target.id==='pay'){location.href='order-confirmation.html';return}
 if(e.target.id==='rmok'){items=items.filter(i=>i.id!==pend);$('mdl').hidden=true;render();
   const t=$('toast');t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2400);return}
});
addEventListener('keydown',e=>{if(e.key==='Escape')$('mdl').hidden=true});
render();
})();
