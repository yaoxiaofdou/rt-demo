/* Payment result — headings, messages, buttons and notices are verbatim from the live
   /order/payment-result page, with the same status → block mapping. The order blocks (Items Ordered,
   Delivery Information, Shipping Address, the summary lines and the progress labels) use the labels of
   the live /order/detail page, filled from the same /website/order/detail response the payment result
   page already loads (order + orderItems). The order is sample data. */
(function(){
const $=id=>document.getElementById(id);
const usd=n=>'USD '+n.toFixed(2);
const order={
 order_id:'ORD20261221104238000127',currency:'USD',converted_total:993,
 subtotal:907,discount:0,shipping:86,shipping_option:'EMS',tracking_number:'',
 address_info:{name:'Lukas Weber',phone:'+49 30 1234567',email:'lukas@example.com',detail:'Friedrichstraße 68',city:'Berlin',state:'Berlin',zip_code:'10117',country:'Germany'}
};
const items=[
 {name:'LTC WR25-50 Disc 700C Aero Carbon Wheelset, 50mm Depth',img:'products/wr25-50.webp',qty:1,price:409,
  attrs:[['Version','Flyweight'],['Weave','3K'],['Finish','matte'],['Hole count','20H'],['Road Hub Front','DT SWISS 240'],['Rim Warranty service','Lifetime (+$80.00)']]},
 {name:'LTC R23-28 Disc 700C Climbing Carbon Rim, 28mm Ultralight',img:'products/r23-28.webp',qty:2,price:249,
  attrs:[['Version','Flyweight'],['Weave','UD'],['Finish','glossy'],['Hole count','20H']]}
];

const ic=(n,c='ic')=>`<svg class="${c}"><use href="#i-${n}"/></svg>`;
const btn=(cls,icon,label,id,href)=>href
 ?`<a class="btn ${cls}" href="${href}"${id?` id="${id}"`:''}>${ic(icon)}${label}</a>`
 :`<button class="btn ${cls}" type="button"${id?` id="${id}"`:''}>${ic(icon)}${label}</button>`;

const paidMsg={
 paid:'Your order has been paid and is being processed.',
 pending_shipment:'Your order is being prepared for shipment.',
 shipped:'Your order has been shipped.',
 in_transit:'Your order is on its way to you.',
 customs_clearance:'Your order is going through customs clearance.',
 delivered:'Your order has been delivered.',
 completed:'Your order has been completed.'
};
/* the order-detail status labels, in order, with their icons */
const track=[['paid','Paid','cardok'],['pending_shipment','Pending Shipment','box'],['shipped','Shipped','truck'],['in_transit','In Transit','plane'],
 ['customs_clearance','Customs Clearance','customs'],['delivered','Delivered','home'],['completed','Completed','rimok']];
const toOrders=btn('btn-w full','list','BACK TO ORDERS','','orders.html');

function view(s){
 if(s==='checking')return{wh:'wait',h:'Checking Payment Status',p:'Please wait while we verify your payment...',body:0};
 if(paidMsg[s])return{wh:'ok',icon:'check',h:'Payment Successful!',p:paidMsg[s],lab:'Amount Paid',trk:1,body:1,
  act:btn('btn-primary full','doc','VIEW ORDER DETAILS','','order-detail.html?id='+order.order_id)};
 if(s==='pending_payment')return{wh:'warn',icon:'alert',h:'Payment Cancelled',p:'You cancelled the payment. Your order is still pending and you can try again.',lab:'Amount',body:1,
  act:btn('btn-primary full','card','PAY NOW','payNow')+'<button class="tx" type="button" id="cxBtn">CANCEL ORDER</button>'};
 if(['cancelled','expired','failed'].includes(s))return{wh:'bad',icon:'x',h:'Order Unavailable',p:s==='cancelled'?'This order has been cancelled.':'This order has expired.',lab:'Amount',void:1,body:1,act:toOrders};
 if(s==='refunding'||s==='refunded')return{wh:s==='refunded'?'info full':'info',icon:'refund',h:s==='refunding'?'Refund in Progress':'Order Refunded',
  p:s==='refunding'?'Your refund request is being processed. Please allow 3\u20115 business days.':'Your order has been refunded successfully.',lab:'Amount',body:1,act:toOrders};
 const err=s==='error';
 return{wh:'info',icon:'info',h:err?'Unable to Load Order':'Unable to Determine Status',body:0,
  p:err?'Failed to retrieve order information. Please ensure you are logged in.':'Please check your order details or contact support.',
  solo:btn('btn-primary','list','BACK TO ORDERS','','orders.html')};
}

/* static blocks */
$('oi').innerHTML=items.map(it=>`<li><span class="im"><img src="assets/${it.img}" alt=""></span>
 <div><h3>${it.name}</h3><p class="at">${it.attrs.map(([k,v])=>`<span>${k}: <b>${v}</b></span>`).join('')}</p>
 <p class="mt"><span>Quantity: ${it.qty}</span><span>Unit Price: ${usd(it.price)}</span></p></div>
 <p class="p">${usd(it.price*it.qty)}</p></li>`).join('');
const a=order.address_info;
$('addr').innerHTML=`<b>${a.name}</b><p class="ln"><span>${ic('phone')}${a.phone}</span><span>${ic('mail')}${a.email}</span></p>
 <p>${a.detail}</p><p>${a.city}, ${a.state} ${a.zip_code}</p><p>${a.country}</p>`;
$('vNo').textContent='#'+order.order_id;
$('vSub').textContent=usd(order.subtotal);$('vDis').textContent='- '+usd(order.discount);$('vShip').textContent=usd(order.shipping);
LT.wheel($('wm'),{state:'idle',cls:'wm'});

function render(s){
 const v=view(s);
 LT.wheel($('wh'),{state:v.wh,icon:v.icon});
 const w=v.h.split(' '),l=w.pop();$('rsH').innerHTML=(w.length?w.join(' ')+' ':'')+'<em>'+l+'</em>';
 $('rsP').textContent=v.p;
 $('rsA').innerHTML=v.solo||'';
 /* progress track: lit up to the current status, no times */
 const tk=$('trk');tk.hidden=!v.trk;tk.classList.remove('go');
 if(v.trk){const k=track.findIndex(t=>t[0]===s);
  tk.innerHTML=track.map(([,lb,icn],i)=>`<li class="${i<k?'done':i===k?'now':''}" style="--i:${i}"${i===k?' aria-current="step"':''}><span class="tn">${ic(icn)}</span>${lb}</li>`).join('');
  void tk.offsetWidth;tk.classList.add('go');
  const nw=tk.querySelector('.now');if(nw&&tk.scrollWidth>tk.clientWidth)tk.scrollLeft=Math.max(0,nw.offsetLeft-tk.clientWidth/2+nw.offsetWidth/2)}
 const W=$('prW');W.classList.toggle('off',!v.body);W.classList.remove('go');
 if(v.body){
  const shipped=['shipped','in_transit','customs_clearance','delivered','completed'].includes(s);
  $('dlv').innerHTML=`<div><dt>Shipping Method</dt><dd>${order.shipping_option}</dd></div>
   <div><dt>Tracking Number</dt>${shipped?'<dd>EE123456785CN</dd>':'<dd class="mu">Not yet shipped</dd>'}</div>`;
  $('lAmt').textContent=v.lab;$('vAmt').textContent=order.currency+' '+order.converted_total.toFixed(2);
  $('sumA').innerHTML=v.act;$('prSum').classList.toggle('void',!!v.void);
  void W.offsetWidth;W.classList.add('go');
 }
 document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===s));
}

/* actions */
document.addEventListener('click',e=>{
 const pay=e.target.closest('#payNow');
 if(pay&&!pay.disabled){
  pay.disabled=true;pay.innerHTML='<span class="spn"></span>Processing...';
  setTimeout(()=>go('paid'),1200); // live: leaves for PayPal here; the prototype comes straight back paid
  return;
 }
 if(e.target.closest('#cxBtn')){openCx();return}
 const r=e.target.closest('.rv a');
 if(r){e.preventDefault();history.replaceState(null,'','?s='+r.dataset.s);go(r.dataset.s)}
});
function openCx(){$('cxMdl').hidden=false;$('cxNo').focus()}
function closeCx(){if($('cxYes').disabled)return;$('cxMdl').hidden=true}
$('cxNo').addEventListener('click',closeCx);
$('cxMdl').addEventListener('click',e=>{if(e.target.id==='cxMdl')closeCx()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('cxMdl').hidden)closeCx()});
$('cxYes').addEventListener('click',()=>{
 const y=$('cxYes'),n=$('cxNo');y.disabled=n.disabled=true;y.dataset.t=y.textContent;y.innerHTML='<span class="spn"></span>';
 setTimeout(()=>{y.disabled=n.disabled=false;y.textContent=y.dataset.t;$('cxMdl').hidden=true;toast('Order cancelled successfully');render('cancelled')},900);
});
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),3000)}

/* review-only switcher */
const states=['checking','paid','pending_shipment','shipped','in_transit','customs_clearance','delivered','completed','pending_payment','cancelled','expired','failed','refunding','refunded','error','unknown'];
$('rv').innerHTML='<b>评审用 · 切换状态（不属于页面）</b>'+states.map(s=>`<a href="?s=${s}" data-s="${s}">${s}</a>`).join('');
let tm;
function go(s){clearTimeout(tm);render('checking');if(s!=='checking')tm=setTimeout(()=>render(s),1300)}

const q=new URLSearchParams(location.search);
if(q.has('norv'))$('rv').hidden=true;
const s0=q.get('s');
if(s0&&states.includes(s0)&&q.has('now'))render(s0);
else go(states.includes(s0)?s0:'paid');
})();
