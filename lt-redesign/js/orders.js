/* My Orders — copy, filters, buttons and dialogs verbatim from pages/order/index.vue; the status sentence is payment-result's.
   Data: GET /website/order/list → orders[] (order_id, create_time, order_status, actual_amount, payment_method,
   products[] {name, headerImg, quantity}); the sample data calls them orderItems[].product_name. */
(function(){
const $=id=>document.getElementById(id);
const orders=window.LT_ORDERS.map(o=>Object.assign({},o)),find=id=>orders.find(o=>o.order_id===id);
const FILTERS=[['all','All Orders'],...['pending_payment','pending_shipment','shipped','in_transit','customs_clearance','delivered','completed','cancelled','refunding','refunded'].map(s=>[s,LT.STATUS[s]])];
const url=o=>'order-detail.html?id='+o.order_id,sd=t=>new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
const name=(i,l)=>(l?`<a href="${l}">${i.product_name}</a>`:i.product_name)+(i.quantity>1?` <small>× ${i.quantity}</small>`:'');
/* the next step for this status, if there is one */
const step=o=>{const s=o.order_status;return LT.can.pay(s)&&o.payment_method?`<button class="btn btn-primary" type="button" data-pay="${o.order_id}">Pay Now</button>`
 :LT.can.confirm(s)?`<button class="btn btn-primary" type="button" data-rc="${o.order_id}">Confirm Receipt</button>`:''};
const after=(o,c)=>LT.can.afterSale(o.order_status)?`<a class="${c}" href="after-sale-apply.html?id=${o.order_id}">Apply After-Sale</a>`:'';
const cancel=o=>LT.can.cancel(o.order_status)?`<button class="tx" type="button" data-cx="${o.order_id}">Cancel Order</button>`:'';
const L=LTList({filters:FILTERS,per:10,all:()=>orders,match:(o,f)=>o.order_status===f,
 open:o=>!['completed','cancelled','refunded'].includes(o.order_status),
 tone:o=>LT.tone(o.order_status),dim:o=>o.order_status==='cancelled',items:o=>o.empty?[{headerImg:'assets/products/wr25-50.webp'}]:o.orderItems,
 lead:o=>`<h2>${LT.STATUS[o.order_status]}</h2>${LT.MSG[o.order_status]?`<p class="ms">${LT.MSG[o.order_status]}</p>`:''}
  <div class="nm">${o.orderItems.slice(0,3).map((i,k)=>`<p>${name(i,k?'':url(o))}</p>`).join('')}</div>
  <p class="mt"><span>Order #${o.order_id}</span><span>${sd(o.create_time)}</span></p>
  <p class="tt"><span>Total:</span>${LT.money(o.actual_amount)}</p>
  <div class="ac">${step(o)}<a class="btn btn-ghost" href="${url(o)}">View Details</a>${after(o,'tx')}${cancel(o)}</div>`,
 row:o=>{const [it,...r]=o.orderItems,s=o.order_status,b=step(o)||after(o,'btn btn-ghost');
  return `<li class="${s==='cancelled'?'dim':''}" data-go="${url(o)}"><div class="im wl-b"><div class="wl" data-wl="${LT.pieces(o.orderItems).join('|')}"></div></div>
  <div><p class="st-w ${LT.tone(s)}">${LT.STATUS[s]}</p><h3>${name(it,url(o))}</h3>${r.map(i=>`<p class="x">${name(i)}</p>`).join('')}
   <p class="mt"><span>Order #${o.order_id}</span><span>${sd(o.create_time)}</span></p></div>
  <div class="rt"><p class="tt"><span>Total:</span>${LT.money(o.actual_amount)}</p>${b||`<a class="link" href="${url(o)}">View Details</a>`}</div></li>`},
 loading:'Loading orders...',empty:{h:'No Orders Found',p:"You haven't placed any orders yet.",b:'CONTINUE SHOPPING',href:'products.html'}});

let cxId;const cx=LT.modal('cxMdl',()=>{find(cxId).order_status='cancelled';LT.toast('Order cancelled successfully');L.refresh()});
document.addEventListener('click',e=>{
 const c=e.target.closest('[data-cx]');if(c){cxId=c.dataset.cx;cx.open();return}
 if(e.target.closest('[data-pay]')){$('payMdl').hidden=false;setTimeout(()=>{LT.toast('Payment created successfully. Redirecting to payment page...');setTimeout(()=>location.href='payment-result.html?s=paid',900)},1100);return}
 const r=e.target.closest('[data-rc]');
 if(r){r.disabled=true;setTimeout(()=>{find(r.dataset.rc).order_status='delivered';LT.toast('Receipt confirmed successfully');L.refresh()},700)}
});
})();
