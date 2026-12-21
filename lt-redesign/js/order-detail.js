/* Order Details — copy, blocks, summary lines, actions and their rules verbatim from pages/order/detail.vue:
   ORDER DETAILS · Order # • date · status; Items Ordered; Delivery Information (Shipping Method, Tracking Number /
   "Not yet shipped", Shipment Date / N/A, Estimated Delivery = ship_time + 10 days / "Calculating...", Track Package → 17track);
   Contact Information; Order Notes; Refund History; Shipping Address; ORDER SUMMARY (Item Subtotal, Discount Amount when > 0,
   Shipping Cost, Exchange Rate, TOTAL COST, Refunded / PAID when refunded); Pay Now · Cancel Order · Confirm Receipt ·
   Complete Order · Apply After-Sale · Back to Orders. Manual (installment) orders are not drawn here yet. */
(function(){
const $=id=>document.getElementById(id);
const STAGES=['pending_shipment','shipped','in_transit','customs_clearance','delivered','completed'];
const ALL=window.LT_ORDERS;
const q=new URLSearchParams(location.search);
const pick=id=>ALL.find(o=>o.order_id===id);

/* review states: one sample order per status */
const base={pending_payment:0,paid:0,pending_shipment:0,shipped:1,in_transit:1,customs_clearance:1,delivered:1,completed:2,cancelled:4,refunding:3,refunded:3};
function sample(s){
 const o=JSON.parse(JSON.stringify(ALL[base[s]]));o.order_status=s;
 if(['pending_payment','paid','pending_shipment','cancelled'].includes(s)){o.tracking_number=null;o.ship_time=null}
 if(s!=='pending_payment'&&s!=='cancelled'&&!o.pay_time)o.pay_time=new Date(new Date(o.create_time).getTime()+6e5).toISOString();
 if(s==='delivered')o.deliver_time='2026-12-16T14:10:00';
 if(s==='refunding')o.refunds=[{refunded_at:'2026-10-30T09:00:00',source:'after_sale',service_type:'refund_only',currency:'USD',amount:464,status:'processing'}];
 return o;
}
let order;

const REASON={return:'Return Refund',compensation:'Compensation',price_adjust:'Price Adjustment',cancel:'Order Cancellation'};
const SERVICE={refund_only:'Refund Only',return_refund:'Return & Refund',exchange:'Exchange',resend:'Resend',repair:'Repair'};
const refundTitle=r=>r.source==='after_sale'?SERVICE[r.service_type]||'After-Sale Refund':REASON[r.reason_type]||'Refund';
const rDate=t=>t?new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}):'-';
const eta=t=>{if(!t)return'Calculating...';const d=new Date(t);d.setDate(d.getDate()+10);
 return d.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})};

/* status: the live status sentence, then four milestones with the times the order document carries.
   Customs is not a fixed stop (the back office can move an order from customs back to transit), so it
   relabels the third milestone instead of being a step of its own. Completed is the customer's or the
   15-day auto confirmation after delivery, not a shipping stop: it shows in the chip and the sentence. */
const sd=t=>t?new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}):'';
function track(s){
 const el=$('tr'),o=order;
 if(s==='pending_payment'||!LT.MSG[s]){el.hidden=true;return}
 el.hidden=false;
 const reach={paid:0,pending_shipment:0,shipped:1,in_transit:2,customs_clearance:2,delivered:3,completed:3}[s];
 let ms='';
 if(reach!==undefined){
  const steps=[['Paid',sd(o.pay_time)],['Shipped',sd(o.ship_time)],[s==='customs_clearance'?'Customs Clearance':'In Transit',''],
   ['Delivered',o.deliver_time?sd(o.deliver_time):o.ship_time?`Estimated Delivery<br>${eta(o.ship_time)}`:'']];
  ms=`<ol class="ms">${steps.map(([l,t],k)=>`<li class="${k<reach?'done':k===reach?'now':''}"${k===reach?' aria-current="step"':''}>
   <span class="mk">${k<=reach?LT.ic('check'):''}</span><b>${l}</b>${t?`<small>${t}</small>`:''}</li>`).join('')}</ol>`;
 }
 el.className='dt-st '+LT.tone(s);
 el.innerHTML=`<p class="dt-sm">${LT.MSG[s]}</p>${ms}`;
}

function render(){
 const o=order,s=o.order_status,cur=o.currency||'USD';
 $('mNo').textContent='Order #'+o.order_id;$('mDt').textContent=LT.date(o.create_time);$('mSt').innerHTML=LT.chip(s);
 track(s);
 $('oi').innerHTML=LT.items(o.orderItems,cur);
 const tn=o.tracking_number;
 $('dlv').innerHTML=`<div><dt>Shipping Method</dt><dd>${o.delivery_info.shipping_option}</dd></div>
  <div><dt>Tracking Number</dt>${tn?`<dd>${tn}</dd>`:'<dd class="mu">Not yet shipped</dd>'}</div>
  <div><dt>Shipment Date</dt><dd${o.ship_time?'':' class="mu"'}>${LT.date(o.ship_time)}</dd></div>
  <div><dt>Estimated Delivery</dt><dd${o.ship_time?'':' class="mu"'}>${eta(o.ship_time)}</dd></div>`;
 $('trk').innerHTML=tn?`<a class="btn btn-ghost dt-tk" href="https://www.17track.net/en?nums=${tn}" target="_blank" rel="noopener">${LT.ic('truck')}Track Package</a>`:'';
 $('addr').innerHTML=LT.address(o.address_info);
 const c=o.contact_info||{};
 $('ctc').innerHTML=`<div><dt>Contact Type</dt><dd>${c.type==='company'?'Company':'Individual'}</dd></div>
  <div><dt>Contact Name</dt><dd>${c.type==='company'?c.company_name:c.name}</dd></div>
  <div><dt>Phone Number</dt><dd>${(o.delivery_info&&o.delivery_info.phone)||o.address_info.phone}</dd></div>
  <div><dt>E-mail</dt><dd>${c.email||o.address_info.email}</dd></div>`;
 const n=o.order_notes||o.remark;$('sNote').hidden=!n;$('note').textContent=n||'';
 const rf=o.refunds||[];$('sRf').hidden=!rf.length;
 $('rf').innerHTML=rf.map(r=>`<tr><td>${rDate(r.refunded_at)}</td><td>${refundTitle(r)}</td><td class="r neg">- ${r.currency} ${Number(r.amount).toFixed(2)}</td>
  <td><span class="st ${r.status==='completed'?'ref':'warn'}"><i></i>${r.status==='completed'?'Refunded':'Processing'}</span></td></tr>`).join('');
 /* summary */
 const refunded=rf.filter(r=>r.status==='completed').reduce((t,r)=>t+Number(r.amount),0);
 const net=Math.max(0,Math.round((o.converted_total-refunded)*100)/100);
 $('sl').innerHTML=`<div><dt>Item Subtotal</dt><dd>${LT.money(o.total_amount)}</dd></div>
  ${o.discount_amount>0?`<div><dt>Discount Amount</dt><dd>- ${LT.money(o.discount_amount)}</dd></div>`:''}
  <div><dt>Shipping Cost</dt><dd>${LT.money(o.shipping_fee)}</dd></div>
  <div class="xr"><dt>Exchange Rate</dt><dd>1 USD = ${(o.exchange_rate||1).toFixed(4)} ${cur}</dd></div>
  <div class="tot"><dt>TOTAL COST</dt><dd>${LT.money(o.converted_total,cur)}</dd></div>
  ${refunded>0?`<div class="rfd"><dt>Refunded</dt><dd>- ${cur} ${refunded.toFixed(2)}</dd></div><div class="net"><dt>PAID</dt><dd>${cur} ${net.toFixed(2)}</dd></div>`:''}`;
 $('sum').classList.toggle('void',s==='cancelled');
 const b=[];
 if(LT.can.pay(s)&&['paypal','alipay'].includes(o.payment_method))b.push(`<button class="btn btn-primary full" type="button" id="aPay">${LT.ic('card')}Pay Now</button>`);
 if(LT.can.cancel(s))b.push(`<button class="btn btn-ghost full" type="button" id="aCx">${LT.ic('x')}Cancel Order</button>`);
 if(LT.can.confirm(s))b.push(`<button class="btn btn-primary full" type="button" id="aRc">${LT.ic('check')}Confirm Receipt</button>`);
 if(LT.can.complete(s))b.push(`<button class="btn btn-primary full" type="button" id="aDone">${LT.ic('check')}Complete Order</button>`);
 if(LT.can.afterSale(s))b.push(`<a class="btn btn-ghost full" href="after-sale-apply.html?id=${o.order_id}">${LT.ic('shield')}Apply After-Sale</a>`);
 $('act').innerHTML=b.join('');$('act').hidden=!b.length;
 requestAnimationFrame(()=>LT.route($('route'),o.address_info,{done:['delivered','completed'].includes(s)}));
 document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===(q.get('s')||'')));
}

const cx=LT.modal('cxMdl',()=>{order.order_status='cancelled';order.tracking_number=null;LT.toast('Order cancelled successfully');render()});
const busy=(btn,fn)=>{btn.disabled=true;btn.innerHTML='<span class="spn"></span>'+btn.textContent;setTimeout(fn,800)};
$('act').addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.id==='aPay')busy(t,()=>location.href='payment-result.html?s=paid'); // live: goes to the PayPal approval link
 if(t.id==='aCx')cx.open();
 if(t.id==='aRc')busy(t,()=>{order.order_status='delivered';order.deliver_time=new Date().toISOString();LT.toast('Receipt confirmed successfully');render()});
 if(t.id==='aDone')busy(t,()=>{order.order_status='completed';LT.toast('Order completed successfully');render()});
});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(order)LT.route($('route'),order.address_info,{done:['delivered','completed'].includes(order.order_status)})},150)});

/* review-only switcher */
const RV=['loading'].concat(Object.keys(base));
$('rv').innerHTML='<b>评审用 · 切换状态（不属于页面）</b>'+RV.map(s=>`<a href="?s=${s}" data-s="${s}">${s}</a>`).join('');
if(q.has('norv'))$('rv').hidden=true;

const s0=q.get('s');
if(s0==='loading'){document.querySelector('.rv a[data-s=loading]').classList.add('on')}
else{
 order=s0&&base[s0]!==undefined?sample(s0):JSON.parse(JSON.stringify(pick(q.get('id'))||ALL[1]));
 setTimeout(()=>{$('ld').hidden=true;$('pg').hidden=false;render()},q.has('now')?0:600);
}
})();
