/* After-Sale Details v2 — copy and rules verbatim from pages/after-sale/detail/index.vue:
   AFTER-SALE DETAILS, Request #, Related Order; Progress (Submitted, Review Pending/Approved/Rejected + "Waiting...",
   Processing Pending/In Progress/Completed/Closed + "Waiting for review..."); Reason; Description; Evidence;
   Admin Remark; Review History; Return Logistics (Tracking Number, Logistics Company); After-Sale Information
   (Service Type, Refund Amount, Applied On, Reviewed On); Cancel Request (review pending only), View Related Order.
   Layout as Order Details v2: one status as the headline (LT.asState), the team's remark as the sentence under it,
   the wheels on the stage, and the customer's next step in the first screen. The return-logistics form is new UI
   on the live endpoint /website/after-sale/update-return-logistics (Return & Refund, approved, pending_refund). */
(function(){
const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=n=>Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const sd=t=>t?new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}):'';
const head=t=>{const w=t.split(' '),l=w.pop();return (w.length?w.join(' ')+' ':'')+'<em>'+l+'</em>'};

/* review states */
const base={pending:0,approved_return:1,return_shipped:1,rejected:2,completed:3,cancelled:0};
function sample(s){
 const a=JSON.parse(JSON.stringify(LT_AFTER_SALES[base[s]]));
 if(s==='return_shipped'){a.return_tracking_number='EE987654321CN';a.return_logistics_company='EMS'}
 if(s==='cancelled')cancelled(a);
 return a;
}
function cancelled(a){a.review_status='rejected';a.handle_status='closed';a.close_time=new Date().toISOString()}
let a;

/* progress: the live three steps and their sub-labels */
function progress(){
 const r=a.review_status,h=a.handle_status,end=a.complete_time||a.close_time;
 const rev=r==='approved'?['done','Approved']:r==='rejected'?['bad','Rejected']:['now','Pending'];
 const proc=r==='pending'?['','Pending']:r==='rejected'?['off','Closed']
  :h==='completed'?['done','Completed']:h==='closed'?['off','Closed']
  :(h==='processing'||h==='refund_processing'||(h==='pending_refund'&&a.return_tracking_number))?['now','In Progress']:['now','Pending'];
 const steps=[['done','Submitted','',sd(a.create_time)],
  [rev[0],'Review',rev[1],a.review_time?sd(a.review_time):'Waiting...'],
  [proc[0],'Processing',proc[1],r==='pending'?'Waiting for review...':end&&['done','off'].includes(proc[0])?sd(end):'']];
 $('ms').innerHTML=steps.map(([c,l,st,t])=>`<li class="${c}"><b>${c==='done'?LT.ic('check'):c==='bad'?LT.ic('x'):''}${l}${st?` <em>${st}</em>`:''}</b>${t?`<small>${t}</small>`:''}</li>`).join('');
}

function render(){
 const [st,tone]=LT.asState(a),its=LT.asItems(a),[it,...rest]=its.length?its:[{}];
 $('mNo').textContent='Request #'+a.after_sale_id;
 $('mOr').textContent='Related Order: '+a.order_id;$('mOr').href='order-detail.html?id='+a.order_id;
 $('hero').className='ax-hero '+tone;
 $('hT').innerHTML=head(st);
 $('hM').textContent=a.review_remark||'';$('hM').hidden=!a.review_remark;
 progress();
 /* the next step: send the wheel back and tell us the tracking number */
 const todo=LT.needsReturn(a)&&!a.return_tracking_number;
 $('next').innerHTML=todo?`<form class="ax-rlf" id="rlF" novalidate><p class="ax-ey">Return Logistics</p><div class="g2">
   <div class="fd" id="fTn"><label for="rTn">Tracking Number *</label><input id="rTn" name="tn" autocomplete="off"><p class="er"></p></div>
   <div class="fd"><label for="rLc">Logistics Company</label><input id="rLc" name="lc" autocomplete="off"><p class="er"></p></div></div>
   <button class="btn btn-primary" type="submit">Submit</button></form>`:'';
 const b=[];
 if(LT.canCancelAS(a))b.push(`<button class="btn btn-ghost" type="button" id="aCx">${LT.ic('x')}Cancel Request</button>`);
 b.push(`<a class="btn btn-ghost" href="order-detail.html?id=${a.order_id}">${LT.ic('doc')}View Related Order</a>`);
 $('act').innerHTML=b.join('');$('act').classList.toggle('sub',todo);
 /* stage: the wheel the request is about, with the service on a tag */
 $('stage').innerHTML=`${it.headerImg?`<img src="${it.headerImg}" alt="">`:''}<span class="ax-svc">${LT.ic(LT.SERVICE_IC[a.service_type])}${LT.SERVICE[a.service_type]}</span>
  ${it.quantity>1?`<span class="q">×${it.quantity}</span>`:''}<div class="tk"></div>
  <figcaption><b>${it.product_name||''}</b>${rest.length?`<span class="more">${rest.map(r=>`<span><img src="${r.headerImg}" alt="">${r.quantity>1?`<i>${r.quantity}</i>`:''}</span>`).join('')}</span>`:''}</figcaption>`;
 /* sections */
 $('reason').textContent=a.reason||'-';
 $('descW').hidden=!a.description;$('desc').textContent=a.description||'';
 const ev=a.evidence_images||[];$('sEv').hidden=!ev.length;
 $('ev').innerHTML=ev.map((src,i)=>`<button type="button" data-img="${src}" aria-label="Evidence ${i+1}"><img src="${src}" alt="Evidence ${i+1}"></button>`).join('');
 $('sRl').hidden=!a.return_tracking_number;
 $('rl').innerHTML=a.return_tracking_number?`<span class="ax-ey">Tracking Number</span><span class="ax-num">${esc(a.return_tracking_number)}</span>
  <dl class="ax-rows"><div><dt>Logistics Company</dt><dd>${esc(a.return_logistics_company||'-')}</dd></div></dl>`:'';
 const lg=a.review_logs||[];$('sLog').hidden=!lg.length;
 const lt={approve:'go',reject:'bad',complete:'ok',close:'off',start_processing:'go'};
 $('lg').innerHTML=lg.map(l=>`<li><small>${LT.date(l.action_time)}</small><div><p><span class="sw ${lt[l.action]}"><i></i>${LT.LOG[l.action]||l.action}</span><b>${esc(l.reviewer||'Admin')}</b></p>
  ${l.remark?`<p class="r">${esc(l.remark)}</p>`:''}</div></li>`).join('');
 $('sum').className='ax-sum'+(st==='Closed'||st==='Rejected'?' off':'');
 $('sum').innerHTML=`<dl class="ax-rows"><div><dt>Service Type</dt><dd>${LT.SERVICE[a.service_type]}</dd></div>
  <div><dt>Applied On</dt><dd>${LT.date(a.create_time)}</dd></div>
  <div><dt>Reviewed On</dt><dd>${a.review_time?LT.date(a.review_time):'-'}</dd></div></dl>
  <div class="ax-tot"><span class="ax-ey">Refund Amount</span>${a.refund_amount?`<span class="ax-num"><span class="ax-cur">USD</span>${num(a.refund_amount)}</span>`:'<span class="ax-num">-</span>'}</div>`;
 let k=0;document.querySelectorAll('.ax-sec').forEach(x=>{if(!x.hidden)x.querySelector('.n').textContent=String(++k).padStart(2,'0')});
 document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===(q.get('s')||'')));
}

document.addEventListener('submit',e=>{
 if(e.target.id!=='rlF')return;e.preventDefault();
 const f=e.target,tn=f.tn.value.trim();$('fTn').classList.toggle('bad',!tn);if(!tn){f.tn.focus();return}
 const btn=f.querySelector('button');btn.disabled=true;btn.innerHTML='<span class="spn"></span>Submit';
 setTimeout(()=>{a.return_tracking_number=tn;a.return_logistics_company=f.lc.value.trim();render()},800);
});
document.addEventListener('click',e=>{
 const im=e.target.closest('[data-img]');if(im){$('lbI').src=im.dataset.img;$('lb').hidden=false;return}
 if(e.target.closest('.as-lbx')||e.target.id==='lb'){$('lb').hidden=true;return}
 const cx=e.target.closest('#aCx');
 if(cx){cx.disabled=true;cx.innerHTML='<span class="spn"></span>Cancel Request';
  setTimeout(()=>{cancelled(a);LT.toast('After-sale request cancelled');render()},800)}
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
