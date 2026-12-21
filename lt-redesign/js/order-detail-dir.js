/* Review only: two first-screen directions for Order Details, ?v=a or ?v=b. Not part of the page.
   A — order status as a sentence: the production status line is the headline, the wheels float beside it.
   B — the spec sheet: the order set out like a wheel drawing's title block, hairline cells, the ruler on top.
   Both move the real #ms milestones and #act buttons in, so every action still works. */
(function(){
const v=new URLSearchParams(location.search).get('v');
if(!v)return;
const $=id=>document.getElementById(id);
const sd=t=>t?new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}):'';
const eta=t=>{const d=new Date(t);d.setDate(d.getDate()+10);return d};
const BK='<a class="dv-bk" href="orders.html"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5"/></svg>Back to Orders</a>';

document.addEventListener('od:render',()=>{
 const o=window.LT_CUR,s=o.order_status,tone=LT.tone(s),[it,...rest]=o.orderItems;
 document.querySelector('.u4-band').hidden=true;$('st').hidden=true;
 let h=$('dv');if(h)$('st').append($('ms'),$('act'));if(!h){h=document.createElement('section');h.id='dv';$('pg').prepend(h)}
 const more=rest.length?`<span class="dv-more">${rest.map(r=>`<img src="${r.headerImg}" alt="">`).join('')}<em>+${rest.reduce((t,r)=>t+r.quantity,0)}</em></span>`:'';

 if(v==='a'){
  h.className='dvA '+tone;
  h.innerHTML=`<div class="dvA-t">${BK}
   <p class="dvA-meta"><b>Order #${o.order_id}</b><span>${LT.date(o.create_time)}</span></p>
   <p class="dvA-s"><i class="dot ${tone}"></i>${LT.STATUS[s]}</p>
   <h1>${LT.MSG[s]||LT.STATUS[s]}</h1>
   <div id="dvMs"></div></div>
   <figure class="dvA-p"><img src="${it.headerImg}" alt=""><figcaption><b>${it.product_name}</b>${it.quantity>1?` ×${it.quantity}`:''}${more}</figcaption></figure>`;
  $('dvMs').replaceWith($('ms'),$('act'));
 }

 if(v==='b'){
  const noDl=['pending_payment','cancelled'].includes(s),tn=o.tracking_number;
  const cell=(k,val,mu)=>`<div class="c"><span class="k">${k}</span><span class="v${mu?' mu':''}">${val}</span></div>`;
  h.className='dvB '+tone;
  h.innerHTML=`<div class="dvB-hd">${BK}<h1>Order <em>Details</em></h1></div>
   <div class="dvB-sh"><div class="tk dvB-tk"></div>
    <figure class="dvB-im"><img src="${it.headerImg}" alt="">${more}<figcaption>${it.product_name}${it.quantity>1?` ×${it.quantity}`:''}</figcaption></figure>
    <div class="dvB-r">
     <div class="dvB-row r2"><div class="c st"><span class="k">Order Status</span><span class="v"><i class="dot ${tone}"></i>${LT.STATUS[s]}</span>${LT.MSG[s]?`<p>${LT.MSG[s]}</p>`:''}</div>
      ${cell('Order Number',`#${o.order_id}<small>${LT.date(o.create_time)}</small>`)}</div>
     ${noDl?'':`<div class="dvB-row r4">${cell('Shipping Method',o.delivery_info.shipping_option)}${cell('Tracking Number',tn||'Not yet shipped',!tn)}
      ${cell('Shipment Date',o.ship_time?sd(o.ship_time):'N/A',!o.ship_time)}${cell('Estimated Delivery',o.ship_time?sd(eta(o.ship_time)):'Calculating...',!o.ship_time)}</div>`}
     <div class="dvB-row" id="dvMs"></div>
     <div class="dvB-row dvB-a" id="dvAct"></div>
    </div></div>`;
  $('dvMs').append($('ms'));$('dvAct').append($('act'));
  if(!$('ms').innerHTML.trim()||$('ms').hidden)$('dvMs').remove();
 }
});
})();
