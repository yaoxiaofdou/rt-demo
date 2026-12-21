/* My Orders v2 — copy, filters, buttons and their rules verbatim from pages/order/index.vue
   (ORDER STATUS filters, Order #, date, status, products, Total:, View Details · Pay Now · Cancel Order ·
   Confirm Receipt · Apply After-Sale, dialogs, notices); the status sentence is payment-result's statusMessage.
   Layout: one row per order — the wheels large, one status in words, the total in big light numerals,
   the next step as the only filled button. The count is the list response's total. */
(function(){
const $=id=>document.getElementById(id);
const FILTERS=[['all','All Orders'],['pending_payment','Pending Payment'],['pending_shipment','Pending Shipment'],['shipped','Shipped'],['in_transit','In Transit'],
 ['customs_clearance','Customs Clearance'],['delivered','Delivered'],['completed','Completed'],['cancelled','Cancelled'],['refunding','Refunding'],['refunded','Refunded']];
const PER=4;
const orders=window.LT_ORDERS.map(o=>Object.assign({},o));
let sel='all',page=1;

$('flt').innerHTML=FILTERS.map(([v,l])=>`<li><button type="button" data-f="${v}">${l}</button></li>`).join('');

const num=n=>Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const big=(n,c)=>`<span class="ax-num"><span class="ax-cur">${c||'USD'}</span>${num(n)}</span>`;
const arrow='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4"/></svg>';
const sd=t=>new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
function card(o){
 const s=o.order_status,b=[],[it,...rest]=o.orderItems,url='order-detail.html?id='+o.order_id;
 /* the next step is the only filled button; the rest stay quiet */
 if(LT.can.pay(s)&&o.payment_method)b.push(`<button class="btn btn-primary" type="button" data-pay="${o.order_id}">Pay Now</button>`);
 if(LT.can.confirm(s))b.push(`<button class="btn btn-ink" type="button" data-rc="${o.order_id}">Confirm Receipt</button>`);
 if(LT.can.afterSale(s))b.push(`<a class="btn btn-ghost" href="after-sale-apply.html?id=${o.order_id}">Apply After-Sale</a>`);
 b.push(`<a class="lk" href="${url}">View Details${arrow}</a>`);
 if(LT.can.cancel(s))b.push(`<button class="tx" type="button" data-cx="${o.order_id}">Cancel Order</button>`);
 return `<article class="or ${LT.tone(s)}" data-go="${o.order_id}">
  <a class="or-im" href="${url}" tabindex="-1" aria-hidden="true"><img src="${it.headerImg}" alt="">${it.quantity>1?`<span class="q">×${it.quantity}</span>`:''}
   ${rest.length?`<span class="or-more">${rest.slice(0,2).map(r=>`<span><img src="${r.headerImg}" alt=""></span>`).join('')}</span>`:''}</a>
  <div class="or-b">
   <p class="or-s"><span class="sw ${LT.tone(s)}"><i></i>${LT.STATUS[s]}</span>${LT.MSG[s]?`<span>${LT.MSG[s]}</span>`:''}</p>
   <h3><a href="${url}">${it.product_name}</a>${it.quantity>1?`<small>× ${it.quantity}</small>`:''}</h3>
   ${rest.length?`<ul class="or-x">${rest.map(r=>`<li>${r.product_name}${r.quantity>1?`<small>× ${r.quantity}</small>`:''}</li>`).join('')}</ul>`:''}
   <p class="or-m"><span>Order #${o.order_id}</span><span>${sd(o.create_time)}</span></p>
  </div>
  <div class="or-t"><span class="ax-ey">Total:</span>${big(o.actual_amount)}</div>
  <div class="or-a">${b.join('')}</div>
 </article>`;
}

function render(mode){
 document.querySelectorAll('#flt button').forEach(x=>x.classList.toggle('on',x.dataset.f===sel));
 const L=$('list');$('ctL').textContent=FILTERS.find(f=>f[0]===sel)[1];
 if(mode==='loading'){
  $('ctN').textContent='00';
  L.innerHTML=`<div class="ax-ld"><span class="ring"></span><p>Loading orders...</p></div>`+'<div class="or or-sk"><span class="or-im"></span><div><span class="sk" style="width:22%"></span><span class="sk" style="width:64%;height:22px"></span><span class="sk" style="width:40%"></span></div></div>'.repeat(2);return}
 const rows=mode==='empty'?[]:orders.filter(o=>sel==='all'||o.order_status===sel);
 $('ctN').textContent=String(rows.length).padStart(2,'0');
 if(!rows.length){
  L.innerHTML=`<div class="em ax-em"><div class="em-im"><img src="assets/products/wr25-50.webp" alt=""></div>
   <h2>No Orders <em>Found</em></h2><p>You haven't placed any orders yet.</p><a class="btn btn-primary" href="products.html">CONTINUE SHOPPING</a></div>`;return}
 const pages=Math.ceil(rows.length/PER);page=Math.min(page,pages);
 const ch=d=>`<svg viewBox="0 0 14 14" aria-hidden="true"><path d="${d?'M5 2.5 9.5 7 5 11.5':'M9 2.5 4.5 7 9 11.5'}"/></svg>`;
 L.innerHTML=rows.slice((page-1)*PER,page*PER).map(card).join('')+(pages>1?
  `<nav class="ax-pg" aria-label="Pagination"><button class="ar" type="button" data-pg="${page-1}" ${page===1?'disabled':''} aria-label="Previous page">${ch(0)}</button>
   <div class="nums">${Array.from({length:pages},(_,i)=>`<button type="button" data-pg="${i+1}" class="${i+1===page?'on':''}"${i+1===page?' aria-current="page"':''}>${String(i+1).padStart(2,'0')}</button>`).join('')}</div>
   <button class="ar" type="button" data-pg="${page+1}" ${page===pages?'disabled':''} aria-label="Next page">${ch(1)}</button></nav>`:'');
 L.querySelectorAll('.or').forEach((c,i)=>c.style.animationDelay=i*80+'ms');
}
function load(){render('loading');setTimeout(()=>render(),700)}

let cxId;
const cx=LT.modal('cxMdl',()=>{const o=orders.find(x=>x.order_id===cxId);o.order_status='cancelled';LT.toast('Order cancelled successfully');render()});

document.addEventListener('click',e=>{
 const f=e.target.closest('[data-f]');if(f){sel=f.dataset.f;page=1;load();setRv(sel);return}
 const pg=e.target.closest('[data-pg]');if(pg&&!pg.disabled){page=+pg.dataset.pg;render();scrollTo({top:0,behavior:'smooth'});return}
 const p=e.target.closest('[data-pay]');
 if(p){$('payMdl').hidden=false;setTimeout(()=>{LT.toast('Payment created successfully. Redirecting to payment page...');setTimeout(()=>location.href='payment-result.html?s=paid',900)},1100);return}
 const c=e.target.closest('[data-cx]');if(c){cxId=c.dataset.cx;cx.open();return}
 const r=e.target.closest('[data-rc]');
 if(r){r.disabled=true;setTimeout(()=>{orders.find(x=>x.order_id===r.dataset.rc).order_status='delivered';LT.toast('Receipt confirmed successfully');render()},700);return}
 if(e.target.closest('a,button,.rv'))return;
 const g=e.target.closest('[data-go]');if(g)location.href='order-detail.html?id='+g.dataset.go;
});

/* review-only switcher */
const RV=['all','loading','empty'].concat(FILTERS.slice(1).map(f=>f[0]));
$('rv').innerHTML='<b>评审用 · 切换状态（不属于页面）</b>'+RV.map(s=>`<a href="?s=${s}" data-s="${s}">${s}</a>`).join('');
function setRv(s){document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===s))}
$('rv').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();e.stopPropagation();go(a.dataset.s)});
function go(s){history.replaceState(null,'','?s='+s);setRv(s);
 if(s==='loading'){sel='all';render('loading')}else if(s==='empty'){sel='all';render('empty')}else{sel=s;page=1;render()}}

const q=new URLSearchParams(location.search);
if(q.has('norv'))$('rv').hidden=true;
const s0=q.get('s');
if(s0&&RV.includes(s0))go(s0);else{setRv('all');load()}
})();
