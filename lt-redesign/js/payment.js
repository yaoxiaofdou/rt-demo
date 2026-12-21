/* Payment result — headings, messages, buttons and notices are verbatim from the live
   /order/payment-result page, with the same status → block mapping. The order blocks (Items Ordered,
   Delivery Information, Shipping Address, the summary lines) use the labels of the live /order/detail
   page, filled from the /website/order/detail response the payment result page already loads
   (order + orderItems). Place names on the route are data: Xiamen (our address) and the customer's city.
   The order itself is sample data. */
(function(){
const $=id=>document.getElementById(id);
const usd=n=>'USD '+n.toFixed(2);
const order={
 order_id:'ORD20261221104238000127',currency:'USD',converted_total:993,
 subtotal:907,discount:0,shipping:86,shipping_option:'EMS',
 address_info:{name:'Lukas Weber',phone:'+49 30 1234567',email:'lukas@example.com',detail:'Friedrichstraße 68',city:'Berlin',state:'Berlin',zip_code:'10117',country:'Germany'}
};
const items=[
 {name:'LTC WR25-50 Disc 700C Aero Carbon Wheelset, 50mm Depth',img:'products/wr25-50.webp',qty:1,price:409,
  attrs:[['Version','Flyweight'],['Weave','3K'],['Finish','matte'],['Hole count','20H'],['Road Hub Front','DT SWISS 240'],['Rim Warranty service','Lifetime (+$80.00)']]},
 {name:'LTC R23-28 Disc 700C Climbing Carbon Rim, 28mm Ultralight',img:'products/r23-28.webp',qty:2,price:249,
  attrs:[['Version','Flyweight'],['Weave','UD'],['Finish','glossy'],['Hole count','20H']]}
];
/* where the route lands: a static table on the frontend (country → capital), no map API */
const geo={Australia:[149.13,-35.28],Austria:[16.37,48.21],Belgium:[4.35,50.85],Canada:[-75.7,45.42],Denmark:[12.57,55.68],France:[2.35,48.86],
 Germany:[13.4,52.52],Ireland:[-6.26,53.35],Italy:[12.5,41.9],Japan:[139.69,35.69],Netherlands:[4.9,52.37],'New Zealand':[174.78,-41.29],Norway:[10.75,59.91],
 Poland:[21.01,52.23],Singapore:[103.82,1.35],Spain:[-3.7,40.42],Sweden:[18.07,59.33],Switzerland:[7.45,46.95],'United Kingdom':[-0.13,51.51],'United States':[-77.04,38.9]};
const XIAMEN=[118.09,24.48];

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
  act:btn('btn-primary','doc','VIEW ORDER DETAILS','','order-detail.html?id='+order.order_id)+shop};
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
$('oi').innerHTML=items.map(it=>`<li><span class="im"><img src="assets/${it.img}" alt=""></span>
 <div><h3>${it.name}</h3><p class="at">${it.attrs.map(([k,v])=>`<span>${k}: <b>${v}</b></span>`).join('')}</p>
 <p class="mt"><span>Quantity: ${it.qty}</span><span>Unit Price: ${usd(it.price)}</span></p></div>
 <p class="p">${usd(it.price*it.qty)}</p></li>`).join('');
const a=order.address_info;
$('addr').innerHTML=`<b>${a.name}</b><p class="ln"><span>${ic('phone')}${a.phone}</span><span>${ic('mail')}${a.email}</span></p>
 <p>${a.detail}</p><p>${a.city}, ${a.state} ${a.zip_code}</p><p>${a.country}</p>`;
$('vSub').textContent=usd(order.subtotal);$('vDis').textContent='- '+usd(order.discount);$('vShip').textContent=usd(order.shipping);
const total=order.currency+' '+order.converted_total.toFixed(2);

/* route map: same projection as assets/world-dots.svg */
const W=1200,N=78,S=-58,H=W*(N-S)/360;
const P=([lon,lat])=>[(lon+180)/360*W,(N-lat)/(N-S)*H];
function route(){
 const el=$('route'),to=geo[a.country];if(!to){el.hidden=true;return}
 const o=P(XIAMEN),d=P(to);
 const mx=(o[0]+d[0])/2,my=(o[1]+d[1])/2,dx=d[0]-o[0],dy=d[1]-o[1],len=Math.hypot(dx,dy);
 const cx=mx+dy*.28*Math.sign(dx||1)*-1,cy=my-Math.abs(dx)*.28-20;
 const cw=el.clientWidth||600,ch=el.clientHeight||320,asp=cw/ch;
 let vw=Math.max(Math.abs(dx)*1.7,300),vh=vw/asp;
 if(vh<Math.abs(dy)*1.8+120){vh=Math.abs(dy)*1.8+120;vw=vh*asp}
 const vx=mx-vw/2,vy=(Math.min(o[1],d[1],cy)+Math.max(o[1],d[1]))/2-vh/2;
 el.innerHTML=`<svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <image href="assets/world-dots.svg" x="0" y="0" width="${W}" height="${H.toFixed(1)}"/>
  <path class="arc-t" d="M${o} Q${cx},${cy} ${d}"/><path class="arc" id="arc" d="M${o} Q${cx},${cy} ${d}"/>
  <circle class="o" cx="${o[0]}" cy="${o[1]}" r="${vw/150}"/>
  <circle class="halo" cx="${d[0]}" cy="${d[1]}" r="${vw/90}"/><circle class="d" cx="${d[0]}" cy="${d[1]}" r="${vw/150}"/></svg>`;
 const arc=$('arc');arc.style.setProperty('--l',arc.getTotalLength().toFixed(1));
 const sc=Math.max(cw/vw,ch/vh),ox=(cw-vw*sc)/2,oy=(ch-vh*sc)/2;
 const px=([x,y])=>[(x-vx)*sc+ox,(y-vy)*sc+oy];
 const [ax,ay]=px(o),[bx,by]=px(d);
 el.insertAdjacentHTML('beforeend',`<span class="pin o2" style="left:${ax}px;top:${ay}px">Xiamen</span><span class="pin" style="left:${bx}px;top:${by}px">${a.city}</span>`);
 el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!$('prW').classList.contains('off'))route()},150)});

function stage(v){
 const st=$('stage');st.className='stage';
 if(v.wait){st.classList.add('wait');st.innerHTML='';return}
 const [m,...rest]=items;
 st.innerHTML=`<img class="hero-im" src="assets/${m.img}" alt="${m.name}"><div class="tk"></div>
  <figcaption><b>${m.name}</b>${rest.length?`<span class="more">${rest.map(r=>`<span><img src="assets/${r.img}" alt=""><i>${r.qty}</i></span>`).join('')}</span>`:''}</figcaption>`;
 if(!v.void){void st.offsetWidth;st.classList.add('in')}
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
  $('dlv').innerHTML=`<div><dt>Shipping Method</dt><dd>${order.shipping_option}</dd></div>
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
