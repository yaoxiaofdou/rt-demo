/* Payment result — headings, messages, buttons and notices are verbatim from the live
   /order/payment-result page, with the same status → block mapping. The order blocks (Items Ordered,
   Delivery Information, Shipping Address, the summary lines) use the labels of the live /order/detail
   page, filled from the /website/order/detail response the payment result page already loads
   (order + orderItems). Place names on the route are data: Xiamen (our address) and the customer's city.
   The order itself is sample data. */
(function(){
const $=id=>document.getElementById(id);
const order=window.LT_ORDERS[0],items=order.orderItems,a=order.address_info;
const usd=n=>LT.money(n);
const ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
const btn=(cls,icon,label,id,href)=>href
 ?`<a class="btn ${cls}" href="${href}"${id?` id="${id}"`:''}>${icon?ic(icon):''}${label}</a>`
 :`<button class="btn ${cls}" type="button"${id?` id="${id}"`:''}>${icon?ic(icon):''}${label}</button>`;
const shop='<a class="link" href="products.html">Continue Shopping</a>';

const paidMsg={
 paid:'Your order has been paid and is being processed.',
 pending_shipment:'Your order is being prepared for shipment.',
 shipped:'Your order has been shipped.',
 in_transit:'Your order is on its way to you.',
 customs_clearance:'Your order is going through customs clearance.',
 delivered:'Your order has been delivered.',
 completed:'Your order has been completed.'
};
const toOrders=btn('btn-primary','list','BACK TO ORDERS','','orders.html')+shop;

function view(s){
 if(s==='checking')return{bd:'wait',h:'Checking Payment Status',p:'Please wait while we verify your payment...',wait:1};
 if(paidMsg[s])return{bd:'ok',icon:'check',h:'Payment Successful!',p:paidMsg[s],lab:'Amount Paid',body:1,
  act:btn('btn-primary','doc','VIEW ORDER DETAILS','','order-detail.html?id='+order.order_id+'&s=paid')+shop};
 if(s==='pending_payment')return{bd:'warn',icon:'alert',h:'Payment Cancelled',p:'You cancelled the payment. Your order is still pending and you can try again.',lab:'Amount',body:1,
  act:btn('btn-primary','card','PAY NOW','payNow')+'<button class="tx" type="button" id="cxBtn">CANCEL ORDER</button>'+shop};
 if(['cancelled','expired','failed'].includes(s))return{bd:'bad',icon:'x',h:'Order Unavailable',p:s==='cancelled'?'This order has been cancelled.':'This order has expired.',lab:'Amount',void:1,body:1,act:toOrders};
 if(s==='refunding'||s==='refunded')return{bd:'info',icon:'refund',h:s==='refunding'?'Refund in Progress':'Order Refunded',
  p:s==='refunding'?'Your refund request is being processed. Please allow 3\u20115 business days.':'Your order has been refunded successfully.',lab:'Amount',body:1,act:toOrders};
 const err=s==='error';
 return{bd:'info',icon:'info',solo:1,h:err?'Unable to Load Order':'Unable to Determine Status',
  p:err?'Failed to retrieve order information. Please ensure you are logged in.':'Please check your order details or contact support.',act:toOrders};
}

/* static blocks */
$('oi').innerHTML=LT.items(items,order.currency);
$('addr').innerHTML=LT.address(a);
$('vSub').textContent=usd(order.total_amount);$('vDis').textContent='- '+usd(order.discount_amount);$('vShip').textContent=usd(order.shipping_fee);
const total=LT.money(order.converted_total,order.currency);
const route=()=>LT.route($('route'),a);
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{seat();if(!$('prW').classList.contains('off'))route()},150)});

const seat=()=>{const e=document.querySelector('.stage .hero-im');if(e)LT.stand(e,[(items.find(i=>i.headerImg)||{}).headerImg],{air:0,span:1})};
function stage(v){
 const st=$('stage');st.className='stage';
 if(v.wait){st.classList.add('wait');st.innerHTML='';return}
 const [m,...rest]=items;
 st.innerHTML=`<div class="hero-im wl" role="img" aria-label="${m.product_name}"></div><div class="tk"></div>
  <figcaption><b>${m.product_name}</b>${rest.length?`<span class="more">${rest.map(r=>`<span><img src="${r.headerImg}" alt=""><i>${r.quantity}</i></span>`).join('')}</span>`:''}</figcaption>`;
 /* only a wheel rolls in; any other product is shown as its photo */
 seat();if(!v.void)st.classList.add('in');
}

function render(s){
 const v=view(s),hero=document.querySelector('.pr-hero');
 const bd=$('bd');bd.className='bd '+v.bd;bd.innerHTML=v.bd==='wait'?'<span class="ring"></span>':ic(v.icon);
 if(v.bd!=='wait'){void bd.offsetWidth;bd.classList.add('in')}
 const w=v.h.split(' '),l=w.pop();$('rsH').innerHTML=(w.length?w.join(' ')+' ':'')+'<em>'+l+'</em>';
 $('rsP').textContent=v.p;
 hero.classList.toggle('solo',!!v.solo);hero.classList.toggle('void',!!v.void);
 $('kv').classList.toggle('off',!!v.solo);
 if(v.wait){$('vNo').innerHTML='<span class="sk" style="width:230px"></span>';$('vAmt').innerHTML='<span class="sk" style="width:160px;height:28px"></span>';$('lAmt').textContent='Amount Paid'}
 else{$('vNo').textContent='#'+order.order_id;$('lAmt').textContent=v.lab||'Amount';$('vAmt').textContent=total}
 $('act').innerHTML=v.act||'';
 stage(v);
 const W2=$('prW');W2.classList.toggle('off',!v.body);W2.classList.remove('go');
 if(v.body){
  const shipped=['shipped','in_transit','customs_clearance','delivered','completed'].includes(s);
  $('dlv').innerHTML=`<div><dt>Shipping Method</dt><dd>${order.delivery_info.shipping_option}</dd></div>
   <div><dt>Tracking Number</dt>${shipped?'<dd>EE123456785CN</dd>':'<dd class="mu">Not yet shipped</dd>'}</div>`;
  $('lTot').textContent=v.lab;$('vTot').textContent=total;$('prSum').classList.toggle('void',!!v.void);
  void W2.offsetWidth;W2.classList.add('go');requestAnimationFrame(route);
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
const toast=LT.toast;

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
