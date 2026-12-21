/* Order Details v2 — copy, blocks, summary lines, actions and their rules verbatim from pages/order/detail.vue:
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

const num=n=>Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const big=(n,c)=>`<span class="ax-num"><span class="ax-cur">${c||'USD'}</span>${num(n)}</span>`;
const sd=t=>t?new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}):'';
const head=t=>{const w=t.split(' '),l=w.pop();return (w.length?w.join(' ')+' ':'')+'<em>'+l+'</em>'};

/* hero: the status is the headline, then the live sentence, the milestones and the next step.
   Milestones: Paid, Shipped, In Transit (relabelled during customs — the back office can move an order
   from customs back to transit), Delivered with the estimate until it lands. Completed is a confirmation,
   not a shipping stop, so it is the headline only. */
function hero(){
 const o=order,s=o.order_status,cur=o.currency||'USD';
 $('mNo').textContent='Order #'+o.order_id;$('mDt').textContent=LT.date(o.create_time);
 $('hT').innerHTML=head(LT.STATUS[s]);
 $('hero').className='ax-hero '+LT.tone(s);
 $('hS').innerHTML=s==='pending_payment'
  ?`<div class="ax-due"><span class="ax-ey">TOTAL COST</span>${big(o.converted_total,cur)}</div>`
  :`<p class="ax-msg">${LT.MSG[s]||''}</p>`;
 const reach={paid:0,pending_shipment:0,shipped:1,in_transit:2,customs_clearance:2,delivered:3,completed:3}[s];
 const M=$('ms');M.hidden=reach===undefined;
 if(reach!==undefined){
  const steps=[['Paid',sd(o.pay_time)],['Shipped',sd(o.ship_time)],[s==='customs_clearance'?'Customs Clearance':'In Transit',''],
   ['Delivered',o.deliver_time?sd(o.deliver_time):o.ship_time?`Estimated Delivery<br>${sd(eta0(o.ship_time))}`:'']];
  M.innerHTML=steps.map(([l,t],k)=>`<li class="${k<reach?'done':k===reach?'now':''}"${k===reach?' aria-current="step"':''}>
   <b>${k<=reach?LT.ic('check'):''}${l}</b>${t?`<small>${t}</small>`:''}</li>`).join('');
 }
 /* stage: the first wheel big, the rest as thumbnails */
 const [it,...rest]=o.orderItems;
 $('stage').innerHTML=`<img src="${it.headerImg}" alt="">${it.quantity>1?`<span class="q">×${it.quantity}</span>`:''}<div class="tk"></div>
  <figcaption><b>${it.product_name}</b>${rest.length?`<span class="more">${rest.map(r=>`<span><img src="${r.headerImg}" alt="">${r.quantity>1?`<i>${r.quantity}</i>`:''}</span>`).join('')}</span>`:''}</figcaption>`;
 /* actions: the next step filled, the rest outlined */
 const b=[],tn=o.tracking_number;
 if(LT.can.pay(s)&&['paypal','alipay'].includes(o.payment_method))b.push(`<button class="btn btn-primary" type="button" id="aPay">${LT.ic('card')}Pay Now</button>`);
 if(LT.can.confirm(s))b.push(`<button class="btn btn-primary" type="button" id="aRc">${LT.ic('check')}Confirm Receipt</button>`);
 if(LT.can.complete(s))b.push(`<button class="btn btn-primary" type="button" id="aDone">${LT.ic('check')}Complete Order</button>`);
 if(tn&&!['delivered','completed','cancelled','refunded'].includes(s))b.push(`<a class="btn btn-ghost" href="https://www.17track.net/en?nums=${tn}" target="_blank" rel="noopener">${LT.ic('truck')}Track Package</a>`);
 if(LT.can.cancel(s))b.push(`<button class="btn btn-ghost" type="button" id="aCx">${LT.ic('x')}Cancel Order</button>`);
 if(LT.can.afterSale(s))b.push(`<a class="btn btn-ghost" href="after-sale-apply.html?id=${o.order_id}">${LT.ic('shield')}Apply After-Sale</a>`);
 $('act').innerHTML=b.join('');$('act').hidden=!b.length;
}
const eta0=t=>{const d=new Date(t);d.setDate(d.getDate()+10);return d};

function render(){
 const o=order,s=o.order_status,cur=o.currency||'USD';
 hero();
 $('oi').innerHTML=o.orderItems.map(it=>`<li><span class="im"><img src="${it.headerImg}" alt=""></span>
  <div><h3>${it.product_name}</h3>${it.parsed_attrs&&it.parsed_attrs.length?`<p class="at">${it.parsed_attrs.map(a=>`<span>${a.attr_name}<b>${a.value}</b></span>`).join('')}</p>`:''}
  <p class="mt">Quantity: ${it.quantity} &nbsp;·&nbsp; Unit Price: ${LT.money(it.price)}</p></div>
  <p class="p">${LT.money(it.total_price,cur)}</p></li>`).join('');
 /* delivery: the route, the tracking number large, the facts in rows */
 const tn=o.tracking_number,noDl=['pending_payment','cancelled'].includes(s);
 $('sDl').hidden=noDl;
 $('dlv').innerHTML=`<span class="ax-ey">Tracking Number</span>${tn?`<span class="ax-num">${tn}</span>`:'<span class="ax-num mu">Not yet shipped</span>'}
  <dl class="ax-rows"><div><dt>Shipping Method</dt><dd>${o.delivery_info.shipping_option}</dd></div>
  <div><dt>Shipment Date</dt><dd${o.ship_time?'':' class="mu"'}>${LT.date(o.ship_time)}</dd></div>
  <div><dt>Estimated Delivery</dt><dd${o.ship_time?'':' class="mu"'}>${eta(o.ship_time)}</dd></div></dl>`;
 $('addr').innerHTML=LT.address(o.address_info);
 const c=o.contact_info||{};
 $('ctc').innerHTML=`<div><dt>Contact Type</dt><dd>${c.type==='company'?'Company':'Individual'}</dd></div>
  <div><dt>Contact Name</dt><dd>${c.type==='company'?c.company_name:c.name}</dd></div>
  <div><dt>Phone Number</dt><dd>${(o.delivery_info&&o.delivery_info.phone)||o.address_info.phone}</dd></div>
  <div><dt>E-mail</dt><dd>${c.email||o.address_info.email}</dd></div>`;
 const n=o.order_notes||o.remark;$('sNote').hidden=!n;$('note').textContent=n||'';
 const rf=o.refunds||[];$('sRf').hidden=!rf.length;
 $('rf').innerHTML=rf.map(r=>`<tr><td>${rDate(r.refunded_at)}</td><td>${refundTitle(r)}</td><td class="r neg">- ${r.currency} ${Number(r.amount).toFixed(2)}</td>
  <td><span class="sw ${r.status==='completed'?'ref':'warn'}"><i></i>${r.status==='completed'?'Refunded':'Processing'}</span></td></tr>`).join('');
 /* summary: a receipt, the total as its largest line; the exchange rate only when it is not dollars */
 const refunded=rf.filter(r=>r.status==='completed').reduce((t,r)=>t+Number(r.amount),0);
 const net=Math.max(0,Math.round((o.converted_total-refunded)*100)/100);
 $('sum').className='ax-sum'+(s==='cancelled'?' off':'');
 $('sum').innerHTML=`<dl class="ax-rows"><div><dt>Item Subtotal</dt><dd>${LT.money(o.total_amount)}</dd></div>
  ${o.discount_amount>0?`<div><dt>Discount Amount</dt><dd>- ${LT.money(o.discount_amount)}</dd></div>`:''}
  <div><dt>Shipping Cost</dt><dd>${LT.money(o.shipping_fee)}</dd></div>
  ${cur!=='USD'?`<div><dt>Exchange Rate</dt><dd>1 USD = ${(o.exchange_rate||1).toFixed(4)} ${cur}</dd></div>`:''}
  ${refunded>0?`<div class="rfd"><dt>Refunded</dt><dd>- ${cur} ${refunded.toFixed(2)}</dd></div>`:''}</dl>
  <div class="ax-tot"><span class="ax-ey">TOTAL COST</span>${big(o.converted_total,cur)}</div>
  ${refunded>0?`<p class="net">PAID<b>${cur} ${net.toFixed(2)}</b></p>`:''}`;
 /* section numbers follow what is shown */
 let k=0;document.querySelectorAll('.ax-sec').forEach(x=>{if(!x.hidden)x.querySelector('.n').textContent=String(++k).padStart(2,'0')});
 if(!noDl)requestAnimationFrame(()=>LT.route($('route'),o.address_info,{done:['delivered','completed'].includes(s)}));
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
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(order&&!$('sDl').hidden)LT.route($('route'),order.address_info,{done:['delivered','completed'].includes(order.order_status)})},150)});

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
