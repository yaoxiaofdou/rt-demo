/* Gallery list (tabs + lightbox), story detail, share-your-ride form. Copy comes from gallery-data.js. */
(function(){
const G=window.LT_GAL,page=document.body.dataset.page;
const IMG=k=>`assets/gallery/${k}.webp`;
const two=n=>String(n).padStart(2,'0');
const loc=x=>x.country+(x.yrs?` · ${x.yrs} yrs`:'');
const AR='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const AL='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M13 8H3M7 4 3 8l4 4"/></svg>';
const HEART='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 13.5S2 10 2 6a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 7.5-6 7.5Z"/></svg>';
const lk=n=>`<span class="lk">${HEART}${n}</span>`;
const av=n=>`<i class="av">${n.trim()[0].toUpperCase()}</i>`;
/* pull-quotes: verbatim sentences lifted from each story */
const PULL={
 tomas:[1,'Cycling is my life—I devote almost all my free time to it.'],
 'emile-g1':[2,'The AM-30 is an awesome wheel set.'],
 'emile-g2':[2,"My xc-30's are plenty light for racing on a competitive stage."],
 eric:[2,'Best of all, the wheels helped me reach my goal of building a race-ready road bike weighing under 5kg.'],
 martin:[0,'These wheels are fantastic, weight just 1005g , stiff and very responsive- my first choice for hilly terrain.'],
 michael:[0,'Light, Aero, Affordable: Pick All Three!'],
 diego:[2,'Without a doubt, my next wheels, and those of my friends, will be LT.'],
 markus:[0,'Never before, however, have I received such a quick and professional response as from you']
};
const S=Object.fromEntries(G.stories.map(s=>[s.s,s]));
const qLabel=(s)=>{const p=PULL[s.s];return (s.qa[p[0]]||s.qa[0]).q};
const quote=s=>{const t=PULL[s.s][1];return '“'+t+(/[.!?]$/.test(t)?'':'…')+'”'};

/* ---------------- list page ---------------- */
if(page==='gallery'){
  const card=(s,cls='')=>`<a class="sc ${cls} rv" href="story.html?s=${s.s}">
    <div class="im"><img src="${IMG(s.img[0])}" alt="${s.title}" loading="lazy"><span class="pn">${two(s.n)} Photos</span></div>
    <div class="sc-m"><span>${loc(s)}</span>${lk(s.likes)}</div>
    <h3>${s.title}</h3>
    <p class="q">${quote(s)}</p>
    <div class="by">${av(s.name)}<b>${s.name}</b><span>${s.date}</span></div></a>`;
  const f=S.tomas;
  const d=S.diego,passes=['Tourmalet','Troumouse','Gavarnie','Soulor','Aubisque','Luz Ardiden'];
  document.getElementById('p-stories').innerHTML=`
   <a class="feat rv" href="story.html?s=${f.s}">
     <div class="im"><img src="${IMG(f.img[0])}" alt="${f.title}"><span class="pn">${two(f.n)} Photos</span></div>
     <div class="feat-t">
       <div class="sc-m"><span>${loc(f)}</span>${lk(f.likes)}</div>
       <h2 class="h2">${f.title}</h2>
       <span class="qk">${qLabel(f)}</span>
       <blockquote>${quote(f)}</blockquote>
       <div class="feat-f"><div class="by">${av(f.name)}<b>${f.name}</b><span>${f.date}</span></div><span class="go">${AR}</span></div>
     </div></a>
   <div class="sgrid">${['emile-g1','emile-g2','eric'].map(k=>card(S[k])).join('')}</div>
   <a class="band rv" href="story.html?s=${d.s}">
     <div class="band-im"><img src="${IMG('s-diego-4')}" alt="${d.title}"></div>
     <div class="band-t">
       <div class="sc-m"><span>${loc(d)}</span>${lk(d.likes)}</div>
       <span class="qk">${qLabel(d)}</span>
       <blockquote>${quote(d)}</blockquote>
       <ul class="cols">${passes.map(p=>`<li>${p}</li>`).join('')}</ul>
       <div class="feat-f"><div class="by">${av(d.name)}<b>${d.title}</b><span>${d.date}</span></div><span class="go">${AR}</span></div>
     </div></a>
   <div class="sgrid">${['martin','michael','markus'].map(k=>card(S[k])).join('')}</div>`;

  const tile=(x,i,set)=>`<button class="mt rv" data-set="${set}" data-i="${i}" style="--ar:${x.wh[0]}/${x.wh[1]}">
     <span class="im"><img src="${IMG(x.img)}" alt="${x.name} from ${x.country} – ${x.t}" loading="lazy"></span>
     <span class="cap"><b>${x.t}</b><span>${loc(x)}</span>${lk(x.likes)}</span></button>`;
  document.getElementById('p-memories').innerHTML=`<div class="mason">${G.memories.map((x,i)=>tile(x,i,'memories')).join('')}</div>
     <div class="more"><button class="btn btn-ghost" type="button">Load more posts</button></div>`;
  document.getElementById('p-craft').innerHTML=`<div class="craft">${G.craft.map((x,i)=>`<button class="ct2 rv${i===0?' big':''}${i===17?' wide':''}" data-set="craft" data-i="${i}">
       <img src="${IMG(x.img)}" alt="${x.name} from ${x.country} – ${x.t}" loading="lazy">
       <span class="cap"><b>${x.t}</b><span>${x.country} · ${x.name}</span></span></button>`).join('')}</div>
     <div class="more"><button class="btn btn-ghost" type="button">Load more posts</button></div>`;

  /* tab thumbs + film strip */
  const thumbs={stories:['s-tomas-1','s-diego-4','s-markus-1'],memories:['m-04','m-15','m-07'],craft:['c-01','c-17','c-15']};
  document.querySelectorAll('.gtabs a').forEach(a=>a.querySelector('.th').innerHTML=thumbs[a.dataset.t].map(k=>`<img src="${IMG(k)}" alt="">`).join(''));
  const film=['m-01','s-diego-2','m-15','m-07','s-martin-1','m-16','s-eric-1','m-10','m-04','s-diego-5','m-11','m-05'];
  document.querySelector('.film').innerHTML=[0,1].map(()=>`<div>${film.map(k=>`<img src="${IMG(k)}" alt="">`).join('')}</div>`).join('');

  const show=t=>{document.querySelectorAll('.gtabs a').forEach(a=>a.classList.toggle('on',a.dataset.t===t));
    document.querySelectorAll('.gpanel').forEach(p=>p.hidden=p.id!=='p-'+t);
    document.querySelectorAll('#p-'+t+' .rv').forEach(e=>e.classList.add('in'));};
  const q=new URLSearchParams(location.search).get('t');
  show(['stories','memories','craft'].includes(q)?q:'stories');
  document.querySelectorAll('.gtabs a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();show(a.dataset.t);
    history.replaceState(null,'',a.dataset.t==='stories'?location.pathname:'?t='+a.dataset.t);
    const y=document.querySelector('.gtabs').getBoundingClientRect().top+scrollY-72;if(scrollY>y)scrollTo({top:y,behavior:'smooth'});}));

  /* lightbox */
  const lb=document.getElementById('lb');let set=null,cur=0;
  const draw=()=>{const L=G[set],x=L[cur];
    lb.querySelector('.lb-im').innerHTML=`<img src="${IMG(x.img)}" alt="${x.name} from ${x.country} – ${x.t}">`;
    lb.querySelector('.lb-t').innerHTML=`<div class="by">${av(x.name)}<div><b>${x.t}</b><span>${x.name} · ${loc(x)}</span></div></div>${lk(x.likes)}`;
    lb.querySelector('.lb-n').textContent=`${two(cur+1)} / ${two(L.length)}`;};
  const open=(s,i)=>{set=s;cur=i;draw();lb.hidden=false;document.documentElement.style.overflow='hidden';lb.querySelector('.lb-x').focus();};
  const close=()=>{lb.hidden=true;document.documentElement.style.overflow='';};
  const step=d=>{const n=G[set].length;cur=(cur+d+n)%n;draw();};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(b)open(b.dataset.set,+b.dataset.i);});
  lb.querySelector('.lb-x').onclick=close;lb.querySelector('.lb-p').onclick=()=>step(-1);lb.querySelector('.lb-nx').onclick=()=>step(1);
  lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lb-im'))close();});
  addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);});
  const lo=new URLSearchParams(location.search).get('lb');if(lo&&q)open(q,+lo);
}

/* ---------------- story detail ---------------- */
if(page==='story'){
  const order=G.stories.map(s=>s.s);
  const k=new URLSearchParams(location.search).get('s');const s=S[k]||S.tomas;
  const i=order.indexOf(s.s);
  document.title=`${s.title} | Light Travel Cycling`;
  document.getElementById('crumbs').innerHTML=`<a href="gallery.html">Gallery</a><span class="sep">/</span><a href="gallery.html">Stories from the Saddle</a><span class="sep">/</span><span class="cur">${s.title}</span>`;
  const t=s.title.replace(/ Story$/,'');
  document.getElementById('st').innerHTML=`${t} <em>Story</em>`;
  document.getElementById('by').innerHTML=`${av(s.name)}<b>${s.name}</b><span>${s.date}</span><span>${s.country}</span>`;

  /* stage */
  const stg=document.getElementById('stage');
  stg.innerHTML=`<div class="stg">${s.img.map((m,j)=>`<figure class="${j?'':'on'}"><span class="bl" style="background-image:url(${IMG(m)})"></span><img src="${IMG(m)}" alt="${s.title} – photo ${j+1}"></figure>`).join('')}
     ${s.n>1?`<button class="ar p" aria-label="Previous photo">${AL}</button><button class="ar n" aria-label="Next photo">${AR}</button>`:''}
     <span class="cnt"><b>01</b> / ${two(s.n)} Photos</span></div>
   <div class="stg-bar">
     <div class="thb">${s.n>1?s.img.map((m,j)=>`<button class="${j?'':'on'}" data-j="${j}" aria-label="Photo ${j+1}"><img src="${IMG(m)}" alt=""></button>`).join(''):''}</div>
     <div class="acts"><button class="pill">${HEART}Likes ${s.likes}</button><button class="pill"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 10V2M5 5l3-3 3 3M3 9v5h10V9"/></svg>Share</button></div>
   </div>`;
  let c=0;const figs=stg.querySelectorAll('figure'),tb=stg.querySelectorAll('.thb button');
  const go=j=>{c=(j+s.n)%s.n;figs.forEach((f,x)=>f.classList.toggle('on',x===c));tb.forEach((b,x)=>b.classList.toggle('on',x===c));stg.querySelector('.cnt b').textContent=two(c+1);};
  stg.querySelector('.ar.p')?.addEventListener('click',()=>go(c-1));stg.querySelector('.ar.n')?.addEventListener('click',()=>go(c+1));
  tb.forEach(b=>b.addEventListener('click',()=>go(+b.dataset.j)));

  /* rail */
  const age=s.tags.find(x=>/YEARS\)$/.test(x)),ev=s.tags.find(x=>x!==age);
  document.getElementById('rail').innerHTML=`
    <div class="rider">${av(s.name)}<div><b>${s.name}</b><span>${s.country}</span></div></div>
    <dl class="rdl">${age?`<div><dt>Riding Age</dt><dd>${age.replace('(',' (').toLowerCase()}</dd></div>`:''}${ev?`<div><dt>Cycling events</dt><dd>${ev.toLowerCase()}</dd></div>`:''}<div><dt>Date</dt><dd>${s.date}</dd></div></dl>
    <a class="link back" href="gallery.html">${AL}Back to Gallery</a>`;

  /* story */
  const len=s.qa.reduce((a,q)=>a+q.a.join(' ').length,0);
  document.getElementById('story').innerHTML=`<span class="eyebrow">The Story</span>`+s.qa.map((q,j)=>`
    <section class="qa ${len<420?'big':''} ${q.a.join('').length>900?'long':''}">
      <div class="qh"><span class="qn">${two(j+1)}</span><h2>${q.q}</h2></div>
      ${q.a.map(p=>`<p>${p}</p>`).join('')}</section>`).join('');

  /* related + author + comments */
  const rel=s.rel&&window.LT_ROAD.find(p=>p.id===s.rel);
  document.getElementById('after').innerHTML=`
    ${rel?`<div class="rel"><span class="eyebrow">Related Innovations</span><div class="rel-c">${pcCard(rel)}</div></div>`:''}
    <div class="ps-author"><span class="av2">L</span><div><b>Light Travel Team</b><span>Light Travel Cycling Team · ${new Date(s.date).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</span>
      <p>The Light Travel Cycling team tests and reviews carbon wheelsets and shares product news, riding tips, and tech insights from the workshop and the road.</p></div></div>
    <div class="cmt"><h3>Comments</h3><p>No feedback yet. Be the first to share!</p>
      <form onsubmit="return false"><textarea placeholder="Writing your comments here..." rows="4"></textarea><button class="btn btn-primary" type="submit">Share your thoughts</button></form></div>`;

  /* prev / next */
  const P=S[order[i-1]],N=S[order[i+1]];
  const nv=(x,dir)=>x?`<a class="pn-c ${dir}" href="story.html?s=${x.s}"><span class="im"><img src="${IMG(x.img[0])}" alt="${x.title}"></span><span class="t"><small>${dir==='prev'?'← Previous':'Next →'}</small><b>${x.title}</b><span>${loc(x)}</span></span></a>`:'<span></span>';
  document.getElementById('pn').innerHTML=nv(P,'prev')+`<a class="btn btn-ghost" href="gallery.html">Back to Gallery</a>`+nv(N,'next');
}

/* ---------------- share your ride ---------------- */
if(page==='add'){
  document.querySelectorAll('.qf2 textarea[maxlength]').forEach(t=>{const c=t.parentElement.querySelector('.cc');t.addEventListener('input',()=>c.textContent=`${t.value.length}/5000`);});
  const dz=document.querySelector('.dz'),fi=dz.querySelector('input');
  ['dragenter','dragover'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.add('ov');}));
  ['dragleave','drop'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.remove('ov');}));
}
})();
