/* Test list. Photo = previewimg, title, description: GET /website/review/list.
   The figure is a fixed value per slug, taken from that report; no figure = photo only.
   Wide screens: one sticky photo follows the item being read (or pointed at). Phones: one report per swipe. */
(function(){
  const L=document.getElementById('tlL'),P=document.getElementById('tlP'),fig=t=>t.k?`<b>${t.k}<small>${t.u}</small></b><span>${t.cap}</span>`:'';
  const im=(t,i)=>`<img src="${testPhoto(t)}" alt="${t.title}"${i?' loading="lazy"':''}${t.pos?` style="object-position:${t.pos}"`:''}>`;
  L.innerHTML=LT_TESTS.map((t,i)=>`<li><a href="testing-detail.html?t=${t.slug}"><div class="m">${im(t,1)}</div><h3>${t.title}</h3><p>${t.desc}</p>${t.k?`<div class="m tl-f">${fig(t)}</div>`:''}</a></li>`).join('');
  P.innerHTML=`<a class="v" style="display:block">${LT_TESTS.map(im).join('')}</a><div class="tl-f"></div>`;
  const li=[...L.children],ph=[...P.querySelectorAll('img')],a=P.querySelector('a'),f=P.querySelector('.tl-f');let on=-1,q=0;
  function show(i){if(i===on)return;on=i;li.forEach((x,j)=>x.classList.toggle('on',j===i));ph.forEach((x,j)=>x.classList.toggle('on',j===i));f.innerHTML=fig(LT_TESTS[i]);a.href=li[i].firstElementChild.href;[i-1,i+1].forEach(j=>ph[j]&&(ph[j].loading='eager'))}
  /* reading line: slides from the top of the photo to its foot over the length of the list, so first and last item both get their turn */
  function read(){q=0;const r=L.getBoundingClientRect(),h=P.offsetHeight,p=Math.min(1,Math.max(0,(112-r.top)/(r.height-h))),y=112+40+p*(h-80);
    let b=0,d=1e9;li.forEach((x,i)=>{const c=x.getBoundingClientRect(),m=Math.abs(c.top+c.height/2-y);if(m<d){d=m;b=i}});show(b)}
  addEventListener('scroll',()=>{q||=requestAnimationFrame(read)},{passive:true});addEventListener('resize',read);
  L.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const x=e.target.closest('li');x&&show(li.indexOf(x))});
  L.addEventListener('focusin',e=>show(li.indexOf(e.target.closest('li'))));
  show(0);read();
})();
