/* After-Sale Service v2 (apply) — copy and rules verbatim from pages/order/after-sale-apply/index.vue:
   Order Info (Order Number, Order Status), Service Type (Refund Only only while the order is unshipped:
   pending_shipment / paid), Select Items to Return for Return & Refund and Exchange (/website/after-sale/returnable-items:
   Already returned, price, quantity "/ max", Estimated Refund:), REASON (required, 1200), DESCRIPTION (OPTIONAL),
   Evidence Photos (Optional) — max 6, 10MB each — and every notice.
   Layout as the other account pages: numbered editorial sections, the service types as large tiles,
   and the Submit button on a bar that stays at the bottom of the screen with the estimated refund. */
(function(){
const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
const ALL=['refund_only','return_refund','exchange','resend','repair'];
const num=n=>Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
let o,types,sel={},ev=[],busy=false,items=[];

/* sample: returnable-items = order items less what earlier requests took back */
function returnable(){
 return o.orderItems.map((it,i)=>{
  const done=LT_AFTER_SALES.filter(a=>a.order_id===o.order_id&&a.review_status!=='rejected')
   .flatMap(a=>a.return_items||[]).filter(r=>r.product_name===it.product_name).reduce((s,r)=>s+r.return_quantity,0);
  return {...it,item_id:i+1,returned_quantity:done,returnable_quantity:it.quantity-done};
 });
}

function init(){
 $('bk').href='order-detail.html?id='+o.order_id;
 types=['pending_shipment','paid'].includes(o.order_status)?['refund_only']:ALL;
 $('tys').innerHTML=types.map(t=>`<label class="ax-tc"><input type="radio" name="ty" value="${t}">${LT.ic(LT.SERVICE_IC[t])}<b>${LT.SERVICE[t]}</b></label>`).join('');
 $('oIt').innerHTML=o.orderItems.map(i=>`<li><span class="im"><img src="${i.headerImg}" alt="">${i.quantity>1?`<i>×${i.quantity}</i>`:''}</span><p>${i.product_name}</p></li>`).join('');
 $('oNo').textContent=o.order_id;$('bNo').textContent=o.order_id;
 $('oSt').innerHTML=`<span class="sw ${LT.tone(o.order_status)}"><i></i>${LT.STATUS[o.order_status]}</span>`;
 items=returnable();
 number();evid();
}
const ty=()=>(document.querySelector('[name=ty]:checked')||{}).value||'';
const showIt=()=>['return_refund','exchange'].includes(ty());
function number(){let n=0;document.querySelectorAll('.ax-sec').forEach(c=>{if(!c.hidden)c.querySelector('.n').textContent=String(++n).padStart(2,'0')})}

function renderItems(loading){
 const W=$('its');
 if(loading){W.innerHTML='<div class="ax-ld"><span class="ring"></span><p>Loading items...</p></div>';return}
 if(!items.length){W.innerHTML='<p class="as-no">No returnable items found for this order.</p>';return}
 W.innerHTML=`<ul class="ax-ri">${items.map(it=>{const n=sel[it.item_id],off=it.returnable_quantity<=0;
  return `<li class="${off?'off':''}${n?' on':''}"><label class="ck"><input type="checkbox" data-it="${it.item_id}" ${n?'checked':''} ${off?'disabled':''} aria-label="${it.product_name}"><span class="bx">${LT.ic('check')}</span></label>
  <span class="im"><img src="${it.headerImg}" alt=""></span>
  <div><h3>${it.product_name}</h3>${it.parsed_attrs&&it.parsed_attrs.length?`<p class="at">${it.parsed_attrs.map(a=>`<span>${a.attr_name}: <b>${a.value}</b></span>`).join('')}</p>`:''}
   ${it.returned_quantity>0?`<p class="rt">Already returned: ${it.returned_quantity}</p>`:''}</div>
  <div class="pq"><p class="p">$${(it.price||0).toFixed(2)}</p>
   ${n?`<div class="qty"><button type="button" data-dec="${it.item_id}" ${n<=1?'disabled':''} aria-label="Decrease">-</button><b>${n}</b><button type="button" data-inc="${it.item_id}" ${n>=it.returnable_quantity?'disabled':''} aria-label="Increase">+</button></div><span class="mx">/ ${it.returnable_quantity}</span>`:''}</div></li>`}).join('')}</ul>`;
 sum();
}
const refund=()=>items.reduce((s,it)=>s+(sel[it.item_id]?(it.price||0)*sel[it.item_id]:0),0);
function sum(){const r=showIt();$('bR').hidden=!r;$('bL').hidden=r;
 if(r)$('bRv').innerHTML=`<span class="ax-cur">$</span>${num(refund())}`}

function onType(){
 const sh=showIt();$('sIt').hidden=!sh;number();$('eTy').textContent='';$('sTy').classList.remove('bad');
 if(sh){renderItems(true);setTimeout(()=>renderItems(),q.has('now')?0:500)}else sum();
}

/* evidence: thumbnails + the Add Photos tile while fewer than 6 */
function evid(up){
 $('ev').innerHTML=ev.map((src,i)=>`<div class="t"><img src="${src}" alt="Evidence ${i+1}"><button type="button" data-rm="${i}" aria-label="Remove">${LT.ic('x')}</button></div>`).join('')+
  (ev.length<6?`<label class="add${up?' up':''}"><input type="file" id="fi" accept="image/png,image/jpeg,image/jpg,image/webp" multiple hidden>${up?'<span class="spn"></span>':LT.ic('plus')}<span>${up?'Uploading...':'Add Photos'}</span></label>`:'');
}
document.addEventListener('change',e=>{
 if(e.target.name==='ty')return onType();
 const c=e.target.closest('[data-it]');
 if(c){if(c.checked)sel[c.dataset.it]=1;else delete sel[c.dataset.it];renderItems();return}
 if(e.target.id==='fi'){
  const fs=[...e.target.files].slice(0,6-ev.length),ok=[];
  fs.forEach(f=>{if(f.size>10*1024*1024)LT.toast(`${f.name} exceeds 10MB limit`);else ok.push(URL.createObjectURL(f))});
  if(!ok.length)return;evid(true);setTimeout(()=>{ev=ev.concat(ok);evid()},800);
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='rs'){$('cRs').textContent=e.target.value.length;if(e.target.value.trim()){$('eRs').textContent='';$('fRs').classList.remove('bad')}}
 if(e.target.id==='ds')$('cDs').textContent=e.target.value.length;
});
document.addEventListener('click',e=>{
 const d=e.target.closest('[data-dec],[data-inc]');
 if(d){const id=d.dataset.dec||d.dataset.inc,it=items.find(x=>x.item_id==id);sel[id]=Math.max(1,Math.min(it.returnable_quantity,sel[id]+(d.dataset.inc?1:-1)));renderItems();return}
 const r=e.target.closest('[data-rm]');if(r){ev.splice(+r.dataset.rm,1);evid()}
});

/* submit: the live checks and notices, in the live order */
function validate(){
 let ok=true;
 if(!ty()){$('eTy').textContent='Service type is required';$('sTy').classList.add('bad');ok=false}
 if(!$('rs').value.trim()){$('eRs').textContent='Reason is required';$('fRs').classList.add('bad');ok=false}
 return ok;
}
$('fm').addEventListener('submit',e=>{
 e.preventDefault();if(busy)return;
 if(!validate()){LT.toast('Please check the form and fix the errors');const x=document.querySelector('.ax-sec.bad,.fd.bad');if(x&&!q.has('now'))x.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(showIt()&&!Object.keys(sel).length){LT.toast('Please select at least one item to return');$('sIt').scrollIntoView({behavior:'smooth',block:'center'});return}
 busy=true;const b=$('go');b.disabled=true;b.innerHTML='<span class="spn"></span>Submit';
 setTimeout(()=>{LT.toast('After-sale request submitted successfully!');setTimeout(()=>location.href='after-sale.html',1500)},900);
});

/* review-only switcher */
const RV={'':'default',unshipped:'unshipped',items:'return_refund',errors:'errors',photos:'photos',loading:'loading'};
$('rv').innerHTML='<b>评审用 · 切换状态（不属于页面）</b>'+Object.entries(RV).map(([k,l])=>`<a href="?s=${k}" data-s="${k}">${l}</a>`).join('');
const s0=q.get('s')||'';
document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===s0));
if(q.has('norv'))$('rv').hidden=true;
if(s0==='loading')return;
o=LT_ORDERS.find(x=>x.order_id===q.get('id'))||LT_ORDERS.find(x=>x.order_status==='completed');
if(s0==='unshipped')o={...LT_ORDERS[1],order_status:'pending_shipment'};
setTimeout(()=>{
 $('ld').hidden=true;$('fm').hidden=false;init();
 if(s0==='items'){document.querySelector('[value=return_refund]').checked=true;sel={1:1};onType();
  $('rs').value='The rear wheel makes a clicking noise from the hub.';$('cRs').textContent=$('rs').value.length}
 if(s0==='errors'){document.querySelector('[value=return_refund]').checked=true;onType();$('fm').requestSubmit()}
 if(s0==='photos'){ev=['assets/t-spoke-hole.webp','assets/t-rim-cutting.webp','assets/t-lateral.webp'];evid();document.querySelector('[value=repair]').checked=true;onType()}
},q.has('now')?0:600);
})();
