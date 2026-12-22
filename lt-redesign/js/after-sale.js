/* After-Sale Records — copy and filters verbatim from pages/after-sale/index.vue (Completed filters on handle_status, the rest on review_status).
   Data: GET /website/after-sale/list. It has no pictures: they come from the order each request belongs to
   (GET /website/order/detail?id=), matched by product_name; the text shows first and the wheels follow. */
(function(){
const url=a=>'after-sale-detail.html?id='+a.after_sale_id,sd=t=>new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
const todo=a=>LT.needsReturn(a)&&!a.return_tracking_number;
const names=a=>LT.asItems(a).map(i=>`<p class="x">${i.product_name}${i.quantity>1?` <small>× ${i.quantity}</small>`:''}</p>`).join('');
const meta=a=>`<p class="mt"><span>#${a.after_sale_id}</span><span>Related Order: ${a.order_id}</span><span>${sd(a.create_time)}</span></p>`;
const refund=a=>LT.asRefund(a)?`<p class="tt"><span>Refund</span>${LT.money(a.refund_amount)}</p>`:'';
LTList({filters:[['all','All Records'],['pending','Pending Review'],['approved','Approved'],['rejected','Rejected'],['completed','Completed']],per:10,
 all:()=>LT_AFTER_SALES,match:(a,f)=>f==='completed'?a.handle_status==='completed':a.review_status===f,
 open:todo,
 tone:a=>LT.asState(a)[1],dim:()=>false,items:a=>a.empty?[{headerImg:'assets/products/wr25-50.webp',quantity:1}]:LT.asItems(a),
 lead:a=>`<h2>${LT.asState(a)[0]}</h2>${a.review_remark?`<p class="ms">${a.review_remark}</p>`:''}
  <div class="nm"><p><a href="${url(a)}">${LT.SERVICE[a.service_type]}</a></p></div>${names(a)}${meta(a)}${refund(a)}
  <div class="ac"><a class="btn btn-primary" href="${url(a)}">View Details</a></div>`,
 row:a=>{const [s,t]=LT.asState(a);return `<li data-go="${url(a)}"><div class="im"><div class="wl" data-wl="${LT.pieces(LT.asItems(a)).join('|')}"></div></div>
  <div><p class="st-w ${t}">${s}</p><h3><a href="${url(a)}">${LT.SERVICE[a.service_type]}</a></h3>${names(a)}<p class="rs">${a.reason}</p>${meta(a)}</div>
  <div class="rt">${refund(a)}<a class="link" href="${url(a)}">View Details</a></div></li>`},
 loading:'Loading after-sale records...',empty:{h:'No Records Found',p:"You haven't submitted any after-sale requests yet.",b:'GO TO ORDERS',href:'orders.html'}});
})();
