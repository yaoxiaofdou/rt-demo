/* After-Sale Details — copy and rules verbatim from pages/after-sale/detail/index.vue. Built like Order Details: the wheel fills
   the first screen and the line around its rim is the live Progress block (Submitted · Review · Processing with their sub-labels).
   Data: GET /website/after-sale/detail; the picture comes from the related order (GET /website/order/detail), matched by product_name.
   The Return Logistics form is new UI on the live endpoint /website/after-sale/update-return-logistics. */
(function(){
const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sd=t=>t?new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}):'';

/* review states */
const base={pending:0,approved_return:1,return_shipped:1,processing:0,rejected:2,completed:3,cancelled:0};
function sample(s){
 const a=JSON.parse(JSON.stringify(LT_AFTER_SALES[base[s]]));
 if(s==='return_shipped'){a.return_tracking_number='EE987654321CN';a.return_logistics_company='EMS'}
 if(s==='processing'){a.review_status='approved';a.handle_status='processing';a.review_time='2026-12-16T10:12:00';a.review_logs=[{action:'approve',reviewer:'Daisy',remark:'',action_time:a.review_time}]}
 if(s==='cancelled')cancelled(a);
 return a;
}
function cancelled(a){a.review_status='rejected';a.handle_status='closed';a.review_logs=[...(a.review_logs||[]),{action:'cancelled',reviewer:'用户自行撤销',remark:'用户主动撤销了售后申请',action_time:new Date().toISOString()}]}
let a;

/* progress: the live three steps and their sub-labels. at: 0 Submitted, 1 Review, 2 Processing; halves = waiting for the next one */
let P={};
function progress(){
 const r=a.review_status,h=a.handle_status,end=a.complete_time||a.close_time,off=LT.asCancelled(a);
 const busy=['processing','refund_processing'].includes(h)||(h==='pending_refund'&&!LT.needsReturn(a))||!!a.return_tracking_number;
 const rev=off?'':r==='approved'?'Approved':r==='rejected'?'Rejected':'Pending';
 const pro=h==='completed'?'Completed':h==='closed'?'Closed':busy?'In Progress':'Pending';
 P={src:P.src,at:off?undefined:r==='pending'?.5:r==='rejected'?1:h==='completed'||busy?2:1.5,end:h==='completed'||r==='rejected',bad:r==='rejected'};
 const now=r==='pending'?1:r==='approved'&&h!=='completed'?2:-1;
 $('ms').innerHTML=[['Submitted','',sd(a.create_time)],['Review',rev,a.review_time?sd(a.review_time):'Waiting...'],
  ['Processing',pro,r==='pending'?'Waiting for review...':h==='completed'?sd(end):'']]
  .map(([l,s,t],i)=>`<li class="${i<=P.at?'on':''}${i===now?' now':''}${i===1&&P.bad?' bad':''}"${i===now?' aria-current="step"':''}><b>${l} ${s}</b>${t}</li>`).join('');
}
const arc=()=>LT.arc({box:$('st'),head:$('hd'),sub:$('stS'),wheel:$('whl'),svg:$('arc'),list:$('ms'),n:3,...P});

function render(){
 const [st]=LT.asState(a),its=LT.asItems(a),it=its[0]||{},rm=a.review_remark||'',logs=a.review_logs||[],off=LT.asCancelled(a);
 const todo=LT.needsReturn(a)&&!a.return_tracking_number,rf=LT.asRefund(a);
 $('stT').textContent=st;$('stS').textContent=rm;$('stS').hidden=!rm;
 $('whl').src=LT.img(it.headerImg||'',1600);P.src=it.headerImg;$('whl').alt=it.product_name||'';
 $('st').classList.toggle('void',off);$('od').classList.toggle('todo',todo);
 $('meta').innerHTML=`<b>${LT.SERVICE[a.service_type]}</b><span>Request #${a.after_sale_id}</span>`;
 $('act').innerHTML=(LT.canCancelAS(a)?`<button class="tx" type="button" id="aCx">Cancel Request</button>`:'')+`<a class="btn btn-ghost" href="order-detail.html?id=${a.order_id}">View Related Order</a>`;
 $('rlF').hidden=!todo;
 $('oi').innerHTML=its.map(i=>`<li><span class="im"><img src="${i.headerImg||''}" alt=""></span><div><h3>${i.product_name}</h3><p><span>Quantity: ${i.quantity}</span>${i.price?`<span>Unit Price: ${LT.money(i.price)}</span>`:''}</p></div></li>`).join('');
 $('reason').textContent=a.reason||'-';
 $('sDs').hidden=!a.description;$('desc').textContent=a.description||'';
 const ev=a.evidence_images||[];$('sEv').hidden=!ev.length;
 $('ev').innerHTML=ev.map((s,i)=>`<button type="button" data-img="${esc(s)}" aria-label="Evidence ${i+1}"><img src="${esc(s)}" alt="Evidence ${i+1}"></button>`).join('');
 /* the remark is already in the first screen and in Review History; its own block only when the history lacks it */
 $('sRm').hidden=!rm||logs.some(l=>l.remark===rm);$('remark').textContent=rm;
 $('sRl').hidden=!a.return_tracking_number;
 $('rl').innerHTML=`<div><dt>Tracking Number</dt><dd>${esc(a.return_tracking_number||'')}</dd></div><div><dt>Logistics Company</dt><dd>${esc(a.return_logistics_company||'-')}</dd></div>`;
 /* the service writes the customer's own cancellation in Chinese; only the word and the time are shown */
 $('sLog').hidden=!logs.length;
 const lt={approve:'go',reject:'bad',complete:'ok',close:'off',start_processing:'go',cancelled:'off'};
 $('lg').innerHTML=logs.map(l=>{const me=l.action==='cancelled';return `<li><time>${LT.date(l.action_time)}</time><div><p><b class="sw ${lt[l.action]}">${LT.LOG[l.action]||l.action}</b>${me?'':`<span>${esc(l.reviewer||'Admin')}</span>`}</p>${l.remark&&!me?`<p>${esc(l.remark)}</p>`:''}</div></li>`}).join('');
 $('sum').innerHTML=`<h2>AFTER-SALE INFORMATION</h2><dl><div><dt>Service Type</dt><dd>${LT.SERVICE[a.service_type]}</dd></div><div><dt>Related Order</dt><dd><a href="order-detail.html?id=${a.order_id}">${a.order_id}</a></dd></div>
  <div><dt>Applied On</dt><dd>${LT.date(a.create_time)}</dd></div><div><dt>Reviewed On</dt><dd>${a.review_time?LT.date(a.review_time):'-'}</dd></div></dl>${rf?`<div class="tot"><span>REFUND AMOUNT</span><b>${LT.money(rf)}</b></div>`:''}`;
 $('sum').classList.toggle('off',st==='Rejected'||off);
 progress();arc();
 document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===(q.get('s')||'')));
}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>a&&!$('pg').hidden&&arc(),120)});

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
