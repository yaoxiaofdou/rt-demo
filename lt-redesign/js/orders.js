/* My Orders — copy, filters, buttons and their rules verbatim from pages/order/index.vue:
   sidebar ORDER STATUS (11 filters), order card (Order #, date, status, products, Subtotal/Shipping/Total),
   View Details · Pay Now · Cancel Order · Confirm Receipt · Apply After-Sale, cancel dialog, payment dialog, notices. */
(function(){
const $=id=>document.getElementById(id);
const FILTERS=[['all','All Orders'],['pending_payment','Pending Payment'],['pending_shipment','Pending Shipment'],['shipped','Shipped'],['in_transit','In Transit'],
 ['customs_clearance','Customs Clearance'],['delivered','Delivered'],['completed','Completed'],['cancelled','Cancelled'],['refunding','Refunding'],['refunded','Refunded']];
const STAGES=['pending_shipment','shipped','in_transit','customs_clearance','delivered','completed'];
const PER=4;
const orders=window.LT_ORDERS.map(o=>Object.assign({},o));
let sel='all',page=1;

$('flt').innerHTML=FILTERS.map(([v,l])=>`<li><button type="button" data-f="${v}">${l}</button></li>`).join('');

/* progress: one segment per shipping status, from paid to completed */
const bar=s=>{const i=STAGES.indexOf(s==='paid'?'pending_shipment':s);
 return i<0?'':`<div class="pb" role="img" aria-label="${LT.STATUS[s]}">${STAGES.map((_,k)=>`<i class="${k<i||s==='completed'?'d':k===i?'c':''}" style="--k:${k}"></i>`).join('')}</div>`};

function card(o){
 const s=o.order_status,b=[];
 if(LT.can.pay(s)&&o.payment_method)b.push(`<button class="btn btn-primary" type="button" data-pay="${o.order_id}">Pay Now</button>`);
 if(LT.can.cancel(s))b.push(`<button class="btn btn-ghost" type="button" data-cx="${o.order_id}">Cancel Order</button>`);
 if(LT.can.confirm(s))b.push(`<button class="btn btn-ghost" type="button" data-rc="${o.order_id}">Confirm Receipt</button>`);
 if(LT.can.afterSale(s))b.push(`<a class="btn btn-ghost" href="after-sale-apply.html?id=${o.order_id}">Apply After-Sale</a>`);
 return `<article class="oc ${LT.tone(s)}" data-go="${o.order_id}">
  <header class="oc-h"><div><h3>Order #${o.order_id}</h3><p>${LT.date(o.create_time)}</p></div>${LT.chip(s)}</header>
  ${bar(s)}
  <ul class="oi oc-i">${LT.items(o.orderItems,o.currency)}</ul>
  <footer class="oc-f">
   <dl class="oc-t"><div><dt>Subtotal:</dt><dd>${LT.money(o.total_amount)}</dd></div><div><dt>Shipping:</dt><dd>${LT.money(o.shipping_fee)}</dd></div>
    <div class="m"><dt>Total:</dt><dd>${LT.money(o.actual_amount)}</dd></div></dl>
   <div class="oc-a"><a class="link" href="order-detail.html?id=${o.order_id}">View Details</a>${b.join('')}</div>
  </footer></article>`;
}

function render(mode){
 document.querySelectorAll('#flt button').forEach(x=>x.classList.toggle('on',x.dataset.f===sel));
 const L=$('list');
 if(mode==='loading'){
  L.innerHTML=`<div class="od-ld"><span class="ring"></span><p>Loading orders...</p></div>`+'<div class="oc sk-c"><span class="sk" style="width:40%"></span><span class="sk" style="width:70%"></span><span class="sk" style="width:55%"></span></div>'.repeat(2);return}
 const rows=orders.filter(o=>sel==='all'||o.order_status===sel);
 if(mode==='empty'||!rows.length){
  L.innerHTML=`<div class="em od-em"><div class="em-im"><img src="assets/products/wr25-50.webp" alt=""></div>
   <h2>No Orders <em>Found</em></h2><p>You haven't placed any orders yet.</p><a class="btn btn-primary" href="products.html">CONTINUE SHOPPING</a></div>`;return}
 const pages=Math.ceil(rows.length/PER);page=Math.min(page,pages);
 L.innerHTML=rows.slice((page-1)*PER,page*PER).map(card).join('')+
  `<nav class="pg" aria-label="Pagination"><button type="button" data-pg="${page-1}" ${page===1?'disabled':''} aria-label="Previous page"><svg viewBox="0 0 12 12"><path d="M7.5 2.5 4 6l3.5 3.5"/></svg></button>${
   Array.from({length:pages},(_,i)=>`<button type="button" data-pg="${i+1}" class="${i+1===page?'on':''}"${i+1===page?' aria-current="page"':''}>${i+1}</button>`).join('')
  }<button type="button" data-pg="${page+1}" ${page===pages?'disabled':''} aria-label="Next page"><svg viewBox="0 0 12 12"><path d="M4.5 2.5 8 6 4.5 9.5"/></svg></button></nav>`;
 L.querySelectorAll('.oc').forEach((c,i)=>c.style.animationDelay=i*60+'ms');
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
