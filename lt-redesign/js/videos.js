/* Videos: featured pair, category shelves, filtered grid, player lightbox */
(function(){
const V=window.LT_VID;
const CATS=[['all','All'],['test','Product tests'],['line','Our Production Line'],['wheel','Wheelsets'],['cust','Customer footage']];
const NAME=Object.fromEntries(CATS);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>';
const AR='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const AL='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 8H3M7 4 3 8l4 4"/></svg>';
const img=v=>`assets/videos/${v.img}.webp`;
const card=(v,cls='')=>`<button class="vc ${v.v?'land':''} ${cls}" data-id="${v.id}">
  <span class="im"><img src="${img(v)}" alt="${esc(v.t)}" loading="lazy"><span class="pl">${PLAY}</span>${v.dur?`<span class="du">${v.dur}</span>`:''}</span>
  <span class="ct">${NAME[v.c]}</span><b>${esc(v.t)}</b></button>`;

/* tabs */
const tabs=document.getElementById('vtabs');
tabs.innerHTML=CATS.map(([k,n])=>`<a href="#" data-f="${k}" class="${k==='all'?'on':''}">${n}<sup>${String(k==='all'?V.length:V.filter(v=>v.c===k).length).padStart(2,'0')}</sup></a>`).join('');

/* featured: longest channel film + the XC-30 test hosted on the site */
const big=V.find(v=>v.id==='jWgQPB84xIc'),x30=V.find(v=>v.id==='xc30');
document.getElementById('vfeat').innerHTML=`
  <button class="vf-big" data-id="${big.id}"><span class="im"><img src="${img(big)}" alt="${esc(big.t)}"><span class="pl">${PLAY}</span><span class="du">${big.dur}</span></span>
    <span class="vf-t"><span class="ct">${NAME[big.c]}</span><b>${esc(big.t)}</b></span></button>
  <div class="vf-side">
    ${card(x30,'tall')}
    <p>${x30.p}</p>
  </div>`;

/* shelves */
const shelves=document.getElementById('vshelves');
shelves.innerHTML=CATS.slice(1).map(([k,n],i)=>{const L=V.filter(v=>v.c===k&&v!==big&&v!==x30);if(!L.length)return'';
  return `<section class="shelf rv" data-k="${k}">
    <div class="sh-h"><span class="n">${String(i+1).padStart(2,'0')}</span><h2 class="h2">${n.replace(/(\S+)$/,'<em>$1</em>')}</h2><span class="cnt">${String(V.filter(v=>v.c===k).length).padStart(2,'0')}</span>
      <span class="sh-a"><button class="sa" data-d="-1" aria-label="Scroll left">${AL}</button><button class="sa" data-d="1" aria-label="Scroll right">${AR}</button><a class="link" href="#" data-f="${k}">${n} ${AR}</a></span></div>
    <div class="rail">${L.map(v=>card(v)).join('')}</div></section>`}).join('');
shelves.querySelectorAll('.sa').forEach(b=>b.addEventListener('click',()=>{const r=b.closest('.shelf').querySelector('.rail');r.scrollBy({left:+b.dataset.d*r.clientWidth*.8,behavior:'smooth'})}));
/* peter (single customer film) gets a wide row instead of a one-card shelf */
const pt=V.find(v=>v.id==='peter');
const cs=shelves.querySelector('[data-k="cust"] .rail');
if(cs){cs.className='cust';cs.innerHTML=`${card(pt,'tall')}<div class="cust-t"><b>${esc(pt.t)}</b><p>${pt.p}</p><a class="link" href="product.html">LTC R25-60 Disc 700C Road Carbon Rim, 60mm Deep Aero ${AR}</a></div>`;}

/* filtered grid */
const grid=document.getElementById('vgrid');
const show=f=>{tabs.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.f===f));
  const all=f==='all';document.getElementById('vfeat').hidden=!all;shelves.hidden=!all;grid.hidden=all;
  if(!all){const L=V.filter(v=>v.c===f);grid.innerHTML=`<div class="g-h"><h2 class="h2">${NAME[f].replace(/(\S+)$/,'<em>$1</em>')}</h2><span class="cnt">${String(L.length).padStart(2,'0')}</span></div><div class="g">${L.map(v=>card(v)).join('')}</div>`;}
  document.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));};
document.addEventListener('click',e=>{const a=e.target.closest('[data-f]');if(!a)return;e.preventDefault();show(a.dataset.f);
  const y=document.querySelector('.ntabs-w').getBoundingClientRect().top+scrollY-60;if(scrollY>y)scrollTo({top:y,behavior:'smooth'});});
const q=new URLSearchParams(location.search).get('c');if(q&&NAME[q])show(q);

/* player */
const lb=document.getElementById('vlb');
const open=v=>{const land=v.v;
  lb.querySelector('.vlb-p').className='vlb-p '+(land?'land':'port');
  lb.querySelector('.vlb-p').innerHTML=v.site?`<video src="${v.src}" poster="${img(v)}" controls autoplay playsinline></video>`
    :`<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  lb.querySelector('.vlb-t').innerHTML=`<span class="ct">${NAME[v.c]}</span><b>${esc(v.t)}</b>${v.site?'':`<a class="link" href="https://www.youtube.com/${land?'watch?v=':'shorts/'}${v.id}" target="_blank" rel="noopener">YouTube ${AR}</a>`}`;
  lb.hidden=false;document.documentElement.style.overflow='hidden';};
const close=()=>{lb.hidden=true;lb.querySelector('.vlb-p').innerHTML='';document.documentElement.style.overflow='';};
document.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b){open(V.find(v=>v.id===b.dataset.id));}});
lb.querySelector('.vlb-x').onclick=close;lb.addEventListener('click',e=>{if(e.target===lb)close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!lb.hidden)close()});
})();
