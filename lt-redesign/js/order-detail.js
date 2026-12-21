/* Order Details v4 — copy, blocks, summary lines, actions and their rules verbatim from pages/order/detail.vue:
   ORDER DETAILS · Order # • date · status; Items Ordered; Delivery Information (Shipping Method, Tracking Number /
   "Not yet shipped", Shipment Date / N/A, Estimated Delivery = ship_time + 10 days / "Calculating...", Track Package → 17track);
   Contact Information; Order Notes; Refund History; Shipping Address; ORDER SUMMARY (Item Subtotal, Discount Amount when > 0,
   Shipping Cost, Exchange Rate, TOTAL COST, Refunded / PAID when refunded); Pay Now · Cancel Order · Confirm Receipt ·
   Complete Order · Apply After-Sale · Back to Orders. Manual (installment) orders are not drawn here yet.
   Layout: the wheel bought fills the first screen and the line around its rim is the order's progress (arc);
   then one 12-column grid — items with their build sheet, the dark receipt, the route across the page, the people. */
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
/* large cut-out of the first wheel. Live: the headerImg original (2690px and up) — here a normalised copy, rim radius 46% of the side */
const large=src=>src.replace('products/','products/lg/');
const RIM=.46;

/* how far along the four stops (0 Paid … 3 Delivered) the order is; half-way = on its way to the next stop */
const AT={pending_payment:-1,paid:0,pending_shipment:.5,shipped:1,in_transit:2,customs_clearance:2,delivered:3,completed:3};
function arc(){
 const s=order.order_status,box=$('st'),W=box.clientWidth,H=box.clientHeight,m=W<700,at=AT[s];
 const g=m?18:26,hd=$('hd'),top=hd.offsetTop+hd.offsetHeight+(at===undefined?40:m?92:72)+($('stS').hidden&&!m?24:0);
 const R=m?W*.88:Math.min(W*.4,680),cx=W/2,cy=top+R,side=R/RIM;
 const w=$('whl');w.style.cssText=`width:${side}px;height:${side}px;left:${cx-side/2}px;top:${cy-side/2}px`;
 const A=$('arc'),L=$('ms');A.innerHTML='';L.hidden=at===undefined;if(at===undefined)return;
 A.setAttribute('viewBox',`0 0 ${W} ${H}`);
 /* the outer stops sit as far round the rim as the screen shows them with their labels */
 const far=m?22:Math.min(54,Math.acos(1-Math.max(60,H-top-56)/(R+g))*180/Math.PI,Math.asin(Math.min(1,(cx-148)/(R+g)))*180/Math.PI),ang=[-far,-far/3,far/3,far],deg=t=>{const i=Math.min(Math.floor(t),2);return ang[i]+(ang[i+1]-ang[i])*(t-i)};
 const pt=(d,r)=>{const a=d*Math.PI/180;return [(cx+r*Math.sin(a)).toFixed(1),(cy-r*Math.cos(a)).toFixed(1)]};
 const Q=R+g,seg=(a,b)=>`M${pt(a,Q)} A${Q},${Q} 0 0 1 ${pt(b,Q)}`,c=(d,r,k)=>{const [x,y]=pt(d,Q);return `<circle class="${k}" cx="${x}" cy="${y}" r="${r}"/>`};
 A.innerHTML=`<path class="t" d="${seg(ang[0],ang[3])}"/>${at>0?`<path class="p" pathLength="1" d="${seg(ang[0],deg(at))}"/>`:''}`
  +ang.map((d,i)=>c(d,m?4:5,'s'+(i<=at?' on':''))).join('')
  +(at>=0&&s!=='completed'?c(deg(at),m?13:18,'h')+c(deg(at),m?6:8,'b'):'');
 [...L.children].forEach((li,i)=>{
  const [x,y]=pt(ang[i],Q+(m?16:20)),lf=i<2,inn=i===1||i===2;
  li.style.cssText=`left:${+x+(m?(inn?0:lf?-10:10):inn?(lf?-8:10):0)}px;top:${y}px;transform:translate(${m?'-50%,-100%':(lf?'-100%':'0')+','+(inn?'calc(-100% + 12px)':'-50%')});text-align:${m?'center':lf?'right':'left'}`;
 });
}
/* the delivery map: the wheels waiting at Xiamen, on the way, at the door */
const ON={paid:0,pending_shipment:0,shipped:.14,in_transit:.56,customs_clearance:.84,delivered:1,completed:1};
function drawRoute(){
 const s=order.order_status,el=$('hRoute');
 if(ON[s]===undefined){el.hidden=true;return}
 LT.route(el,order.address_info,{at:ON[s],img:order.orderItems[0].headerImg,done:ON[s]===1,air:60});
}
function status(){
 const o=order,s=o.order_status,at=AT[s];
 $('meta').innerHTML=`<b>Order #${o.order_id}</b><span>${LT.date(o.create_time)}</span>`;
 $('stT').innerHTML=head(LT.STATUS[s]);
 $('stS').textContent=LT.MSG[s]||'';$('stS').hidden=!LT.MSG[s];
 $('whl').src=large(o.orderItems[0].headerImg);$('whl').alt=o.orderItems[0].product_name;
 $('st').classList.toggle('void',s==='cancelled');
 /* the four stops with their dates; Delivered carries the estimate until it lands */
 const steps=[['Paid',sd(o.pay_time)],['Shipped',sd(o.ship_time)],[s==='customs_clearance'?'Customs Clearance':'In Transit',''],
  ['Delivered',o.deliver_time?sd(o.deliver_time):o.ship_time?`Estimated Delivery<br>${sd(eta0(o.ship_time))}`:'']];
 $('ms').innerHTML=at===undefined?'':steps.map(([l,t],i)=>`<li class="${i<=at?'on':''}${i===at&&s!=='completed'?' now':''}"${i===at?' aria-current="step"':''}><b>${l}</b>${t}</li>`).join('');
 const b=[],tn=o.tracking_number;
 if(tn&&!['delivered','completed','cancelled','refunded'].includes(s))b.push(`<a class="btn btn-ghost" href="https://www.17track.net/en?nums=${tn}" target="_blank" rel="noopener">Track Package</a>`);
 if(LT.can.pay(s)&&['paypal','alipay'].includes(o.payment_method))b.push(`<button class="btn btn-primary" type="button" id="aPay">Pay Now</button>`);
 if(LT.can.confirm(s))b.push(`<button class="btn btn-primary" type="button" id="aRc">Confirm Receipt</button>`);
 if(LT.can.complete(s))b.push(`<button class="btn btn-primary" type="button" id="aDone">Complete Order</button>`);
 if(LT.can.afterSale(s))b.push(`<a class="${b.length?'tx':'btn btn-ghost'}" href="after-sale-apply.html?id=${o.order_id}">Apply After-Sale</a>`);
 if(LT.can.cancel(s))b.push(`<button class="tx" type="button" id="aCx">Cancel Order</button>`);
 $('act').innerHTML=b.join('');$('act').hidden=!b.length;
 arc();
}

function render(){
 const o=order,s=o.order_status,cur=o.currency||'USD';
 status();
 $('oi').innerHTML=o.orderItems.map(it=>{const n=(it.parsed_attrs||[]).length;return `<li><span class="im"><img src="${it.headerImg}" alt=""></span>
  <div class="tx-c"><h3>${it.product_name}</h3>${n?`<dl class="od-f${n%3===0?'':' c2'}">${it.parsed_attrs.map(a=>row(a.attr_name,a.value)).join('')}</dl>`:''}
  <p class="qp"><span><span>Quantity: ${it.quantity}</span><span>Unit Price: ${LT.money(it.price)}</span></span><b>${LT.money(it.total_price,cur)}</b></p></div></li>`}).join('');
 /* delivery: the route across the page, its facts under it; before payment and after a cancel only the people */
 const tn=o.tracking_number,noDl=['pending_payment','cancelled'].includes(s);
 $('dlB').hidden=noDl;$('sDl').classList.toggle('solo',noDl);if(!noDl)drawRoute();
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
 $('rf').innerHTML=rf.map(r=>`<tr><td>${rDate(r.refunded_at)}</td><td>${refundTitle(r)}</td><td class="neg">- ${r.currency} ${Number(r.amount).toFixed(2)}</td>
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
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(order){arc();if(!$('dlB').hidden)drawRoute()}},150)});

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
