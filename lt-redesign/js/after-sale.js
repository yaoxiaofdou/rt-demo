/* After-Sale Records — copy, filters and card fields verbatim from pages/after-sale/index.vue:
   STATUS filters (Completed filters on handle_status, the rest on review_status), #id, Related Order,
   review + handle badges, Type / Reason / Refund, the review remark, date, View Details, empty and loading states. */
(function(){
const $=id=>document.getElementById(id);
const FILTERS=[['all','All Records'],['pending','Pending Review'],['approved','Approved'],['rejected','Rejected'],['completed','Completed']];
const PER=10;
let sel='all';
$('flt').innerHTML=FILTERS.map(([v,l])=>`<li><button type="button" data-f="${v}">${l}</button></li>`).join('');

const card=a=>`<article class="oc asc" data-go="${a.after_sale_id}">
 <header class="oc-h"><div class="asc-t"><span class="asc-ic">${LT.ic(LT.SERVICE_IC[a.service_type])}</span>
  <div><h3>#${a.after_sale_id}</h3><p>Related Order: ${a.order_id}</p></div></div>
  <div class="asc-b">${LT.rChip(a.review_status)}${LT.hChip(a.handle_status)}</div></header>
 <dl class="asc-kv"><div><dt>Type</dt><dd>${LT.SERVICE[a.service_type]}</dd></div>
  <div class="rs"><dt>Reason</dt><dd>${a.reason}</dd></div>
  ${a.refund_amount?`<div><dt>Refund</dt><dd class="rf">USD ${a.refund_amount.toFixed(2)}</dd></div>`:''}</dl>
 ${a.review_remark?`<p class="asc-rm">${LT.ic('note')}<span>${a.review_remark}</span></p>`:''}
 <footer class="oc-f asc-f"><span>${LT.date(a.create_time)}</span><a class="link" href="after-sale-detail.html?id=${a.after_sale_id}">View Details</a></footer>
</article>`;

function render(mode){
 document.querySelectorAll('#flt button').forEach(x=>x.classList.toggle('on',x.dataset.f===sel));
 const L=$('list');
 if(mode==='loading'){L.innerHTML=`<div class="od-ld"><span class="ring"></span><p>Loading after-sale records...</p></div>`+
  '<div class="oc sk-c"><span class="sk" style="width:40%"></span><span class="sk" style="width:70%"></span><span class="sk" style="width:55%"></span></div>'.repeat(2);return}
 const rows=LT_AFTER_SALES.filter(a=>sel==='all'||(sel==='completed'?a.handle_status==='completed':a.review_status===sel));
 if(mode==='empty'||!rows.length){
  L.innerHTML=`<div class="em od-em"><div class="em-im"><img src="assets/products/wr25-50.webp" alt=""></div>
   <h2>No Records <em>Found</em></h2><p>You haven't submitted any after-sale requests yet.</p><a class="btn btn-primary" href="orders.html">GO TO ORDERS</a></div>`;return}
 L.innerHTML=rows.slice(0,PER).map(card).join('')+
  `<nav class="pg" aria-label="Pagination"><button type="button" disabled aria-label="Previous page"><svg viewBox="0 0 12 12"><path d="M7.5 2.5 4 6l3.5 3.5"/></svg></button><button type="button" class="on" aria-current="page">1</button><button type="button" disabled aria-label="Next page"><svg viewBox="0 0 12 12"><path d="M4.5 2.5 8 6 4.5 9.5"/></svg></button></nav>`;
 L.querySelectorAll('.oc').forEach((c,i)=>c.style.animationDelay=i*60+'ms');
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
