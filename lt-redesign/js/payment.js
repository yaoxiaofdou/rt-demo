/* Payment result — every heading, message, label, button and notice is verbatim from the live
   /order/payment-result page, including which status shows which block. The order is sample data. */
(function(){
const $=id=>document.getElementById(id);
const order={order_id:'ORD20261221104238000127',currency:'USD',converted_total:993};
const amt=()=>order.currency+' '+order.converted_total.toFixed(2);

const ic={
 ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 warn:'<path d="M12 6.5v7M12 17.5v.01"/>',
 bad:'<path d="M7 7l10 10M17 7 7 17"/>',
 refund:'<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4M4.5 4.5v3.8h3.8"/>',
 info:'<path d="M12 10.5V17M12 6.8v.01"/>'
};
const svg=(d,w=2.2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const bi={
 doc:'<path d="M14 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8L14 3.5Z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h6"/>',
 card:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
 list:'<path d="M9 7h11M9 12h11M9 17h11M4.5 7v.01M4.5 12v.01M4.5 17v.01"/>'
};
const btn=(cls,icon,label,id,href)=>href
 ?`<a class="btn ${cls}" href="${href}"${id?` id="${id}"`:''}>${svg(bi[icon],1.7)}${label}</a>`
 :`<button class="btn ${cls}" type="button"${id?` id="${id}"`:''}>${svg(bi[icon],1.7)}${label}</button>`;

const paidMsg={
 paid:'Your order has been paid and is being processed.',
 pending_shipment:'Your order is being prepared for shipment.',
 shipped:'Your order has been shipped.',
 in_transit:'Your order is on its way to you.',
 customs_clearance:'Your order is going through customs clearance.',
 delivered:'Your order has been delivered.',
 completed:'Your order has been completed.'
};
const toOrders=btn('btn-w full','list','BACK TO ORDERS','','orders.html');

function view(s){
 if(s==='checking')return{mk:'wait',h:'Checking Payment Status',p:'Please wait while we verify your payment...',card:'load'};
 if(paidMsg[s])return{mk:'ok',ic:'ok',h:'Payment Successful!',p:paidMsg[s],lab:'Amount Paid',
  act:btn('btn-primary full','doc','VIEW ORDER DETAILS','','order-detail.html?id='+order.order_id)};
 if(s==='pending_payment')return{mk:'warn',ic:'warn',h:'Payment Cancelled',p:'You cancelled the payment. Your order is still pending and you can try again.',lab:'Amount',
  act:btn('btn-primary full','card','PAY NOW','payNow')+'<div class="pays"><span>PayPal</span><span>VISA</span><span>MC</span><span>AMEX</span><span>DISCOVER</span></div><button class="tx" type="button" id="cxBtn">CANCEL ORDER</button>'};
 if(['cancelled','expired','failed'].includes(s))return{mk:'bad',ic:'bad',h:'Order Unavailable',p:s==='cancelled'?'This order has been cancelled.':'This order has expired.',lab:'Amount',void:1,act:toOrders};
 if(s==='refunding'||s==='refunded')return{mk:'info',ic:'refund',h:s==='refunding'?'Refund in Progress':'Order Refunded',
  p:s==='refunding'?'Your refund request is being processed. Please allow 3-5 business days.':'Your order has been refunded successfully.',lab:'Amount',act:toOrders};
 const err=s==='error';
 return{mk:'info',ic:'info',solo:1,h:err?'Unable to Load Order':'Unable to Determine Status',
  p:err?'Failed to retrieve order information. Please ensure you are logged in.':'Please check your order details or contact support.'};
}

let cur='';
function render(s){
 cur=s;const v=view(s);
 const mk=$('mk');mk.className='mk '+v.mk;
 mk.innerHTML=v.mk==='wait'?'<span class="ring"></span>':svg(ic[v.ic]);
 if(v.mk!=='wait'){void mk.offsetWidth;mk.classList.add('in')}
 $('rsH').textContent=v.h;$('rsP').textContent=v.p;
 $('prW').classList.toggle('solo',!!v.solo);
 $('rsA').innerHTML=v.solo?btn('btn-primary','list','BACK TO ORDERS','','orders.html'):'';
 const sum=$('prSum');sum.classList.remove('in','void');
 if(v.card==='load'){
  $('lAmt').textContent='Amount Paid';
  $('vNo').innerHTML='<span class="sk" style="width:190px"></span>';
  $('vAmt').innerHTML='<span class="sk" style="width:150px"></span>';
  $('sumA').innerHTML='<button class="btn btn-primary full" type="button" disabled>'+svg(bi.doc,1.7)+'VIEW ORDER DETAILS</button>';
 }else if(!v.solo){
  $('lAmt').textContent=v.lab;$('vNo').textContent='#'+order.order_id;$('vAmt').textContent=amt();
  $('sumA').innerHTML=v.act;sum.classList.toggle('void',!!v.void);
  void sum.offsetWidth;sum.classList.add('in');
 }
 document.querySelectorAll('.rv a').forEach(a=>a.classList.toggle('on',a.dataset.s===s));
}

/* actions */
document.addEventListener('click',e=>{
 const pay=e.target.closest('#payNow');
 if(pay&&!pay.disabled){
  pay.disabled=true;pay.innerHTML='<span class="spn"></span>Processing...';
  setTimeout(()=>render('paid'),1400); // the live page leaves for PayPal here; the prototype comes straight back paid
  return;
 }
 if(e.target.closest('#cxBtn')){openCx();return}
 const a=e.target.closest('.rv a');
 if(a){e.preventDefault();history.replaceState(null,'','?s='+a.dataset.s);go(a.dataset.s)}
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
let tk;
function go(s){clearTimeout(tk);if(s==='checking'){render('checking');return}render('checking');tk=setTimeout(()=>render(s),900)}

const q=new URLSearchParams(location.search);
if(q.has('norv'))$('rv').hidden=true;
const s0=q.get('s');
if(s0==='checking')render('checking');
else if(s0&&states.includes(s0)&&q.has('now'))render(s0);
else go(states.includes(s0)?s0:'paid');
})();
