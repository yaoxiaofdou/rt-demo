/* After-Sale Details — copy, blocks and rules verbatim from pages/after-sale/detail/index.vue:
   Request # • Related Order, review + handle chips; After-Sale Information (Service Type, Refund Amount, Applied On,
   Reviewed On); Reason; Description; Evidence (tap to enlarge); Admin Remark; Review History; Return Logistics
   (Tracking Number, Logistics Company); Progress (Submitted, Review Pending/Approved/Rejected + "Waiting...",
   Processing Pending/In Progress/Completed/Closed + "Waiting for review..."); Cancel Request (review pending only),
   View Related Order, Back to Records; notices.
   Added on existing data: the related order's product photos (from /website/order/detail), complete/close times,
   and a return-logistics form on the live endpoint /website/after-sale/update-return-logistics, which accepts it
   only for Return & Refund requests that are approved and waiting for the refund (handle_status pending_refund). */
(function(){
const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
const sd=t=>t?new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}):'';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* review states */
const base={pending:0,approved_return:1,rejected:2,completed:3,return_shipped:1,cancelled:0};
function sample(s){
 const a=JSON.parse(JSON.stringify(LT_AFTER_SALES[base[s]]));
 if(s==='return_shipped'){a.return_tracking_number='EE987654321CN';a.return_logistics_company='EMS'}
 if(s==='cancelled')cancelled(a);
 return a;
}
function cancelled(a){a.review_status='rejected';a.handle_status='closed';a.close_time=new Date().toISOString()}
let a;

function progress(){
 const r=a.review_status,h=a.handle_status;
 /* production colours: review pending orange / approved green / rejected red; processing completed green,
    processing blue, else grey. Here: done = blue check, run = ring with a dot, bad = red cross, off = grey */
 const rev=r==='approved'?['done','Approved']:r==='rejected'?['bad','Rejected']:['run','Pending'];
 const hs=r!=='approved'?(h==='closed'?['off','Closed']:['','Pending'])
  :h==='completed'?['done','Completed']:h==='closed'?['off','Closed']:h==='pending'?['','Pending']:['run','In Progress'];
 const end=a.complete_time||a.close_time;
 const steps=[
  ['done','Submitted','',LT.date(a.create_time)],
  [rev[0],'Review',rev[1],a.review_time?LT.date(a.review_time):'Waiting...'],
  [hs[0],'Processing',hs[1],r==='pending'?'Waiting for review...':end&&(hs[0]==='done'||hs[0]==='off')?LT.date(end):'']
 ];
 const cur=steps.findIndex(x=>x[0]!=='done');
 $('ms').innerHTML=steps.map(([c,l,st,t],k)=>`<li class="${c}${cur===-1&&k===2?' now':''}">
  <span class="mk">${c==='done'?LT.ic('check'):c==='bad'?LT.ic('x'):''}</span><b>${l}${st?` <em class="s-${c||'idle'}">${st}</em>`:''}</b>${t?`<small>${t}</small>`:''}</li>`).join('');
}

function render(){
 $('mNo').textContent='Request #'+a.after_sale_id;$('mOr').textContent='Related Order: '+a.order_id;
 $('mSt').innerHTML=LT.rChip(a.review_status)+LT.hChip(a.handle_status);
 progress();
 $('info').innerHTML=`<div><dt>Service Type</dt><dd>${LT.SERVICE[a.service_type]}</dd></div>
  <div><dt>Refund Amount</dt><dd${a.refund_amount?' class="rf"':''}>${a.refund_amount?'USD '+a.refund_amount.toFixed(2):'-'}</dd></div>
  <div><dt>Applied On</dt><dd>${LT.date(a.create_time).replace(' at ','<br>')}</dd></div>
  <div><dt>Reviewed On</dt><dd>${a.review_time?LT.date(a.review_time).replace(' at ','<br>'):'-'}</dd></div>`;
 $('reason').textContent=a.reason||'-';
 $('descW').hidden=!a.description;$('desc').textContent=a.description||'';
 const ev=a.evidence_images||[];$('sEv').hidden=!ev.length;
 $('ev').innerHTML=ev.map((src,i)=>`<button type="button" data-img="${src}" aria-label="Evidence ${i+1}"><img src="${src}" alt="Evidence ${i+1}"></button>`).join('');
 $('sRm').hidden=!a.review_remark;$('rm').innerHTML=a.review_remark?`${LT.ic('note')}<span>${esc(a.review_remark)}</span>`:'';
 const lg=a.review_logs||[];$('sLog').hidden=!lg.length;
 $('lg').innerHTML=lg.map(l=>`<li class="l-${l.action}"><span class="mk"></span><div><p><span class="st ${({approve:'go',reject:'bad',complete:'ok',close:'off',start_processing:'go'})[l.action]}"><i></i>${LT.LOG[l.action]||l.action}</span><b>${esc(l.reviewer||'Admin')}</b></p>
  ${l.remark?`<p class="lg-r">${esc(l.remark)}</p>`:''}<small>${LT.date(l.action_time)}</small></div></li>`).join('');
 returnLogistics();
 /* the dark card: the type, the money, the wheels involved, the actions */
 $('ty').innerHTML=`${LT.ic(LT.SERVICE_IC[a.service_type])}${LT.SERVICE[a.service_type]}`;
 $('amt').innerHTML=a.refund_amount?`<div class="tot"><dt>Refund Amount</dt><dd>USD ${a.refund_amount.toFixed(2)}</dd></div>`:'';
 const o=LT_ORDERS.find(x=>x.order_id===a.order_id),ri=a.return_items||[];
 const its=o?(ri.length?ri.map(r=>({...o.orderItems.find(i=>i.product_name===r.product_name)||{},product_name:r.product_name,quantity:r.return_quantity})):o.orderItems):[];
 $('its').innerHTML=its.map(i=>`<li><span class="im">${i.headerImg?`<img src="${i.headerImg}" alt="">`:''}<b>${i.quantity}</b></span><p>${i.product_name}</p></li>`).join('');
 const b=[];
 if(LT.canCancelAS(a))b.push(`<button class="btn btn-ghost full" type="button" id="aCx">${LT.ic('x')}Cancel Request</button>`);
 b.push(`<a class="btn btn-primary full" href="order-detail.html?id=${a.order_id}">${LT.ic('doc')}View Related Order</a>`);
 $('act').innerHTML=b.join('');
 document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===(q.get('s')||'')));
}

function returnLogistics(){
 const can=a.service_type==='return_refund'&&a.review_status==='approved'&&a.handle_status==='pending_refund';
 const has=a.return_tracking_number;
 $('sRl').hidden=!(has||can);
 $('rl').innerHTML=has?`<dl class="kv"><div><dt>Tracking Number</dt><dd>${esc(a.return_tracking_number)}</dd></div><div><dt>Logistics Company</dt><dd>${esc(a.return_logistics_company||'-')}</dd></div></dl>`
 :`<form class="rl-f" id="rlF" novalidate><div class="g2">
   <div class="fd" id="fTn"><label for="rTn">Tracking Number *</label><input id="rTn" name="tn" autocomplete="off"><p class="er"></p></div>
   <div class="fd"><label for="rLc">Logistics Company</label><input id="rLc" name="lc" autocomplete="off"><p class="er"></p></div></div>
   <button class="btn btn-ink" type="submit">Submit</button></form>`;
}

document.addEventListener('submit',e=>{
 if(e.target.id!=='rlF')return;e.preventDefault();
 const f=e.target,tn=f.tn.value.trim();$('fTn').classList.toggle('bad',!tn);if(!tn){f.tn.focus();return}
 const btn=f.querySelector('button');btn.disabled=true;btn.innerHTML='<span class="spn"></span>Submit';
 setTimeout(()=>{a.return_tracking_number=tn;a.return_logistics_company=f.lc.value.trim();returnLogistics()},800);
});
document.addEventListener('click',e=>{
 const im=e.target.closest('[data-img]');if(im){$('lbI').src=im.dataset.img;$('lb').hidden=false;return}
 if(e.target.closest('.as-lbx')||e.target.id==='lb'){$('lb').hidden=true;return}
 const cx=e.target.closest('#aCx');
 if(cx){cx.disabled=true;cx.innerHTML='<span class="spn"></span>Cancel Request';
  setTimeout(()=>{cancelled(a);a.review_logs=[...(a.review_logs||[])];LT.toast('After-sale request cancelled');render()},800)}
});
addEventListener('keydown',e=>{if(e.key==='Escape')$('lb').hidden=true});

/* review-only switcher */
const RV=['loading'].concat(Object.keys(base));
$('rv').innerHTML='<b>评审用 · 切换状态（不属于页面）</b>'+RV.map(s=>`<a href="?s=${s}" data-s="${s}">${s}</a>`).join('');
if(q.has('norv'))$('rv').hidden=true;
const s0=q.get('s');
if(s0==='loading')document.querySelector('.rv a[data-s=loading]').classList.add('on');
else{
 a=s0&&base[s0]!==undefined?sample(s0):JSON.parse(JSON.stringify(LT_AFTER_SALES.find(x=>x.after_sale_id===q.get('id'))||LT_AFTER_SALES[1]));
 setTimeout(()=>{$('ld').hidden=true;$('pg').hidden=false;render()},q.has('now')?0:600);
}
})();
