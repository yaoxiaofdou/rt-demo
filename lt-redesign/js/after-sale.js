/* After-Sale Records v2 — copy, filters and fields verbatim from pages/after-sale/index.vue:
   STATUS filters (Completed filters on handle_status, the rest on review_status), #id, Related Order,
   Type / Reason / Refund, the review remark, date, View Details, empty and loading states.
   Layout as My Orders v2: the wheels large, one status in words (LT.asState), the service as the headline,
   the refund in big light numerals; View Details is filled when the customer has something to do. */
(function(){
const $=id=>document.getElementById(id);
const FILTERS=[['all','All Records'],['pending','Pending Review'],['approved','Approved'],['rejected','Rejected'],['completed','Completed']];
const PER=10;
let sel='all';
$('flt').innerHTML=FILTERS.map(([v,l])=>`<li><button type="button" data-f="${v}">${l}</button></li>`).join('');
const num=n=>Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const arrow='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4"/></svg>';
const sd=t=>new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});

function card(a){
 const [st,tone]=LT.asState(a),its=LT.asItems(a),[it,...rest]=its.length?its:[{}],url='after-sale-detail.html?id='+a.after_sale_id;
 const todo=LT.needsReturn(a)&&!a.return_tracking_number;
 return `<article class="or ${tone} asr" data-go="${a.after_sale_id}">
  <a class="or-im" href="${url}" tabindex="-1" aria-hidden="true">${it.headerImg?`<img src="${it.headerImg}" alt="">`:''}${it.quantity>1?`<span class="q">×${it.quantity}</span>`:''}
   <span class="asr-ic">${LT.ic(LT.SERVICE_IC[a.service_type])}</span>
   ${rest.length?`<span class="or-more">${rest.slice(0,2).map(r=>`<span><img src="${r.headerImg}" alt=""></span>`).join('')}</span>`:''}</a>
  <div class="or-b">
   <p class="or-s"><span class="sw ${tone}"><i></i>${st}</span></p>
   <h3><a href="${url}">${LT.SERVICE[a.service_type]}</a></h3>
   <p class="asr-p">${its.map(i=>i.product_name+(i.quantity>1?` <small>× ${i.quantity}</small>`:'')).join('<br>')}</p>
   <p class="asr-r">${a.reason}</p>
   ${a.review_remark?`<p class="asr-rm">${LT.ic('note')}<span>${a.review_remark}</span></p>`:''}
   <p class="or-m"><span>#${a.after_sale_id}</span><span>Related Order: ${a.order_id}</span><span>${sd(a.create_time)}</span></p>
  </div>
  <div class="or-t">${a.refund_amount?`<span class="ax-ey">Refund</span><span class="ax-num"><span class="ax-cur">USD</span>${num(a.refund_amount)}</span>`:''}</div>
  <div class="or-a">${todo?`<a class="btn btn-primary" href="${url}">View Details</a>`:`<a class="lk" href="${url}">View Details${arrow}</a>`}</div>
 </article>`;
}

function render(mode){
 document.querySelectorAll('#flt button').forEach(x=>x.classList.toggle('on',x.dataset.f===sel));
 $('ctL').textContent=FILTERS.find(f=>f[0]===sel)[1];
 const L=$('list');
 if(mode==='loading'){$('ctN').textContent='00';
  L.innerHTML=`<div class="ax-ld"><span class="ring"></span><p>Loading after-sale records...</p></div>`+'<div class="or or-sk"><span class="or-im"></span><div><span class="sk" style="width:22%"></span><span class="sk" style="width:64%;height:22px"></span><span class="sk" style="width:40%"></span></div></div>'.repeat(2);return}
 const rows=mode==='empty'?[]:LT_AFTER_SALES.filter(a=>sel==='all'||(sel==='completed'?a.handle_status==='completed':a.review_status===sel));
 $('ctN').textContent=String(rows.length).padStart(2,'0');
 if(!rows.length){
  L.innerHTML=`<div class="em ax-em"><div class="em-im"><img src="assets/products/wr25-50.webp" alt=""></div>
   <h2>No Records <em>Found</em></h2><p>You haven't submitted any after-sale requests yet.</p><a class="btn btn-primary" href="orders.html">GO TO ORDERS</a></div>`;return}
 L.innerHTML=rows.slice(0,PER).map(card).join('');
 L.querySelectorAll('.or').forEach((c,i)=>c.style.animationDelay=i*80+'ms');
}
const load=()=>{render('loading');setTimeout(()=>render(),700)};

document.addEventListener('click',e=>{
 const f=e.target.closest('[data-f]');if(f){sel=f.dataset.f;load();setRv(sel);return}
 if(e.target.closest('a,button,.rv'))return;
 const g=e.target.closest('[data-go]');if(g)location.href='after-sale-detail.html?id='+g.dataset.go;
});

/* review-only switcher */
const RV=['all','loading','empty','pending','approved','rejected','completed'];
$('rv').innerHTML='<b>评审用 · 切换状态（不属于页面）</b>'+RV.map(s=>`<a href="?s=${s}" data-s="${s}">${s}</a>`).join('');
function setRv(s){document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===s))}
$('rv').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();e.stopPropagation();go(a.dataset.s)});
function go(s){history.replaceState(null,'','?s='+s);setRv(s);
 if(s==='loading'){sel='all';render('loading')}else if(s==='empty'){sel='all';render('empty')}else{sel=s;render()}}
const q=new URLSearchParams(location.search);
if(q.has('norv'))$('rv').hidden=true;
const s0=q.get('s');if(s0&&RV.includes(s0))go(s0);else{setRv('all');load()}
})();
