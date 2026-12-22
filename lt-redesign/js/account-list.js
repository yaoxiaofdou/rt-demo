/* The list shared by My Orders and After-Sale Records: lead record, filters, rows, pages, loading and empty states.
   cfg {filters, per, all(), match(r,f), open(r), url(r), lead(r), row(r), loading, empty{h,p,b,href}} */
window.LTList=function(cfg){
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search);
let sel='all',page=1,mode='',shown;
$('flt').innerHTML=cfg.filters.map(([v,l])=>`<button type="button" data-f="${v}">${l}</button>`).join('');
/* the lead is the newest record still in progress, else simply the newest. Live: taken from the first "all" page, no extra request */
const lead=()=>{const a=cfg.all();return a.find(cfg.open)||a[0]};
const stand=roll=>{const r=shown;if(!r)return;const w=$('wl'),m=innerWidth<=760,R=Math.max(24,(innerWidth-1368)/2-12);
 LT.stand(w,LT.pieces(cfg.items(r)),{photo:1,roll,air:m?20:36,span:m?.88:Math.max(.3,(w.clientWidth-R-$('ldB').offsetLeft-$('ldB').offsetWidth-32)/w.clientWidth),right:m?null:R})};
function hero(roll){
 const r=lead();shown=r;$('ldB').className='ld-b '+cfg.tone(r);$('ldB').innerHTML=cfg.lead(r);
 $('wl').classList.toggle('off',cfg.dim(r));stand(roll);
}
function render(m){
 mode=m||'';document.querySelectorAll('#flt button').forEach(x=>x.classList.toggle('on',x.dataset.f===sel));
 const L=$('list'),P=$('pg');P.hidden=true;$('flt').hidden=mode==='empty';
 if(mode==='loading'){L.innerHTML=`<li class="no">${cfg.loading}</li>`;return}
 if(mode==='empty'){shown=null;L.innerHTML='';$('ldB').className='ld-b';
  $('ldB').innerHTML=`<h2>${cfg.empty.h}</h2><p class="ms">${cfg.empty.p}</p><div class="ac"><a class="btn btn-primary" href="${cfg.empty.href}">${cfg.empty.b}</a></div>`;
  $('wl').classList.add('off');shown={empty:1};stand();return}
 const top=lead(),rows=cfg.all().filter(r=>sel==='all'?r!==top:cfg.match(r,sel));
 const pages=Math.ceil(rows.length/cfg.per);page=Math.max(1,Math.min(page,pages));
 L.innerHTML=rows.slice((page-1)*cfg.per,page*cfg.per).map(cfg.row).join('')||(sel==='all'?'':`<li class="no">${cfg.empty.h}</li>`);
 LT.standAll(L);
 if(pages>1){const ch=d=>`<svg viewBox="0 0 14 14" aria-hidden="true"><path d="${d?'M5 2.5 9.5 7 5 11.5':'M9 2.5 4.5 7 9 11.5'}"/></svg>`;P.hidden=false;
  P.innerHTML=`<button type="button" data-pg="${page-1}" ${page===1?'disabled':''} aria-label="Previous page">${ch(0)}</button>`+Array.from({length:pages},(_,i)=>`<button type="button" data-pg="${i+1}"${i+1===page?' class="on" aria-current="page"':''}>${i+1}</button>`).join('')
   +`<button type="button" data-pg="${page+1}" ${page===pages?'disabled':''} aria-label="Next page">${ch(1)}</button>`}
}
const load=()=>{render('loading');setTimeout(render,q.has('now')?0:500)};
document.addEventListener('click',e=>{
 const f=e.target.closest('[data-f]');if(f){sel=f.dataset.f;page=1;load();setRv(sel);return}
 const p=e.target.closest('[data-pg]');if(p){page=+p.dataset.pg;render();$('flt').scrollIntoView({behavior:'smooth',block:'center'});return}
 if(e.target.closest('a,button,.rv'))return;
 const g=e.target.closest('[data-go]');if(g)location.href=g.dataset.go;
});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{stand();LT.standAll($('list'))},120)});
/* review-only switcher */
const RV=['all','loading','empty',...cfg.filters.slice(1).map(f=>f[0])];
$('rv').innerHTML='<b>评审用 · 切换状态（不属于页面）</b>'+RV.map(s=>`<a href="?s=${s}" data-s="${s}">${s}</a>`).join('');
function setRv(s){document.querySelectorAll('.rv a').forEach(x=>x.classList.toggle('on',x.dataset.s===s))}
if(q.has('norv'))$('rv').hidden=true;
const s0=q.get('s')||'all';setRv(s0);
if(s0==='loading'){$('wl').innerHTML='<span class="ring"></span>';render('loading')}
else if(s0==='empty')render('empty');
else{if(RV.includes(s0))sel=s0;$('wl').innerHTML='<span class="ring"></span>';render('loading');setTimeout(()=>{hero(!q.has('now'));render()},q.has('now')?0:500)}
return{refresh(){hero();render()}};
};
