/* Order Details v4 — copy, blocks, summary lines, actions and their rules verbatim from pages/order/detail.vue:
   ORDER DETAILS · Order # • date · status; Items Ordered; Delivery Information (Shipping Method, Tracking Number /
   "Not yet shipped", Shipment Date / N/A, Estimated Delivery = ship_time + 10 days / "Calculating...", Track Package → 17track);
   Contact Information; Order Notes; Refund History; Shipping Address; ORDER SUMMARY (Item Subtotal, Discount Amount when > 0,
   Shipping Cost, Exchange Rate, TOTAL COST, Refunded / PAID when refunded); Pay Now · Cancel Order · Confirm Receipt ·
   Complete Order · Apply After-Sale · Back to Orders. Manual (installment) orders are not drawn here yet.
   Layout (account v4): first screen with one focal point — the production status sentence as the headline beside the
   wheels bought, on white, the ruler under them; then 8 + 3 columns — content and the dark summary card.
   Facts are label-over-value stacks on the grid, never label-left/value-right rows. */
(function(){
const $=id=>document.getElementById(id);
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
const eta0=t=>{const d=new Date(t);d.setDate(d.getDate()+10);return d};
const sd=t=>t?new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}):'';
const row=(k,v,mu)=>`<div><dt>${k}</dt><dd${mu?' class="mu"':''}>${v}</dd></div>`;
const sDate=t=>t?new Date(t).toLocaleDateString('en-US',{weekday:'short',year:'numeric',month:'short',day:'numeric'}):'';

/* first screen */
const head=t=>{const w=t.split(' '),l=w.pop();return (w.length?w.join(' ')+' ':'')+'<em>'+l+'</em>'};
/* where the wheels sit on the arc: waiting at Xiamen, on the way, at the door; not paid yet = the route ahead, nothing on it */
const AT={pending_payment:0,paid:0,pending_shipment:0,shipped:.14,in_transit:.56,customs_clearance:.84,delivered:1,completed:1};
function drawRoute(){
 const s=order.order_status,el=$('hRoute');if(!el)return;
 const p=$('pnl'),side=getComputedStyle(p).position==='absolute';
 LT.route(el,order.address_info,{at:AT[s],img:order.orderItems[0].headerImg,mark:s!=='pending_payment',done:AT[s]===1,
  left:side?(p.offsetLeft+p.offsetWidth)/el.clientWidth:0});
}
function status(){
 const o=order,s=o.order_status;
 $('meta').innerHTML=`<b>Order #${o.order_id}</b><span>${LT.date(o.create_time)}</span>`;
 $('stT').innerHTML=head(LT.STATUS[s]);
 $('stS').textContent=LT.MSG[s]||'';$('stS').hidden=!LT.MSG[s];
 /* the four stops, each with its icon; Delivered carries the estimate until it lands.
    reach = stops already passed (filled, ticked); the next stop is the one in progress (ringed). */
 const reach={paid:1,pending_shipment:1,shipped:2,in_transit:2,customs_clearance:2,delivered:4,completed:4}[s];
 const M=$('ms');M.hidden=reach===undefined;
 if(reach!==undefined){
  const steps=[['card','Paid',sd(o.pay_time)],['box','Shipped',sd(o.ship_time)],['truck',s==='customs_clearance'?'Customs Clearance':'In Transit',''],
   ['check','Delivered',o.deliver_time?sd(o.deliver_time):o.ship_time?`Estimated Delivery<br>${sd(eta0(o.ship_time))}`:'']];
  M.innerHTML=steps.map(([ic,l,t],k)=>`<li class="${k<reach?'done':k===reach?'now':''}"${k===reach?' aria-current="step"':''}>
   <span class="n">${LT.ic(k<reach?'check':ic)}</span><b>${l}</b>${t?`<small>${t}</small>`:''}</li>`).join('');
 }
 /* the canvas: the route with the wheels on it for every live order; the wheels on the stage when it stops */
 const [m,...rest]=o.orderItems,v=$('vis');
 if(AT[s]!==undefined){v.className='od-bg';v.innerHTML='<div class="route" id="hRoute"></div>';requestAnimationFrame(drawRoute)}
 else{
  v.className='od-bg stage'+(s==='cancelled'?'':' in');
  v.innerHTML=`<img class="hero-im" src="${m.headerImg}" alt="${m.product_name}"><div class="tk"></div>
   <figcaption><b>${m.product_name}</b>${rest.length?`<span class="more">${rest.map(r=>`<span><img src="${r.headerImg}" alt=""><i>${r.quantity}</i></span>`).join('')}</span>`:''}</figcaption>`;
 }
 $('st').classList.toggle('void',s==='cancelled');
 $('st').classList.toggle('short',reach===undefined); // no stops to show: the panel hugs its content
 const b=[],tn=o.tracking_number;
 if(LT.can.pay(s)&&['paypal','alipay'].includes(o.payment_method))b.push(`<button class="btn btn-primary" type="button" id="aPay">${LT.ic('card')}Pay Now</button>`);
 if(LT.can.confirm(s))b.push(`<button class="btn btn-primary" type="button" id="aRc">${LT.ic('check')}Confirm Receipt</button>`);
 if(LT.can.complete(s))b.push(`<button class="btn btn-primary" type="button" id="aDone">${LT.ic('check')}Complete Order</button>`);
 if(tn&&!['delivered','completed','cancelled','refunded'].includes(s))b.push(`<a class="btn btn-ghost" href="https://www.17track.net/en?nums=${tn}" target="_blank" rel="noopener">${LT.ic('truck')}Track Package</a>`);
 if(LT.can.afterSale(s))b.push(`<a class="${b.length?'link':'btn btn-ghost'}" href="after-sale-apply.html?id=${o.order_id}">${b.length?'':LT.ic('shield')}Apply After-Sale</a>`);
 if(LT.can.cancel(s))b.push(`<button class="tx" type="button" id="aCx">Cancel Order</button>`);
 $('act').innerHTML=b.join('');$('act').hidden=!b.length;
}

function render(){
 const o=order,s=o.order_status,cur=o.currency||'USD';
 status();
 $('oi').innerHTML=o.orderItems.map(it=>`<li><span class="im"><img src="${it.headerImg}" alt=""></span>
  <div><h3>${it.product_name}</h3>${it.parsed_attrs&&it.parsed_attrs.length?`<p class="at">${it.parsed_attrs.map(a=>`<span>${a.attr_name}: <b>${a.value}</b></span>`).join('')}</p>`:''}
  <p class="mt">Quantity: ${it.quantity} · Unit Price: ${LT.money(it.price)}</p></div>
  <p class="p">${LT.money(it.total_price,cur)}</p></li>`).join('');
 /* delivery: facts in rows; the route map beside them only while shipping */
 const tn=o.tracking_number,noDl=['pending_payment','cancelled'].includes(s);
 $('sDl').hidden=noDl;
 $('dlv').innerHTML=row('Shipping Method',o.delivery_info.shipping_option)
  +row('Tracking Number',tn||'Not yet shipped',!tn)
  +row('Shipment Date',o.ship_time?sDate(o.ship_time):'N/A',!o.ship_time)
  +row('Estimated Delivery',o.ship_time?sDate(eta0(o.ship_time)):'Calculating...',!o.ship_time);
 $('addr').innerHTML=LT.address(o.address_info);
 const c=o.contact_info||{};
 $('ctc').innerHTML=row('Contact Type',c.type==='company'?'Company':'Individual')+row('Contact Name',c.type==='company'?c.company_name:c.name)
  +row('Phone Number',(o.delivery_info&&o.delivery_info.phone)||o.address_info.phone)+row('E-mail',c.email||o.address_info.email);
 const n=o.order_notes||o.remark;$('sNote').hidden=!n;$('note').textContent=n||'';
 const rf=o.refunds||[];$('sRf').hidden=!rf.length;
 $('rf').innerHTML=rf.map(r=>`<tr><td>${rDate(r.refunded_at)}</td><td>${refundTitle(r)}</td><td class="r neg">- ${r.currency} ${Number(r.amount).toFixed(2)}</td>
  <td><span class="sw ${r.status==='completed'?'ref':'warn'}"><i></i>${r.status==='completed'?'Refunded':'Processing'}</span></td></tr>`).join('');
 /* summary: the confirmation page's dark card; the exchange rate only when it is not dollars */
 const refunded=rf.filter(r=>r.status==='completed').reduce((t,r)=>t+Number(r.amount),0);
 const net=Math.max(0,Math.round((o.converted_total-refunded)*100)/100);
 $('sum').classList.toggle('off',s==='cancelled');
 $('sum').innerHTML=`<h2>ORDER SUMMARY</h2><dl>${row('Item Subtotal',LT.money(o.total_amount))}
  ${o.discount_amount>0?row('Discount Amount','- '+LT.money(o.discount_amount)):''}
  ${row('Shipping Cost',LT.money(o.shipping_fee))}
  ${cur!=='USD'?row('Exchange Rate',`1 USD = ${(o.exchange_rate||1).toFixed(4)} ${cur}`):''}
  ${refunded>0?`<div class="rfd"><dt>Refunded</dt><dd>- ${cur} ${refunded.toFixed(2)}</dd></div>`:''}</dl>
  <div class="tot"><span>TOTAL COST</span><b>${LT.money(o.converted_total,cur)}</b></div>
  ${refunded>0?`<p class="net"><span>PAID</span><b>${cur} ${net.toFixed(2)}</b></p>`:''}`;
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
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(order&&AT[order.order_status]!==undefined)drawRoute()},150)});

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
