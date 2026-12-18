/* News list (category tabs, featured, tools band, pager) and article detail. Copy from news-data.js. */
(function(){
const N=window.LT_NEWS,page=document.body.dataset.page;
const IMG=k=>`assets/news/${k}.webp`;
const AR='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const AL='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M13 8H3M7 4 3 8l4 4"/></svg>';
const CATS=[['all','All'],['guides-tips','Guides & Tips'],['tools-calculators','Tools & Calculators'],['ltc-videos','LTC Videos'],['brand-stories','Brand Stories']];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const url=a=>`article.html?a=${a.s}`;
const catURL=c=>c==='all'?'news.html':c==='ltc-videos'?'videos.html':`news.html?c=${c}`;
const two=n=>String(n).padStart(2,'0');

if(page==='news'){
  const q=new URLSearchParams(location.search);
  const c=CATS.some(x=>x[0]===q.get('c'))?q.get('c'):'all';
  const L=c==='all'?N:N.filter(a=>a.cat===c);
  const per=12,pages=Math.max(1,Math.ceil(L.length/per));
  const pg=Math.min(pages,Math.max(1,+q.get('p')||1));
  document.getElementById('ntabs').innerHTML=CATS.map(([k,n])=>{const cnt=k==='all'?N.length:N.filter(a=>a.cat===k).length;
    return `<a href="${catURL(k)}" class="${k===c?'on':''}">${esc(n)}<sup>${two(cnt)}</sup></a>`}).join('');
  const card=a=>`<a class="nc rv" href="${url(a)}">
      <div class="im"><img src="${IMG(a.cover)}" alt="${esc(a.alt)}" loading="lazy"></div>
      <div class="nc-m"><span class="cat">${esc(a.catn)}</span><span>${a.date}</span></div>
      <h3>${esc(a.t)}</h3><p>${esc(a.ex)}</p>
      <span class="rm">Read more ${AR}</span></a>`;
  const slice=L.slice((pg-1)*per,pg*per);
  let html='';
  let rest=slice;
  if(pg===1&&c==='all'){
    const f=slice[0];rest=slice.slice(1);
    html+=`<a class="nf rv" href="${url(f)}">
      <div class="im"><img src="${IMG(f.cover)}" alt="${esc(f.alt)}"></div>
      <div class="nf-t">
        <div class="nc-m"><span class="cat">${esc(f.catn)}</span><span>${f.date}</span><span>${f.read}</span></div>
        <h2>${esc(f.t)}</h2><p>${esc(f.ex)}</p>
        <div class="nf-f"><span class="by"><i class="av">${f.au.name[0].toUpperCase()}</i><b>${esc(f.au.name)}</b><span>${esc(f.au.role)}</span></span><span class="go">${AR}</span></div>
      </div></a>`;
    const tools=N.filter(a=>a.cat==='tools-calculators');rest=rest.filter(a=>!tools.includes(a));
    html+=`<div class="ngrid">${rest.slice(0,3).map(card).join('')}</div>
      <section class="tools rv">
        <div class="tools-h"><span class="eyebrow">${CATS[2][1]}</span><h2 class="h2">Tools &amp; <em>Calculators</em></h2><a class="link" href="${catURL('tools-calculators')}">${CATS[2][1]} ${AR}</a></div>
        <div class="tools-l">${tools.map((a,i)=>`<a href="${url(a)}"><span class="n">${two(i+1)}</span><span class="im"><img src="${IMG(a.cover)}" alt="${esc(a.alt)}" loading="lazy"></span><span class="t"><b>${esc(a.t)}</b><span>${esc(a.ex)}</span></span><span class="go">${AR}</span></a>`).join('')}</div>
      </section>
      <div class="ngrid">${rest.slice(3).map(card).join('')}</div>`;
  }else html+=`<div class="ngrid">${rest.map(card).join('')}</div>`;
  if(pages>1){
    const pu=n=>`news.html?${c!=='all'?'c='+c+'&':''}p=${n}`;
    html+=`<nav class="pager" aria-label="Pages">${pg>1?`<a class="ar" href="${pu(pg-1)}" aria-label="Previous page">${AL}</a>`:'<span class="ar off">'+AL+'</span>'}
      ${Array.from({length:pages},(_,i)=>`<a href="${pu(i+1)}" class="${i+1===pg?'on':''}">${i+1}</a>`).join('')}
      ${pg<pages?`<a class="ar" href="${pu(pg+1)}" aria-label="Next page">${AR}</a>`:'<span class="ar off">'+AR+'</span>'}</nav>`;
  }
  document.getElementById('nlist').innerHTML=html;
}

if(page==='article'){
  const k=new URLSearchParams(location.search).get('a');
  const a=N.find(x=>x.s===k)||N[0];
  const cn=a.catn;
  document.title=`${a.t} | Light Travel`;
  document.getElementById('crumbs').innerHTML=`<a href="news.html">Cycling Resources</a><span class="sep">/</span><a href="${catURL(a.cat)}">${esc(cn)}</a><span class="sep">/</span><span class="cur">${esc(a.t)}</span>`;
  document.getElementById('eb').textContent=cn;
  document.getElementById('qt').textContent=a.t;
  document.getElementById('ameta').innerHTML=`<i class="av">${a.au.name[0].toUpperCase()}</i><b>${esc(a.au.name)}</b><span>${a.date}</span><span>${a.read}</span>`;
  document.getElementById('cover').innerHTML=`<span class="bl" style="background-image:url(${IMG(a.cover)})"></span><img src="${IMG(a.cover)}" alt="${esc(a.alt)}">`;
  const ans=document.getElementById('ans');ans.innerHTML=a.html.replace(/ loading="lazy"/g,'');
  ans.querySelectorAll('table').forEach(t=>{t.classList.add('tbl');const w=document.createElement('div');w.className='tbl-w';t.before(w);w.append(t);
    const r=t.rows[0];if(r&&!t.querySelector('th'))[...r.cells].forEach(td=>{const th=document.createElement('th');th.innerHTML=td.innerHTML;if(td.colSpan>1)th.colSpan=td.colSpan;td.replaceWith(th)});});
  /* images: lift into figures; drop stray file-name captions the editor left beside them (e.g. "…-HookedRim-webp") */
  const FN=/^\s*[\w.-]+(-webp|\.(webp|png|jpe?g))\s*$/i;
  ans.querySelectorAll('img').forEach(i=>{const p=i.parentElement,f=document.createElement('figure');
    if(p.tagName==='P'){[...p.childNodes].forEach(n=>{if(n.nodeType===3&&FN.test(n.textContent))n.remove()});
      if(!p.textContent.trim()){p.before(f);f.append(i);if(!p.querySelector('img'))p.remove();return;}}
    i.before(f);f.append(i);});
  const back=`${AL}Back to ${esc(cn)}`;
  document.querySelectorAll('.back').forEach(b=>{b.innerHTML=back;b.href=catURL(a.cat)});
  /* index + share */
  const hs=[...ans.querySelectorAll('h2')];
  hs.forEach((h,i)=>h.id='s'+(i+1));
  const rail=document.getElementById('rail');
  if(hs.length>2){
    rail.innerHTML=hs.map(h=>`<a href="#${h.id}">${esc(h.textContent)}</a>`).join('');
    const links=[...rail.querySelectorAll('a')];
    const spy=()=>{let k=0;hs.forEach((e,j)=>{if(e.getBoundingClientRect().top<160)k=j});links.forEach((x,j)=>x.classList.toggle('on',j===k));};
    let raf;addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(spy)},{passive:true});spy();
  }else rail.remove();
  document.getElementById('author').innerHTML=`<span class="av2">${a.au.name[0].toUpperCase()}</span><div><b>${esc(a.au.name)}</b><span>${esc(a.au.role)} · ${a.date}</span>${a.au.name==='Light Travel Team'?'<p>The Light Travel Cycling team tests and reviews carbon wheelsets and shares product news, riding tips, and tech insights from the workshop and the road.</p>':''}</div>`;
  /* more articles: same category, as on the live page */
  const more=N.filter(x=>x.cat===a.cat&&x!==a).slice(0,6);
  document.getElementById('more').innerHTML=more.length?`<span class="lbl">MORE ARTICLES</span><h2 class="h2">${esc(cn)}</h2><div class="ml">${more.map((x,i)=>`<a href="${url(x)}"><span class="n">${two(i+1)}</span><span class="im"><img src="${IMG(x.cover)}" alt=""></span><span class="t">${esc(x.t)}</span><span class="d">${x.date}</span>${AR}</a>`).join('')}</div>`:'';
  /* related products */
  document.getElementById('rp').innerHTML=['r23-28','wr23-28','r25-38'].map(id=>pcCard(window.LT_ROAD.find(p=>p.id===id))).join('');
}
})();
